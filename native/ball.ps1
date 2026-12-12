param(
  [Parameter(Mandatory = $true)][string]$StatePath,
  [switch]$TestOpen
)

$ErrorActionPreference = 'Stop'

# crash trap: 把未捕获异常写进 ball-crash.log，便于定位启动/运行期死亡
trap {
  try {
    $crashPath = Join-Path $env:LOCALAPPDATA 'dsh-quick-chat\ball-crash.log'
    $line = ('{0} {1}' -f (Get-Date -Format o), ($_ | Out-String))
    [System.IO.File]::AppendAllText($crashPath, $line + "`r`n")
  } catch { }
  exit 1
}
# PowerShell 5.1 starts DPI-unaware, which makes WPF/WinForms coordinates and
# Win32 screen rectangles disagree on scaled displays: the ball and the chat
# window would be blurry and could be positioned off-screen. Opt into
# per-monitor DPI awareness before any window exists.
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class DqcDpi
{
    [DllImport("user32.dll")]
    public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
}
'@
try {
  if (-not [DqcDpi]::SetProcessDpiAwarenessContext([IntPtr](-4))) {
    [void][DqcDpi]::SetProcessDpiAwarenessContext([IntPtr](-3))
  }
} catch {
  # Older Windows builds fall back to the process manifest/default.
}

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
try {
  if (-not [System.Windows.Application]::Current) { $script:ballApp = New-Object System.Windows.Application }
  $script:ballApp = [System.Windows.Application]::Current
  if ($script:ballApp) {
    $script:ballApp.ShutdownMode = [System.Windows.ShutdownMode]::OnExplicitShutdown
    $script:ballApp.add_DispatcherUnhandledException({
      param($sender, $e)
      try { Write-BallLog ('DISPATCHER UNHANDLED: ' + $e.Exception.Message + ' @ ' + $e.Exception.StackTrace) } catch { }
      try { $e.Handled = $true } catch { }
    })
  }
  [AppDomain]::CurrentDomain.add_UnhandledException({
    param($sender, $e)
    try { Write-BallLog ('APPDOMAIN UNHANDLED: ' + $e.ExceptionObject) } catch { }
  })
  Write-BallLog 'app hooks installed (OnExplicitShutdown + unhandled handlers)'
} catch {
  try { Write-BallLog ('app hooks failed: ' + $_) } catch { }
}
Add-Type -AssemblyName System.Windows.Forms

# Do the balance HTTP request off the UI thread. The result is written to a
# small file so PowerShell never has to marshal a WebClient event back into the
# WPF runspace.
Add-Type -TypeDefinition @'
using System;
using System.IO;
using System.Net;
using System.Text;
using System.Threading.Tasks;
public static class DshBalanceFetcher
{
    public static void FetchToFile(string url, string token, string output)
    {
        Task.Run(() =>
        {
            string body = null, error = null;
            try
            {
                using (var client = new WebClient())
                {
                    client.Proxy = null;
                    client.Encoding = Encoding.UTF8;
                    if (!string.IsNullOrEmpty(token)) client.Headers.Add("x-dsh-balance-token", token);
                    body = client.DownloadString(url);
                }
            }
            catch (Exception ex) { error = ex.Message; }
            try
            {
                var temp = output + ".tmp";
                File.WriteAllText(temp, error != null ? "ERROR:" + error : body, Encoding.UTF8);
                File.Move(temp, output);
            }
            catch { }
        });
    }
}
public static class DshYoyoFetcher
{
    public static void FetchOverwrite(string url, string output)
    {
        Task.Run(() =>
        {
            string body = null, error = null;
            try
            {
                using (var client = new WebClient())
                {
                    client.Proxy = null;
                    client.Encoding = Encoding.UTF8;
                    var task = client.DownloadStringTaskAsync(new Uri(url));
                    if (!task.Wait(1500)) { error = "timeout"; }
                    else { body = task.Result; }
                }
            }
            catch (Exception ex) { error = (ex.InnerException ?? ex).Message; }
            var temp = output + "." + Guid.NewGuid().ToString("N") + ".tmp";
            try
            {
                File.WriteAllText(temp, error != null ? "ERROR:" + error : body, Encoding.UTF8);
                if (File.Exists(output)) File.Delete(output);
                File.Move(temp, output);
            }
            catch { }
            finally
            {
                try { if (File.Exists(temp)) File.Delete(temp); } catch { }
            }
        });
    }
}
'@

# A warm-up window must not steal focus when it appears off-screen on hover.
$script:canPrewarm = $false
try {
  Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Windows.Forms;
public class DqcChatForm : Form
{
    [DllImport("user32.dll")]
    private static extern IntPtr SendMessage(IntPtr hWnd, int msg, IntPtr wParam, IntPtr lParam);

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == 0x0083 && m.WParam != IntPtr.Zero)
        {
            m.Result = IntPtr.Zero;
            return;
        }
        if (m.Msg == 0x0084)
        {
            long packed = m.LParam.ToInt64();
            int screenX = (int)(packed & 0xFFFF);
            int screenY = (int)((packed >> 16) & 0xFFFF);
            if (screenX > 32767) screenX -= 65536;
            if (screenY > 32767) screenY -= 65536;
            Point point = PointToClient(new Point(screenX, screenY));
            int edge = 7;
            bool left = point.X < edge;
            bool right = point.X >= ClientSize.Width - edge;
            bool top = point.Y < edge;
            bool bottom = point.Y >= ClientSize.Height - edge;
            int result = 1;
            if (top && left) result = 13;
            else if (top && right) result = 14;
            else if (bottom && left) result = 16;
            else if (bottom && right) result = 17;
            else if (top) result = 12;
            else if (bottom) result = 15;
            else if (left) result = 10;
            else if (right) result = 11;
            m.Result = (IntPtr)result;
            return;
        }
        if (m.Msg == 0x00A1)
        {
            int hit = m.WParam.ToInt32();
            int direction = 0;
            if (hit == 10) direction = 1;
            else if (hit == 11) direction = 2;
            else if (hit == 12) direction = 3;
            else if (hit == 13) direction = 4;
            else if (hit == 14) direction = 5;
            else if (hit == 15) direction = 6;
            else if (hit == 16) direction = 7;
            else if (hit == 17) direction = 8;
            if (direction != 0)
            {
                m.Result = IntPtr.Zero;
                SendMessage(Handle, 0x0112, (IntPtr)(0xF000 + direction), IntPtr.Zero);
                return;
            }
        }
        base.WndProc(ref m);
    }
}

public sealed class DqcChatWarmForm : DqcChatForm
{
    protected override bool ShowWithoutActivation { get { return true; } }
}
'@
  $script:canPrewarm = $true
} catch {
  # Prewarming is optional; the chat window still works without it.
}

$nativeSource = @'
using System;
using System.Runtime.InteropServices;

public static class DqcBallNative
{
    public const int GWL_STYLE = -16;
    public const int GWL_EXSTYLE = -20;
    public const int WS_THICKFRAME = 0x00040000;
    public const int WS_EX_TOOLWINDOW = 0x00000080;
    public const int SW_RESTORE = 9;
    public const int SW_SHOW = 5;
    public const int SW_HIDE = 0;
    public const uint WM_CLOSE = 0x0010;
    public const uint SWP_NOSIZE = 0x0001;
    public const uint SWP_NOMOVE = 0x0002;
    public const uint SWP_FRAMECHANGED = 0x0020;
    public const uint SWP_SHOWWINDOW = 0x0040;

    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);

    [DllImport("user32.dll")]
    public static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll")]
    public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);

    [DllImport("gdi32.dll")]
    public static extern IntPtr CreateRoundRectRgn(int left, int top, int right, int bottom, int width, int height);

    [DllImport("user32.dll")]
    public static extern int SetWindowRgn(IntPtr hWnd, IntPtr hRgn, bool redraw);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsIconic(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);

    [DllImport("user32.dll")]
    public static extern bool AttachThreadInput(uint attach, uint attachTo, bool attachFlag);

    [DllImport("user32.dll")]
    public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

    [DllImport("dwmapi.dll")]
    public static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool SetDllDirectory(string path);

    public struct RECT
    {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
}
'@
Add-Type -TypeDefinition $nativeSource -Language CSharp

try {
  $script:state = Get-Content -LiteralPath $StatePath -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
  exit 1
}

$script:statePath = $StatePath
$script:root = Split-Path -Parent $StatePath
$script:pidPath = Join-Path $script:root 'ball.pid'
$script:logPath = if ($script:state.log) { [string]$script:state.log } else { Join-Path $script:root 'ball.log' }
$script:positionPath = if ($script:state.positionFile) { [string]$script:state.positionFile } else { Join-Path $script:root 'ball-position.json' }
$script:balanceUrl = [string]$script:state.balanceUrl
$script:balanceToken = [string]$script:state.balanceToken
$script:balanceClient = $null
$script:balancePollTimer = $null
$script:balanceTempPath = $null
$script:balanceTimeoutTimer = $null
$script:balanceGeneration = 0
$script:balanceToolTipText = $null
$script:balanceToolTipLabel = '桌面悬浮球：点击打开'
$script:chatSizePath = Join-Path $script:root 'chat-size.json'
$script:chatWidth = 412.0
$script:chatHeight = 608.0
try {
  if (Test-Path -LiteralPath $script:chatSizePath) {
    $savedSize = Get-Content -LiteralPath $script:chatSizePath -Raw -Encoding UTF8 | ConvertFrom-Json
    $savedWidth = [double]$savedSize.width
    $savedHeight = [double]$savedSize.height
    if ($savedWidth -ge 360 -and $savedWidth -le 1400) { $script:chatWidth = $savedWidth }
    if ($savedHeight -ge 480 -and $savedHeight -le 1600) { $script:chatHeight = $savedHeight }
  }
} catch { }
$script:dshPid = [int]$script:state.pid
$script:chatTitle = [string]$script:state.title
$script:chatUrl = [string]$script:state.url
$script:edgeProfile = [string]$script:state.edgeProfile
$script:webviewProfile = if ($script:state.webviewProfile) { [string]$script:state.webviewProfile } else { Join-Path $script:root 'webview-profile' }
$script:webViewReady = $false
$script:webViewVersion = ''
$script:chatForm = $null
$script:chatWebView = $null
$script:ballMenu = $null
$script:chatIdleTimer = $null
$script:chatPrewarmed = $false
$script:chatPrewarming = $false
$script:chatNavigationStarted = $false
$script:startupPrewarmTimer = $null
$script:chatSurface = [System.Drawing.Color]::FromArgb(247, 248, 250)
$script:chatGlass = $false
$script:chatPinned = $false
$script:chatDragging = $false
$script:chatResizeStart = $null
$script:chatDragCursor = New-Object System.Drawing.Point(0, 0)
$script:chatDragLeft = 0
$script:chatDragTop = 0
$script:dragging = $false
$script:moved = $false
$script:startLeft = 0.0
$script:startTop = 0.0
$script:startCursor = New-Object System.Drawing.Point(0, 0)
$script:dpiX = 1.0
$script:dpiY = 1.0
$script:appearancePath = Join-Path $script:root 'appearance.json'
$script:openRequestPath = Join-Path $script:root 'open.request'
$script:ctlRequestPath = Join-Path $script:root 'ctl.request'
$script:questionPath = Join-Path $script:root 'question.json'
$script:questionAnswerPath = Join-Path $script:root 'question-answer.json'
$script:questionWindow = $null
$script:questionId = ''
$script:approvalPath = Join-Path $script:root 'approval.json'
$script:approvalAnswerPath = Join-Path $script:root 'approval-answer.json'
$script:approvalWindow = $null
$script:approvalId = ''
if (-not $script:approvalShown) { $script:approvalShown = @{} }
$script:approvalDone = @{}
$script:questionStamp = ''
$script:questionSelections = @{}
$script:questionInputs = @{}
$script:questionButtons = @{}
# Scratch files: one per yoyo tick / balance hover. Purge whatever a previous run left behind.
try {
  $scratch = @('yoyo-live.json.*.tmp', 'yoyo-live.json.tmp', 'balance-*.json', 'shot-pending*.tmp')
  foreach ($pattern in $scratch) {
    Get-ChildItem -LiteralPath $script:root -Filter $pattern -File -ErrorAction SilentlyContinue |
      Remove-Item -Force -ErrorAction SilentlyContinue
  }
} catch { }
$script:mediaRoot = Join-Path $script:root 'media'
$script:gifTimer = $null
$script:gifFrames = @()
$script:gifDelays = @()
$script:gifIndex = 0
$script:appearanceTimer = $null
$script:appearanceStamp = ''
$script:lastBallClickAt = [DateTime]::MinValue
$script:ballGradient = $null
$script:defaultBallFill = $null
$script:ballShape = 'circle'
$script:ballSize = 60.0
$script:ballCrop = $null
$script:themeVariant = ''

function Write-BallLog([string]$message) {
  try {
    $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff'), $message
    Add-Content -LiteralPath $script:logPath -Value $line -Encoding UTF8
  } catch {
    # Logging must never break the ball.
  }
}

function Initialize-WebView2 {
  $script:webViewReady = $false
  $dllDir = Join-Path $PSScriptRoot 'webview2'
  $coreDll = Join-Path $dllDir 'Microsoft.Web.WebView2.Core.dll'
  $formsDll = Join-Path $dllDir 'Microsoft.Web.WebView2.WinForms.dll'
  if ((-not (Test-Path -LiteralPath $coreDll)) -or (-not (Test-Path -LiteralPath $formsDll))) {
    Write-BallLog 'WebView2 SDK files missing; falling back to the browser window'
    return
  }
  try {
    [void][DqcBallNative]::SetDllDirectory($dllDir)
    $env:PATH = "$dllDir;$env:PATH"
    [void][System.Reflection.Assembly]::UnsafeLoadFrom($coreDll)
    [void][System.Reflection.Assembly]::UnsafeLoadFrom($formsDll)
    $version = [Microsoft.Web.WebView2.Core.CoreWebView2Environment]::GetAvailableBrowserVersionString()
    if ([string]::IsNullOrWhiteSpace($version)) { throw 'WebView2 runtime not found' }
    $script:webViewVersion = $version
    $script:webViewReady = $true
    Write-BallLog "WebView2 runtime $version"
  } catch {
    Write-BallLog "WebView2 unavailable: $_"
    $script:webViewReady = $false
  }
}

function Read-Appearance {
  try {
    if (-not (Test-Path -LiteralPath $script:appearancePath)) { return $null }
    return Get-Content -LiteralPath $script:appearancePath -Raw -Encoding UTF8 | ConvertFrom-Json
  } catch {
    Write-BallLog "appearance read failed: $_"
    return $null
  }
}

function Write-Appearance {
  param([hashtable]$Value)
  try {
    New-Item -ItemType Directory -Force -Path $script:root | Out-Null
    $json = $Value | ConvertTo-Json -Depth 4
    # No BOM: the Node host parses this file with JSON.parse.
    [System.IO.File]::WriteAllText($script:appearancePath, $json, (New-Object System.Text.UTF8Encoding($false)))
  } catch {
    Write-BallLog "appearance write failed: $_"
  }
}

function Get-ThemeVariant {
  # SystemUsesLightTheme = 0 means the Windows shell (taskbar, personalisation) is dark.
  try {
    $value = (Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name 'SystemUsesLightTheme' -ErrorAction Stop).SystemUsesLightTheme
    if ($null -ne $value -and [int]$value -eq 0) { return 'dark' }
    return 'light'
  } catch {
    try {
      $value = (Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name 'AppsUseLightTheme' -ErrorAction Stop).AppsUseLightTheme
      if ($null -ne $value -and [int]$value -eq 0) { return 'dark' }
    } catch { }
    return 'light'
  }
}

function Get-ThemeBallFile {
  $variant = Get-ThemeVariant
  $dir = Join-Path $PSScriptRoot 'theme'
  $file = Join-Path $dir ("fluke-{0}.png" -f $variant)
  if (Test-Path -LiteralPath $file) { return $file }
  $fallback = Join-Path $dir 'fluke-light.png'
  if (Test-Path -LiteralPath $fallback) { return $fallback }
  return $null
}

function Set-ThemeBall {
  # Draw the theme icon instead of the builtin glyph; returns $true when it took over.
  $file = Get-ThemeBallFile
  if (-not $file) { return $false }
  try {
    Set-BallImage $file
    $script:themeVariant = Get-ThemeVariant
    try { Update-BallTipCard } catch { }
    Write-BallLog ("theme ball applied: {0}" -f $file)
    return $true
  } catch {
    Write-BallLog "theme ball failed: $_"
    return $false
  }
}

function Get-CroppedBallFrame {
  param($Frame)
  if (-not $Frame) { return $null }
  $crop = $script:ballCrop
  if (-not $crop) { return $Frame }
  try {
    $width = [int]$Frame.PixelWidth
    $height = [int]$Frame.PixelHeight
    if ($width -le 0 -or $height -le 0) { return $Frame }
    $x = [int][Math]::Floor([double]$crop.x * $width)
    $y = [int][Math]::Floor([double]$crop.y * $height)
    $w = [int][Math]::Ceiling([double]$crop.w * $width)
    $h = [int][Math]::Ceiling([double]$crop.h * $height)
    $x = [Math]::Max(0, [Math]::Min($width - 2, $x))
    $y = [Math]::Max(0, [Math]::Min($height - 2, $y))
    $w = [Math]::Max(2, [Math]::Min($width - $x, $w))
    $h = [Math]::Max(2, [Math]::Min($height - $y, $h))
    $rect = New-Object System.Windows.Int32Rect -ArgumentList $x, $y, $w, $h
    return New-Object System.Windows.Media.Imaging.CroppedBitmap -ArgumentList $Frame, $rect
  } catch {
    Write-BallLog "ball crop failed: $_"
    return $Frame
  }
}

function Get-BallDpi {
  # Real composition DPI of the ball window. $script:dpiX is only filled in after the window
  # exists, so anything that runs earlier (reading the saved position) must query it directly.
  $scaleX = if ($script:dpiX -gt 0) { $script:dpiX } else { 1 }
  $scaleY = if ($script:dpiY -gt 0) { $script:dpiY } else { 1 }
  try {
    $dpi = [System.Windows.Media.VisualTreeHelper]::GetDpi($window)
    if ($dpi.DpiScaleX -gt 0) { $scaleX = [Math]::Max(0.5, $dpi.DpiScaleX) }
    if ($dpi.DpiScaleY -gt 0) { $scaleY = [Math]::Max(0.5, $dpi.DpiScaleY) }
  } catch {
    # Fall back to whatever we already know.
  }
  return @{ x = $scaleX; y = $scaleY }
}

function Get-BallBounds {
  # Clamp a ball position to the work area of the screen it sits on. Half-hidden peek is
  # still allowed, but the ball can no longer sink into the taskbar strip.
  param([double]$x, [double]$y)
  $size = [double]$script:ballSize
  $inset = ([double]$window.Width - $size) / 2
  $half = $size / 2
  $dpi = Get-BallDpi
  $dpiX = $dpi.x
  $dpiY = $dpi.y
  $probe = New-Object System.Drawing.Point([int][Math]::Round($x * $dpiX), [int][Math]::Round($y * $dpiY))
  $screen = [System.Windows.Forms.Screen]::FromPoint($probe)
  if (-not $screen) { $screen = [System.Windows.Forms.Screen]::PrimaryScreen }
  $area = $screen.WorkingArea
  $minX = ($area.Left / $dpiX) - $half - $inset
  $maxX = ($area.Right / $dpiX) + $half - $size - $inset
  $minY = ($area.Top / $dpiY) - $half - $inset
  $maxY = ($area.Bottom / $dpiY) + $half - $size - $inset
  return @{
    x = [Math]::Max($minX, [Math]::Min($maxX, $x))
    y = [Math]::Max($minY, [Math]::Min($maxY, $y))
  }
}

function Update-BallGeometry {
  if (-not $script:ball -or -not $script:window) { return }
  try {
    $size = [double]$script:ballSize
    if (-not [double]::IsNaN($size)) {
      $size = [Math]::Max([double]44, [Math]::Min([double]84, $size))
    } else {
      $size = 60
    }
    $script:ballSize = $size
    $shape = [string]$script:ballShape
    $ballWidth = $size
    $ballHeight = $size
    if ($shape -eq 'wide') {
      $ballWidth = $size * 1.5
      $ballHeight = $size
    } elseif ($shape -eq 'tall') {
      $ballWidth = $size
      $ballHeight = $size * 1.5
    }
    $windowWidth = $ballWidth + 24
    $windowHeight = $ballHeight + 24
    $oldWidth = [double]$script:window.Width
    $oldHeight = [double]$script:window.Height
    if ($oldWidth -gt 0 -and $oldHeight -gt 0 -and ($oldWidth -ne $windowWidth -or $oldHeight -ne $windowHeight)) {
      $script:window.Left = $script:window.Left - ($windowWidth - $oldWidth) / 2
      $script:window.Top = $script:window.Top - ($windowHeight - $oldHeight) / 2
    }
    $script:window.Width = $windowWidth
    $script:window.Height = $windowHeight
    $script:ball.Width = $ballWidth
    $script:ball.Height = $ballHeight
    if ($script:ballMedia) {
      $script:ballMedia.Width = $ballWidth
      $script:ballMedia.Height = $ballHeight
    }
    if ($script:ballSolid) {
      $script:ballSolid.Width = $ballWidth
      $script:ballSolid.Height = $ballHeight
    }
    if ($script:ballGlyph) {
      $glyph = [Math]::Max(18, [Math]::Min($ballWidth, $ballHeight) * 0.84)
      $script:ballGlyph.Width = $glyph
      $script:ballGlyph.Height = $glyph
    }
    if ($script:ballInnerRing) {
      $ring = [Math]::Max(20, [Math]::Min($ballWidth, $ballHeight) / 60 * 55)
      $script:ballInnerRing.Width = $ring
      $script:ballInnerRing.Height = $ring
    }
    if ($script:ballBorder) {
      $script:ballBorder.Width = $ballWidth
      $script:ballBorder.Height = $ballHeight
    }
    $shortSide = [Math]::Min($ballWidth, $ballHeight)
    $radius = switch ($shape) {
      'rounded' { $shortSide * 0.28 }
      'square' { $shortSide * 0.12 }
      'wide' { $shortSide * 0.18 }
      'tall' { $shortSide * 0.18 }
      default { $shortSide / 2 }
    }
    if ($script:ballSolid) {
      $script:ballSolid.RadiusX = $radius
      $script:ballSolid.RadiusY = $radius
    }
    if ($script:ballMedia) {
      $clipWidth = [Math]::Max(2, $ballWidth - 2)
      $clipHeight = [Math]::Max(2, $ballHeight - 2)
      $clipShort = [Math]::Min($clipWidth, $clipHeight)
      $clipRadius = switch ($shape) {
        'rounded' { $clipShort * 0.28 }
        'square' { $clipShort * 0.12 }
        'wide' { $clipShort * 0.18 }
        'tall' { $clipShort * 0.18 }
        default { $clipShort / 2 }
      }
      $clip = New-Object System.Windows.Media.RectangleGeometry
      $clip.Rect = New-Object System.Windows.Rect -ArgumentList 1, 1, $clipWidth, $clipHeight
      $clip.RadiusX = $clipRadius
      $clip.RadiusY = $clipRadius
      $script:ballMedia.Clip = $clip
    }
    if ($shape -ne 'circle') {
      if ($script:ballInnerRing) { $script:ballInnerRing.Visibility = [System.Windows.Visibility]::Collapsed }
      if ($script:ballBorder) { $script:ballBorder.Visibility = [System.Windows.Visibility]::Collapsed }
    }
    Write-BallLog ("ball geometry size={0} shape={1} width={2} height={3}" -f $size, $shape, $ballWidth, $ballHeight)
  } catch {
    Write-BallLog "ball geometry failed: $_"
  }
}

function Ball-KindOf {
  param([string]$File)
  $ext = [System.IO.Path]::GetExtension($File).ToLowerInvariant()
  if ($ext -in @('.mp4', '.wmv', '.avi', '.mov', '.webm')) { return 'video' }
  if ($ext -eq '.gif') { return 'gif' }
  return 'image'
}

function Stop-BallMedia {
  if ($script:gifTimer) {
    try { $script:gifTimer.Stop() } catch { }
    $script:gifTimer = $null
  }
  $script:gifFrames = @()
  $script:gifDelays = @()
  $script:gifIndex = 0
  if ($script:ballVideo) {
    try {
      $script:ballVideo.Stop()
      $script:ballVideo.Source = $null
    } catch { }
  }
  if ($script:ballImage) {
    try { $script:ballImage.Source = $null } catch { }
  }
}

function Set-BallRings {
  param([bool]$Visible)
  $show = $Visible -and ([string]$script:ballShape -eq 'circle')
  $visibility = if ($show) { [System.Windows.Visibility]::Visible } else { [System.Windows.Visibility]::Collapsed }
  if ($script:ballInnerRing) { $script:ballInnerRing.Visibility = $visibility }
  if ($script:ballBorder) { $script:ballBorder.Visibility = $visibility }
}

function Set-BallBuiltin {
  Stop-BallMedia
  if ($script:ballMedia) { $script:ballMedia.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballGlyph) { $script:ballGlyph.Visibility = [System.Windows.Visibility]::Visible }
  if ($script:ballImage) { $script:ballImage.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballVideo) { $script:ballVideo.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballGradient) { $script:ballGradient.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballSolid) {
    $script:ballSolid.Visibility = [System.Windows.Visibility]::Visible
    if ($script:defaultBallFill) { $script:ballSolid.Fill = $script:defaultBallFill }
  }
  Set-BallRings $true
}

function Set-BallColor {
  param([string]$Color)
  Stop-BallMedia
  if ($script:ballMedia) { $script:ballMedia.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballGlyph) { $script:ballGlyph.Visibility = [System.Windows.Visibility]::Visible }
  if ($script:ballImage) { $script:ballImage.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballVideo) { $script:ballVideo.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballGradient) { $script:ballGradient.Visibility = [System.Windows.Visibility]::Collapsed }
  Set-BallRings $true
  try {
    $colorValue = [System.Windows.Media.ColorConverter]::ConvertFromString($Color)
    $brush = New-Object System.Windows.Media.SolidColorBrush -ArgumentList $colorValue
    if ($script:ballSolid) {
      $script:ballSolid.Visibility = [System.Windows.Visibility]::Visible
      $script:ballSolid.Fill = $brush
    }
  } catch {
    Write-BallLog "ball color failed: $_"
    Set-BallBuiltin
  }
}

function Set-BallImage {
  param([string]$File)
  Stop-BallMedia
  $frame = [System.Windows.Media.Imaging.BitmapFrame]::Create(
    (New-Object System.Uri($File, [System.UriKind]::Absolute)),
    [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,
    [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
  )
  $cropped = Get-CroppedBallFrame $frame
  if ($cropped -and $cropped.CanFreeze) { $cropped.Freeze() }
  $script:ballImage.Source = $cropped
  $script:ballImage.Visibility = [System.Windows.Visibility]::Visible
  $script:ballVideo.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballGlyph.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballMedia.Visibility = [System.Windows.Visibility]::Visible
  if ($script:ballGradient) { $script:ballGradient.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballSolid) { $script:ballSolid.Visibility = [System.Windows.Visibility]::Collapsed }
  Set-BallRings $false
}

function Set-BallGif {
  param([string]$File)
  Stop-BallMedia

  # WPF's GifBitmapDecoder returns wrong palettes for frames after the first
  # (the image turns into a black/white dither). GDI+ composites GIF frames
  # correctly, so decode there and hand plain BGRA frames to WPF.
  $image = [System.Drawing.Image]::FromFile($File)
  try {
    if (-not $image.FrameDimensionsList -or $image.FrameDimensionsList.Count -eq 0) {
      throw 'GIF 没有可播放的帧'
    }
    $dimension = New-Object System.Drawing.Imaging.FrameDimension($image.FrameDimensionsList[0])
    $count = [int]$image.GetFrameCount($dimension)
    if ($count -le 0) { throw 'GIF 没有可播放的帧' }

    $maxSide = 256.0
    $scale = [Math]::Min([double]1, $maxSide / [Math]::Max([double]$image.Width, [double]$image.Height))
    $targetWidth = [Math]::Max(1, [int][Math]::Round([double]$image.Width * $scale))
    $targetHeight = [Math]::Max(1, [int][Math]::Round([double]$image.Height * $scale))

    $delayProperty = $null
    try { $delayProperty = $image.GetPropertyItem(0x5100) } catch { }

    $frames = @()
    $delays = @()
    for ($index = 0; $index -lt $count; $index++) {
      [void]$image.SelectActiveFrame($dimension, $index)
      $bitmap = New-Object System.Drawing.Bitmap($targetWidth, $targetHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
          $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
          $graphics.DrawImage($image, 0, 0, $targetWidth, $targetHeight)
        } finally {
          $graphics.Dispose()
        }

        $rect = New-Object System.Drawing.Rectangle(0, 0, $targetWidth, $targetHeight)
        $data = $bitmap.LockBits(
          $rect,
          [System.Drawing.Imaging.ImageLockMode]::ReadOnly,
          [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
        )
        try {
          $stride = [Math]::Abs([int]$data.Stride)
          $buffer = New-Object byte[] ($stride * $targetHeight)
          [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $buffer, 0, $buffer.Length)
        } finally {
          $bitmap.UnlockBits($data)
        }

        $source = [System.Windows.Media.Imaging.BitmapSource]::Create(
          $targetWidth,
          $targetHeight,
          96,
          96,
          [System.Windows.Media.PixelFormats]::Bgra32,
          $null,
          $buffer,
          $stride
        )
        $source.Freeze()
        $frames += $source
      } finally {
        $bitmap.Dispose()
      }

      $delay = 100
      if ($delayProperty -and $delayProperty.Value -and $delayProperty.Value.Length -ge (($index + 1) * 4)) {
        $centiseconds = [BitConverter]::ToInt32($delayProperty.Value, $index * 4)
        if ($centiseconds -gt 0) { $delay = $centiseconds * 10 }
      }
      $delays += [Math]::Max(30, $delay)
    }
  } finally {
    $image.Dispose()
  }

  if ($frames.Count -eq 0) { throw 'GIF 没有可播放的帧' }
  $script:gifFrames = $frames
  $script:gifDelays = $delays
  $script:gifIndex = 0
  $script:ballImage.Source = Get-CroppedBallFrame $frames[0]
  $script:ballImage.Visibility = [System.Windows.Visibility]::Visible
  $script:ballVideo.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballGlyph.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballMedia.Visibility = [System.Windows.Visibility]::Visible
  if ($script:ballGradient) { $script:ballGradient.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballSolid) { $script:ballSolid.Visibility = [System.Windows.Visibility]::Collapsed }
  Set-BallRings $false

  $timer = New-Object System.Windows.Threading.DispatcherTimer
  $timer.Interval = [TimeSpan]::FromMilliseconds($delays[0])
  $timer.Add_Tick({
    if (-not $script:gifFrames -or $script:gifFrames.Count -eq 0) { return }
    $script:gifIndex = ($script:gifIndex + 1) % $script:gifFrames.Count
    if ($script:ballImage) { $script:ballImage.Source = Get-CroppedBallFrame $script:gifFrames[$script:gifIndex] }
    if ($script:gifTimer) {
      $script:gifTimer.Interval = [TimeSpan]::FromMilliseconds($script:gifDelays[$script:gifIndex])
    }
  })
  $script:gifTimer = $timer
  $timer.Start()
}

function Set-BallVideo {
  param([string]$File)
  Stop-BallMedia
  $script:ballVideo.Source = New-Object System.Uri($File, [System.UriKind]::Absolute)
  $script:ballVideo.Visibility = [System.Windows.Visibility]::Visible
  $script:ballImage.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballGlyph.Visibility = [System.Windows.Visibility]::Collapsed
  $script:ballMedia.Visibility = [System.Windows.Visibility]::Visible
  if ($script:ballGradient) { $script:ballGradient.Visibility = [System.Windows.Visibility]::Collapsed }
  if ($script:ballSolid) { $script:ballSolid.Visibility = [System.Windows.Visibility]::Collapsed }
  Set-BallRings $false
  try { $script:ballVideo.Play() } catch { }
}

function Apply-BallAppearance {
  param($Appearance)
  if (-not $Appearance) {
    $script:ballShape = 'circle'
    $script:ballSize = 60
    $script:ballCrop = $null
    if (Set-ThemeBall) { Update-BallGeometry; return }
    Set-BallBuiltin
    Update-BallGeometry
    return
  }
  try {
    if ([string]$Appearance.chatBackgroundType -eq 'color' -and -not [string]::IsNullOrWhiteSpace([string]$Appearance.chatBackgroundColor)) {
      $script:chatSurface = [System.Drawing.ColorTranslator]::FromHtml([string]$Appearance.chatBackgroundColor)
    }
  } catch { }
  $shape = [string]$Appearance.ballShape
  $script:ballShape = if ($shape -in @('rounded', 'square', 'wide', 'tall')) { $shape } else { 'circle' }
  try {
    $script:ballSize = if ($null -eq $Appearance.ballSize -or [string]::IsNullOrWhiteSpace([string]$Appearance.ballSize)) {
      60
    } else {
      [Math]::Max([double]44, [Math]::Min([double]84, [double]$Appearance.ballSize))
    }
  } catch {
    $script:ballSize = 60
  }
  $crop = $Appearance.ballCrop
  if ($crop) {
    try {
      $script:ballCrop = @{
        x = [Math]::Max([double]0, [Math]::Min([double]0.99, [double]$crop.x))
        y = [Math]::Max([double]0, [Math]::Min([double]0.99, [double]$crop.y))
        w = [Math]::Max(0.01, [Math]::Min(1, [double]$crop.w))
        h = [Math]::Max(0.01, [Math]::Min(1, [double]$crop.h))
      }
    } catch {
      $script:ballCrop = $null
    }
  } else {
    $script:ballCrop = $null
  }
  $kind = [string]$Appearance.ballKind
  if ($kind -eq 'color') {
    Set-BallColor ([string]$Appearance.ballColor)
    Write-BallLog ("ball appearance applied: kind=color color={0}" -f $Appearance.ballColor)
    Update-BallGeometry
    return
  }
  if ($kind -eq 'builtin') {
    if (Set-ThemeBall) { Update-BallGeometry; return }
    Set-BallBuiltin
    Update-BallGeometry
    return
  }
  $file = [string]$Appearance.ballFile
  if ([string]::IsNullOrWhiteSpace($file) -or -not (Test-Path -LiteralPath $file)) {
    Set-BallBuiltin
    Update-BallGeometry
    return
  }
  if ([string]::IsNullOrWhiteSpace($kind)) { $kind = Ball-KindOf $file }
  try {
    switch ($kind) {
      'video' { Set-BallVideo $file }
      'gif' { Set-BallGif $file }
      default { Set-BallImage $file }
    }
    Write-BallLog ("ball appearance applied: kind={0} file={1}" -f $kind, $file)
  } catch {
    Write-BallLog "ball appearance failed: $_"
    Set-BallBuiltin
  }
  Update-BallGeometry
}

function Read-State {
  try {
    $next = Get-Content -LiteralPath $script:statePath -Raw -Encoding UTF8 | ConvertFrom-Json
    $script:chatTitle = [string]$next.title
    $script:chatUrl = [string]$next.url
    $script:edgeProfile = [string]$next.edgeProfile
    if ($next.balanceUrl) { $script:balanceUrl = [string]$next.balanceUrl }
    if ($next.balanceToken) { $script:balanceToken = [string]$next.balanceToken }
    if ($next.webviewProfile) { $script:webviewProfile = [string]$next.webviewProfile }
    return $true
  } catch {
    Write-BallLog "state read failed: $_"
    return $false
  }
}

function Get-ChatBounds {
  try {
    $dpi = [System.Windows.Media.VisualTreeHelper]::GetDpi($window)
    if ($dpi.DpiScaleX -gt 0) { $script:dpiX = [Math]::Max(0.5, $dpi.DpiScaleX) }
    if ($dpi.DpiScaleY -gt 0) { $script:dpiY = [Math]::Max(0.5, $dpi.DpiScaleY) }
  } catch {
    # Keep the last known scale.
  }
  $anchor = [System.Windows.Forms.Cursor]::Position
  $work = [System.Windows.Forms.Screen]::FromPoint($anchor).WorkingArea
  $maxWidthDip = [Math]::Max(360, ($work.Width / $script:dpiX) - 16)
  $maxHeightDip = [Math]::Max(480, ($work.Height / $script:dpiY) - 16)
  $widthDip = [Math]::Min($script:chatWidth, $maxWidthDip)
  $heightDip = [Math]::Min($script:chatHeight, $maxHeightDip)
  $width = [int][Math]::Round($widthDip * $script:dpiX)
  $height = [int][Math]::Round($heightDip * $script:dpiY)
  $ballLeft = [int][Math]::Round($window.Left * $script:dpiX)
  $ballTop = [int][Math]::Round($window.Top * $script:dpiY)
  $ballBottom = $ballTop + [int][Math]::Round($window.Height * $script:dpiY)
  $x = $ballLeft - $width - 12
  $y = $ballBottom - $height
  $minX = $work.Left + 8
  $minY = $work.Top + 8
  $maxX = $work.Right - $width - 8
  $maxY = $work.Bottom - $height - 8
  if ($maxX -lt $minX) { $maxX = $minX }
  if ($maxY -lt $minY) { $maxY = $minY }
  $x = [Math]::Max($minX, [Math]::Min($maxX, $x))
  $y = [Math]::Max($minY, [Math]::Min($maxY, $y))
  return @($x, $y, $width, $height)
}

function Start-ChatDrag {
  if (-not $script:chatForm) { return }
  $script:chatDragging = $true
  $script:chatDragCursor = [System.Windows.Forms.Cursor]::Position
  $script:chatDragLeft = $script:chatForm.Left
  $script:chatDragTop = $script:chatForm.Top
  Write-BallLog ("chat drag start at {0},{1}" -f $script:chatDragLeft, $script:chatDragTop)
}

function Move-ChatDrag {
  if (-not $script:chatDragging -or -not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  $cursor = [System.Windows.Forms.Cursor]::Position
  $script:chatForm.Left = $script:chatDragLeft + ($cursor.X - $script:chatDragCursor.X)
  $script:chatForm.Top = $script:chatDragTop + ($cursor.Y - $script:chatDragCursor.Y)
}

function Stop-ChatDrag {
  if ($script:chatDragging -and $script:chatForm) {
    Write-BallLog ("chat drag end at {0},{1}" -f $script:chatForm.Left, $script:chatForm.Top)
  }
  $script:chatDragging = $false
}

function Handle-ChatMessage {
  param($messageArgs)
  try {
    $raw = $messageArgs.TryGetWebMessageAsString()
    $message = $raw | ConvertFrom-Json
    switch ([string]$message.type) {
      'dqc-close' {
        $target = $script:chatForm
        if ($target) {
          try {
            [void]$target.BeginInvoke([Action]{ Hide-ChatWindow })
          } catch {
            Hide-ChatWindow
          }
        }
      }
      'dqc-drag-start' { Start-ChatDrag }
      'dqc-drag-move' { Move-ChatDrag }
      'dqc-drag-end' { Stop-ChatDrag }
      'dqc-pin' { Set-ChatPinned ([bool]$message.pinned) }
      'dqc-minimize' { Minimize-ChatWindow }
      'dqc-surface' { Set-ChatSurface ([string]$message.color) }
      'dqc-focus-main' { Focus-MainWindow }
      'dqc-resize-start' { Start-ChatResize ([string]$message.edge) }
      'dqc-resize-move' { Move-ChatResize ([string]$message.edge) ([double]$message.dx) ([double]$message.dy) }
      'dqc-resize-end' { End-ChatResize }
      default { }
    }
  } catch {
    Write-BallLog "chat message failed: $_"
  }
}

function Start-ChatIdleTimer {
  if (-not $script:chatIdleTimer) {
    $script:chatIdleTimer = New-Object System.Windows.Threading.DispatcherTimer
    $script:chatIdleTimer.Interval = [TimeSpan]::FromMinutes(10)
    $script:chatIdleTimer.Add_Tick({
      $script:chatIdleTimer.Stop()
      if ($script:chatForm -and ((-not $script:chatForm.Visible) -or $script:chatPrewarmed)) {
        Write-BallLog 'chat idle timeout'
        Close-ChatWindow
      }
    })
  }
  $script:chatIdleTimer.Stop()
  $script:chatIdleTimer.Start()
}

function Stop-ChatIdleTimer {
  if ($script:chatIdleTimer) { $script:chatIdleTimer.Stop() }
}

function Activate-ChatWindow {
  $form = $script:chatForm
  if (-not $form -or $form.IsDisposed) { return }
  try {
    $handle = $form.Handle
    $foregroundPid = [uint32]0
    $targetPid = [uint32]0
    $foregroundThread = [DqcBallNative]::GetWindowThreadProcessId([DqcBallNative]::GetForegroundWindow(), [ref]$foregroundPid)
    $targetThread = [DqcBallNative]::GetWindowThreadProcessId($handle, [ref]$targetPid)
    $attached = $false
    if ($foregroundThread -ne 0 -and $foregroundThread -ne $targetThread) {
      $attached = [DqcBallNative]::AttachThreadInput($foregroundThread, $targetThread, $true)
    }
    [void][DqcBallNative]::SetForegroundWindow($handle)
    if ($attached) { [void][DqcBallNative]::AttachThreadInput($foregroundThread, $targetThread, $false) }
  } catch {
    Write-BallLog "chat activate failed: $_"
  }
}

function Set-ChatSurface {
  param([string]$Color)
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  if ([string]::IsNullOrWhiteSpace($Color)) { return }
  try {
    $surface = [System.Drawing.ColorTranslator]::FromHtml($Color)
    $script:chatSurface = $surface
    $script:chatForm.BackColor = $surface
    if ($script:chatWebView) { $script:chatWebView.DefaultBackgroundColor = $surface }
    try {
      $borderValue = -2
      [void][DqcBallNative]::DwmSetWindowAttribute($script:chatForm.Handle, 34, [ref]$borderValue, 4)
    } catch { }
    Write-BallLog ("chat surface {0}" -f $Color)
  } catch {
    Write-BallLog "chat surface failed: $_"
  }
}

function Get-MainWindowHandle {
  # The host pid is the Node child; the window belongs to the Electron process.
  try {
    $process = Get-Process -Id $script:dshPid -ErrorAction Stop
    if ($process.MainWindowHandle -ne [IntPtr]::Zero) { return $process.MainWindowHandle }
  } catch { }
  try {
    $candidates = @(Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue |
      Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero })
    if ($candidates.Count -gt 0) { return $candidates[0].MainWindowHandle }
  } catch { }
  return [IntPtr]::Zero
}

function Focus-MainWindow {
  try {
    $handle = Get-MainWindowHandle
    if ($handle -ne [IntPtr]::Zero) {
      [void][DqcBallNative]::ShowWindow($handle, 9)
      [void][DqcBallNative]::SetForegroundWindow($handle)
      Write-BallLog 'focused DSH main window'
      return
    }
    Write-BallLog 'focus main window: no window handle'
  } catch {
    Write-BallLog "focus main window failed: $_"
  }
}

function Minimize-MainWindow {
  try {
    $handle = Get-MainWindowHandle
    if ($handle -ne [IntPtr]::Zero) {
      [void][DqcBallNative]::ShowWindow($handle, 6)
      Write-BallLog 'minimized DSH main window'
      return
    }
    Write-BallLog 'minimize main window: no window handle'
  } catch {
    Write-BallLog "minimize main window failed: $_"
  }
}

function Update-ChatRegion {
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  try {
    [void][DqcBallNative]::SetWindowRgn($script:chatForm.Handle, [IntPtr]::Zero, $true)
  } catch {
    Write-BallLog "chat region reset failed: $_"
  }
}

function Set-ChatPinned {
  param([bool]$Pinned)
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  try {
    $script:chatPinned = $Pinned
    $script:chatForm.TopMost = $Pinned
    $after = if ($Pinned) { [DqcBallNative]::HWND_TOPMOST } else { [IntPtr](-2) }
    [void][DqcBallNative]::SetWindowPos(
      $script:chatForm.Handle,
      $after,
      0, 0, 0, 0,
      ([DqcBallNative]::SWP_NOMOVE -bor [DqcBallNative]::SWP_NOSIZE -bor [DqcBallNative]::SWP_SHOWWINDOW)
    )
    Write-BallLog ("chat pinned={0}" -f $Pinned)
  } catch {
    Write-BallLog "chat pin failed: $_"
  }
}

function Minimize-ChatWindow {
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  try {
    Hide-ChatWindow
    Write-BallLog 'chat minimized to ball'
  } catch {
    Write-BallLog "chat minimize failed: $_"
  }
}

if (-not ('DqcGlassNative' -as [type])) {
  Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public struct DqcAccentPolicy { public int AccentState; public int AccentFlags; public int GradientColor; public int AnimationId; }
public struct DqcWindowComposition { public int Attribute; public IntPtr Data; public int SizeOfData; }
public static class DqcGlassNative {
  [DllImport("user32.dll")]
  public static extern int SetWindowCompositionAttribute(IntPtr hwnd, ref DqcWindowComposition data);
  public static int Apply(IntPtr hwnd, int state, int gradient) {
    DqcAccentPolicy policy = new DqcAccentPolicy();
    policy.AccentState = state;
    policy.AccentFlags = 2;
    policy.GradientColor = gradient;
    policy.AnimationId = 0;
    IntPtr buffer = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(DqcAccentPolicy)));
    try {
      Marshal.StructureToPtr(policy, buffer, false);
      DqcWindowComposition data = new DqcWindowComposition();
      data.Attribute = 19;
      data.Data = buffer;
      data.SizeOfData = Marshal.SizeOf(typeof(DqcAccentPolicy));
      return SetWindowCompositionAttribute(hwnd, ref data);
    } finally {
      Marshal.FreeHGlobal(buffer);
    }
  }
}
'@
}

function Set-ChatGlass {
  param($Form)
  if (-not $script:chatGlass -or -not $Form -or $Form.IsDisposed) { return }
  try {
    $handle = $Form.Handle
    if ($handle -eq [IntPtr]::Zero) { return }
    $variant = 'light'
    try { $variant = [string]$script:themeVariant } catch { }
    # 0xAABBGGRR
    $tint = if ($variant -eq 'dark') { [int]0x99221D1D } else { [int]0x66FFFFFF }
    [void][DqcGlassNative]::Apply($handle, 4, $tint)
  } catch {
    Write-BallLog "chat glass failed: $_"
  }
}

function Write-PanelState {
  param([bool]$Open)
  try {
    $payload = '{"open":' + $(if ($Open) { 'true' } else { 'false' }) + ',"at":' + [DateTimeOffset]::Now.ToUnixTimeMilliseconds() + '}'
    [System.IO.File]::WriteAllText((Join-Path $script:root 'panel-state.json'), $payload, (New-Object System.Text.UTF8Encoding($false)))
  } catch { }
}

function Show-ChatWindow {
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return $false }
  try {
    Stop-ChatIdleTimer
    if ($script:chatForm.WindowState -eq [System.Windows.Forms.FormWindowState]::Minimized) {
      $script:chatForm.WindowState = [System.Windows.Forms.FormWindowState]::Normal
    }
    if ($script:chatPrewarmed) {
      $bounds = Get-ChatBounds
      $script:chatForm.Bounds = New-Object System.Drawing.Rectangle($bounds[0], $bounds[1], $bounds[2], $bounds[3])
      $script:chatForm.TopMost = $script:chatPinned
      $script:chatPrewarmed = $false
      Write-BallLog 'chat window promoted from warm'
    }
    if (-not $script:chatForm.Visible) { $script:chatForm.Show() }
    Write-PanelState $true
    $script:chatForm.Activate()
    $afterPin = if ($script:chatPinned) { [DqcBallNative]::HWND_TOPMOST } else { [IntPtr](-2) }
    [void][DqcBallNative]::SetWindowPos(
      $script:chatForm.Handle,
      $afterPin,
      0, 0, 0, 0,
      ([DqcBallNative]::SWP_NOMOVE -bor [DqcBallNative]::SWP_NOSIZE -bor [DqcBallNative]::SWP_SHOWWINDOW)
    )
    Activate-ChatWindow
  } catch {
    Write-BallLog "chat show failed: $_"
    return $false
  }
  return $true
}

function Hide-ChatWindow {
  if ($script:chatForm -and -not $script:chatForm.IsDisposed) {
    try {
      $script:chatForm.Hide()
      Start-ChatIdleTimer
      Write-PanelState $false
      Write-BallLog 'chat window hidden'
    } catch {
      Write-BallLog "chat hide failed: $_"
      Close-ChatWindow
    }
  }
}

function Close-ChatWindow {
  Stop-ChatIdleTimer
  $form = $script:chatForm
  $script:chatForm = $null
  $script:chatWebView = $null
  $script:chatDragging = $false
  $script:chatPrewarmed = $false
  $script:chatNavigationStarted = $false
  if ($form) {
    try {
      if (-not $form.IsDisposed) {
        $form.Close()
        $form.Dispose()
      }
    } catch {
      Write-BallLog "chat close failed: $_"
    }
  }
}

function New-ChatWindow {
  param([switch]$Prewarm)
  if ($script:chatForm -and -not $script:chatForm.IsDisposed) { return $true }
  $script:chatForm = $null
  $script:chatNavigationStarted = $false
  Write-BallLog ($(if ($Prewarm) { 'chat form prewarming' } else { 'chat form creating' }))
  $bounds = Get-ChatBounds
  if ($Prewarm) {
    $virtual = [System.Windows.Forms.SystemInformation]::VirtualScreen
    $bounds[0] = $virtual.Left - $bounds[2] - 100
    $bounds[1] = $virtual.Top - $bounds[3] - 100
  }
  $form = if ($Prewarm) { New-Object DqcChatWarmForm } else { New-Object DqcChatForm }
  $form.Text = $script:chatTitle
  $form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::None
  $form.ShowInTaskbar = $false
  $form.TopMost = $false
  $form.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
  $form.Left = $bounds[0]
  $form.Top = $bounds[1]
  $form.Width = $bounds[2]
  $form.Height = $bounds[3]
  $form.MinimumSize = New-Object System.Drawing.Size -ArgumentList @(
    [int][Math]::Round(360 * $script:dpiX),
    [int][Math]::Round(480 * $script:dpiY)
  )
  $form.BackColor = $script:chatSurface
  $form.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::None
  $form.MinimizeBox = $false
  $form.MaximizeBox = $false
  $form.ControlBox = $false
  $script:chatForm = $form

  $wv = New-Object Microsoft.Web.WebView2.WinForms.WebView2
  $wv.Dock = [System.Windows.Forms.DockStyle]::Fill
  try { $wv.DefaultBackgroundColor = $script:chatSurface } catch { }
  $creation = New-Object Microsoft.Web.WebView2.WinForms.CoreWebView2CreationProperties
  $creation.UserDataFolder = $script:webviewProfile
  $wv.CreationProperties = $creation
  $script:chatWebView = $wv
  $form.Controls.Add($wv)

  $wv.add_NavigationCompleted({
    param($sender, $eventArgs)
    Write-BallLog ("chat nav success={0} status={1}" -f $eventArgs.IsSuccess, $eventArgs.WebErrorStatus)
  })

  $wv.add_CoreWebView2InitializationCompleted({
    param($sender, $eventArgs)
    try {
      if (-not $eventArgs.IsSuccess) {
        Write-BallLog ("chat webview init failed: " + $eventArgs.InitializationException)
        if ($script:chatPrewarmed) {
          $warm = $script:chatForm
          if ($warm) {
            try { [void]$warm.BeginInvoke([Action]{ Close-ChatWindow }) } catch { Close-ChatWindow }
          } else {
            Close-ChatWindow
          }
          return
        }
        $target = $script:chatForm
        if ($target) {
          try {
            [void]$target.BeginInvoke([Action]{
              Close-ChatWindow
              Open-BrowserChat
            })
          } catch {
            Close-ChatWindow
            Open-BrowserChat
          }
        } else {
          Close-ChatWindow
          Open-BrowserChat
        }
        return
      }
      $core = $sender.CoreWebView2
      Write-BallLog ("chat webview ready " + $core.Environment.BrowserVersionString)
      $core.Settings.IsStatusBarEnabled = $false
      try {
        $bg = '#{0:x2}{1:x2}{2:x2}' -f $script:chatSurface.R, $script:chatSurface.G, $script:chatSurface.B
        $bootScript = @"
(function () {
  var css = 'html,body{background:$bg !important;}';
  function paint() {
    if (!document.documentElement) return;
    var style = document.getElementById('dqc-boot-bg');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dqc-boot-bg';
      style.textContent = css;
      document.documentElement.appendChild(style);
    }
  }
  if (document.documentElement) paint();
  document.addEventListener('DOMContentLoaded', paint);
})();
"@
        [void]$core.AddScriptToExecuteOnDocumentCreatedAsync($bootScript)
      } catch {
        Write-BallLog "chat boot background failed: $_"
      }
      $core.add_NewWindowRequested({
        param($coreSender, $newWindowArgs)
        try {
          if ($newWindowArgs.Uri -match '^https?://') { Start-Process $newWindowArgs.Uri }
        } catch { }
        $newWindowArgs.Handled = $true
      })
      $core.add_WebMessageReceived({
        param($coreSender, $messageArgs)
        Handle-ChatMessage $messageArgs
      })
      $core.add_ProcessFailed({
        param($coreSender, $failedArgs)
        Write-BallLog ("chat webview process failed: " + $failedArgs.ProcessFailedKind)
      })
    } catch {
      Write-BallLog "chat init handler failed: $_"
    }
  })

  $form.Add_Activated({
    try {
      if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
      $noBorder = -2
      [void][DqcBallNative]::DwmSetWindowAttribute($script:chatForm.Handle, 34, [ref]$noBorder, 4)
    } catch { }
  })

  $form.Add_Shown({
    try {
      $handle = $script:chatForm.Handle
      $preference = 2
      [void][DqcBallNative]::DwmSetWindowAttribute($handle, 33, [ref]$preference, 4)
      $borderColor = -2
      [void][DqcBallNative]::DwmSetWindowAttribute($handle, 34, [ref]$borderColor, 4)
      $style = [DqcBallNative]::GetWindowLong($handle, [DqcBallNative]::GWL_EXSTYLE)
      [void][DqcBallNative]::SetWindowLong($handle, [DqcBallNative]::GWL_EXSTYLE, ($style -bor [DqcBallNative]::WS_EX_TOOLWINDOW))
      Update-ChatRegion
      $script:chatNavigationStarted = $true
      $script:chatWebView.Source = [Uri]$script:chatUrl
      Write-PanelState $true
      Write-BallLog "chat window shown"
    } catch {
      Write-BallLog "chat window shown failed: $_"
      Close-ChatWindow
      Open-BrowserChat
    }
  })

  $form.Add_SizeChanged({
    Update-ChatRegion
  })

  $form.Add_ResizeEnd({
    Update-ChatRegion
    Save-ChatSize
  })

  $form.Add_FormClosed({
    $closed = $script:chatForm
    $script:chatForm = $null
    $script:chatWebView = $null
    $script:chatDragging = $false
    Write-BallLog 'chat window closed'
    if ($closed) {
      try { $closed.Dispose() } catch { }
    }
  })

  $form.Show()
  if (-not $Prewarm) { $form.Activate() }
  $script:chatPrewarmed = [bool]$Prewarm
  if ($Prewarm) {
    Start-ChatIdleTimer
    Write-BallLog 'chat window warmed'
  }
  Write-BallLog ("chat bounds requested={0},{1} {2}x{3}; actual={4},{5} {6}x{7}; dpi={8}x{9}; ball={10},{11} {12}x{13}; screen={14}; virtual={15}" -f $bounds[0], $bounds[1], $bounds[2], $bounds[3], $form.Left, $form.Top, $form.Width, $form.Height, $script:dpiX, $script:dpiY, $window.Left, $window.Top, $window.Width, $window.Height, [System.Windows.Forms.Screen]::PrimaryScreen.Bounds, [System.Windows.Forms.SystemInformation]::VirtualScreen)
  return $true
}

function Find-Browser {
  $candidates = @(
    (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe'),
    (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
    (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')
  )
  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path -LiteralPath $candidate)) { return $candidate }
  }
  return $null
}

function Prewarm-ChatWindow {
  if (-not $script:canPrewarm) { return }
  if ($script:chatForm -or $script:chatPrewarming -or -not $script:webViewReady) { return }
  $script:chatPrewarming = $true
  try {
    [void](New-ChatWindow -Prewarm)
  } catch {
    Write-BallLog "chat prewarm failed: $_"
    Close-ChatWindow
  } finally {
    $script:chatPrewarming = $false
  }
}

function Open-BrowserChat {
  $browser = Find-Browser
  if (-not $browser) {
    Write-BallLog 'no Edge/Chrome found; opening the default browser'
    try {
      Start-Process $script:chatUrl
    } catch {
      Write-BallLog "default browser launch failed: $_"
    }
    return
  }
  try {
    New-Item -ItemType Directory -Force -Path $script:edgeProfile | Out-Null
  } catch {
    Write-BallLog "profile directory failed: $_"
  }
  $bounds = Get-ChatBounds
  $argumentLine = '--app="' + $script:chatUrl + '" --user-data-dir="' + $script:edgeProfile + '" --no-first-run --no-default-browser-check --disable-sync --disable-extensions --disable-component-extensions-with-background-pages --no-service-autorun --disable-features=msEdgeFirstRunExperience,msEdgeSyncConfirmation,msImplicitSignin,msEdgeSidebarV2,msEdgeWorkspaces,msEdgeTranslate --window-size=440,660 --window-position=' + $bounds[0] + ',' + $bounds[1]
  try {
    Start-Process -FilePath $browser -ArgumentList $argumentLine | Out-Null
    Write-BallLog "chat window requested: $browser"
  } catch {
    Write-BallLog "browser launch failed: $_"
  }
}

function Invoke-BallMenuAction {
  param([string]$ActionId)
  switch ($ActionId) {
    'open' {
      Close-BallMenu
      if ($script:chatForm -and -not $script:chatForm.IsDisposed -and $script:chatForm.Visible -and ($script:chatForm.Left -gt -1000)) {
        Hide-ChatWindow
      } else {
        Open-Chat
      }
    }
    'focus' {
      Close-BallMenu
      Open-Chat
      Start-Sleep -Milliseconds 280
      try {
        $core = $script:chatWebView.CoreWebView2
        if ($core) { [void]$core.ExecuteScriptAsync("try{window.__dshFocusOpen&&window.__dshFocusOpen()}catch(e){}") }
      } catch { }
    }
    'shot-translate' {
      Close-BallMenu
      Start-BallShot -Mode 'translate'
    }
    'shot-ask' {
      Close-BallMenu
      Start-BallShot -Mode 'ask'
    }
    'exit' {
      Close-BallMenu
      try { Close-ChatWindow } catch { }
      try { $window.Close() } catch { }
    }
  }
}

function New-BallMenuRow {
  param([string]$Text, $Foreground, $HoverBrush, [string]$ActionId)
  $row = New-Object System.Windows.Controls.Border
  $row.Background = [System.Windows.Media.Brushes]::Transparent
  $row.CornerRadius = New-Object System.Windows.CornerRadius(8)
  $row.Padding = New-Object System.Windows.Thickness(12, 8, 18, 8)
  $row.Cursor = [System.Windows.Input.Cursors]::Hand
  $row.Tag = @{ ActionId = $ActionId; Hover = $HoverBrush }
  $label = New-Object System.Windows.Controls.TextBlock
  $label.Text = $Text
  $label.FontSize = 13
  $label.FontFamily = New-Object System.Windows.Media.FontFamily('Microsoft YaHei UI')
  $label.Foreground = $Foreground
  $row.Child = $label
  $row.Add_MouseEnter({
    try { $sender.Background = $sender.Tag.Hover } catch { }
  })
  $row.Add_MouseLeave({
    try { $sender.Background = [System.Windows.Media.Brushes]::Transparent } catch { }
  })
  $row.Add_MouseLeftButtonUp({
    param($sender, $clickArgs)
    try {
      Invoke-BallMenuAction ([string]$sender.Tag.ActionId)
    } catch {
      Write-BallLog ("ball menu action failed: {0}" -f $_.Exception.Message)
    }
  })
  return $row
}

function Close-BallMenu {
  try {
    if ($script:ballMenu -and -not $script:ballMenu.IsDisposed) { $script:ballMenu.Close() }
  } catch { }
  $script:ballMenu = $null
}

function Show-BallMenu {
  try {
    Close-BallMenu
    $dark = ((Get-ThemeVariant) -eq 'dark')
    $bgHex = if ($dark) { '#232329' } else { '#FFFFFF' }
    $fgHex = if ($dark) { '#ECEEF4' } else { '#17171C' }
    $edgeHex = if ($dark) { '#3C3C48' } else { '#E4E7EF' }
    $hoverHex = if ($dark) { '#31313A' } else { '#F2F4F9' }
    $fg = ConvertTo-BallBrush $fgHex
    $hover = ConvertTo-BallBrush $hoverHex

    $menu = New-Object System.Windows.Window
    $menu.WindowStyle = [System.Windows.WindowStyle]::None
    $menu.AllowsTransparency = $true
    $menu.Background = [System.Windows.Media.Brushes]::Transparent
    $menu.ShowInTaskbar = $false
    $menu.Topmost = $true
    $menu.ResizeMode = [System.Windows.ResizeMode]::NoResize
    $menu.SizeToContent = [System.Windows.SizeToContent]::WidthAndHeight

    $border = New-Object System.Windows.Controls.Border
    $border.Background = ConvertTo-BallBrush $bgHex
    $border.BorderBrush = ConvertTo-BallBrush $edgeHex
    $border.BorderThickness = New-Object System.Windows.Thickness(1)
    $border.CornerRadius = New-Object System.Windows.CornerRadius(12)
    $border.Padding = New-Object System.Windows.Thickness(6)
    $border.Margin = New-Object System.Windows.Thickness(14)
    $shadow = New-Object System.Windows.Media.Effects.DropShadowEffect
    $shadow.BlurRadius = 22
    $shadow.ShadowDepth = 5
    $shadow.Opacity = 0.24
    $shadow.Direction = 270
    $border.Effect = $shadow

    $stack = New-Object System.Windows.Controls.StackPanel

    $panelVisible = ($script:chatForm -and -not $script:chatForm.IsDisposed -and $script:chatForm.Visible)
    if ($panelVisible) {
      try {
        $panelArea = [System.Windows.SystemParameters]::WorkArea
        $panelVisible = (($script:chatForm.Left -lt $panelArea.Right) -and
          (($script:chatForm.Left + $script:chatForm.Width) -gt $panelArea.Left) -and
          ($script:chatForm.Top -lt $panelArea.Bottom) -and
          (($script:chatForm.Top + $script:chatForm.Height) -gt $panelArea.Top))
      } catch { }
    }
    $openText = if ($panelVisible) { '关闭悬浮球面板' } else { '打开悬浮球面板' }
    $exitText = if ($script:state.labels -and $script:state.labels.exit) { [string]$script:state.labels.exit } else { '退出悬浮球' }

    [void]$stack.Children.Add((New-BallMenuRow -Text $openText -Foreground $fg -HoverBrush $hover -ActionId 'open'))
    [void]$stack.Children.Add((New-BallMenuRow -Text '专注' -Foreground $fg -HoverBrush $hover -ActionId 'focus'))

    [void]$stack.Children.Add((New-BallMenuRow -Text '截图翻译' -Foreground $fg -HoverBrush $hover -ActionId 'shot-translate'))
    [void]$stack.Children.Add((New-BallMenuRow -Text '截图提问' -Foreground $fg -HoverBrush $hover -ActionId 'shot-ask'))

    $sep3 = New-Object System.Windows.Controls.Border
    $sep3.Height = 1
    $sep3.Margin = New-Object System.Windows.Thickness(8, 4, 8, 4)
    $sep3.Background = ConvertTo-BallBrush $edgeHex
    [void]$stack.Children.Add($sep3)

    [void]$stack.Children.Add((New-BallMenuRow -Text $exitText -Foreground $fg -HoverBrush $hover -ActionId 'exit'))

    $border.Child = $stack
    $menu.Content = $border

    $pos = [System.Windows.Forms.Cursor]::Position
    $dpiX = if ($script:dpiX -gt 0) { $script:dpiX } else { 1 }
    $dpiY = if ($script:dpiY -gt 0) { $script:dpiY } else { 1 }
    $menu.Left = ($pos.X / $dpiX) + 8
    $menu.Top = ($pos.Y / $dpiY) + 8

    $menu.Add_Deactivated({
      try { Close-BallMenu } catch { }
    })
    $menu.Add_KeyDown({
      param($sender, $keyArgs)
      try {
        if ($keyArgs.Key -eq [System.Windows.Input.Key]::Escape) { Close-BallMenu }
      } catch { }
    })

    $script:ballMenu = $menu
    $menu.Show()
    try {
      $area = [System.Windows.SystemParameters]::WorkArea
      $menuW = $menu.ActualWidth
      $menuH = $menu.ActualHeight
      if ($menuW -gt 0 -and (($menu.Left + $menuW) -gt $area.Right)) { $menu.Left = $area.Right - $menuW - 8 }
      if ($menuH -gt 0 -and (($menu.Top + $menuH) -gt $area.Bottom)) { $menu.Top = $area.Bottom - $menuH - 8 }
      if ($menu.Left -lt $area.Left) { $menu.Left = $area.Left + 8 }
      if ($menu.Top -lt $area.Top) { $menu.Top = $area.Top + 8 }
    } catch { }
    $menu.Activate()
    Write-BallLog 'ball menu shown'
  } catch {
    Write-BallLog ("ball menu failed: {0}" -f $_.Exception.Message)
  }
}

#region 截图翻译 / 截图提问
function Get-BallShotRoot {
  try {
    if ($StatePath) { return (Split-Path -Parent ([string]$StatePath)) }
  } catch { }
  return (Join-Path $env:LOCALAPPDATA 'dsh-quick-chat')
}

function Start-BallShot {
  param([string]$Mode = 'translate')

  Close-BallMenu
  try { Add-Type -AssemblyName System.Drawing } catch { }
  try { Add-Type -AssemblyName PresentationCore, PresentationFramework } catch { }

  $vs = [System.Windows.Forms.SystemInformation]::VirtualScreen
  if ($vs.Width -le 0 -or $vs.Height -le 0) { Write-BallLog 'shot: no virtual screen'; return }

  try {
    $shot = New-Object System.Drawing.Bitmap($vs.Width, $vs.Height)
    $gfx = [System.Drawing.Graphics]::FromImage($shot)
    $gfx.CopyFromScreen($vs.Left, $vs.Top, 0, 0, (New-Object System.Drawing.Size($vs.Width, $vs.Height)))
    $gfx.Dispose()
  } catch {
    Write-BallLog ("shot: capture failed: {0}" -f $_.Exception.Message)
    return
  }

  $dpiX = 1.0
  $dpiY = 1.0
  try { if ($script:dpiX) { $dpiX = [double]$script:dpiX } } catch { }
  try { if ($script:dpiY) { $dpiY = [double]$script:dpiY } } catch { }
  if ($dpiX -le 0) { $dpiX = 1.0 }
  if ($dpiY -le 0) { $dpiY = 1.0 }

  $dipW = $vs.Width / $dpiX
  $dipH = $vs.Height / $dpiY

  # bitmap -> WPF image source
  $ms = New-Object System.IO.MemoryStream
  $shot.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  $ms.Position = 0
  $image = New-Object System.Windows.Media.Imaging.BitmapImage
  $image.BeginInit()
  $image.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
  $image.StreamSource = $ms
  $image.EndInit()
  $image.Freeze()

  $overlay = New-Object System.Windows.Window
  $overlay.WindowStyle = [System.Windows.WindowStyle]::None
  $overlay.ResizeMode = [System.Windows.ResizeMode]::NoResize
  $overlay.ShowInTaskbar = $false
  $overlay.Topmost = $true
  $overlay.AllowsTransparency = $false
  $overlay.Background = [System.Windows.Media.Brushes]::Black
  $overlay.Left = $vs.Left / $dpiX
  $overlay.Top = $vs.Top / $dpiY
  $overlay.Width = $dipW
  $overlay.Height = $dipH
  $overlay.Cursor = [System.Windows.Input.Cursors]::Cross

  $canvas = New-Object System.Windows.Controls.Canvas
  $canvas.Background = [System.Windows.Media.Brushes]::Black
  $overlay.Content = $canvas

  $picture = New-Object System.Windows.Controls.Image
  $picture.Source = $image
  $picture.Stretch = [System.Windows.Media.Stretch]::Fill
  $picture.Width = $dipW
  $picture.Height = $dipH
  [void]$canvas.Children.Add($picture)

  $mask = New-Object System.Windows.Shapes.Path
  $mask.Fill = New-Object System.Windows.Media.SolidColorBrush ([System.Windows.Media.Color]::FromArgb(150, 0, 0, 0))
  [void]$canvas.Children.Add($mask)

  $border = New-Object System.Windows.Shapes.Rectangle
  $border.Stroke = New-Object System.Windows.Media.SolidColorBrush ([System.Windows.Media.Color]::FromArgb(255, 77, 107, 254))
  $border.StrokeThickness = 1.6
  $border.Visibility = [System.Windows.Visibility]::Collapsed
  [void]$canvas.Children.Add($border)

  $hint = New-Object System.Windows.Controls.Border
  $hint.Background = New-Object System.Windows.Media.SolidColorBrush ([System.Windows.Media.Color]::FromArgb(210, 22, 22, 28))
  $hint.CornerRadius = New-Object System.Windows.CornerRadius(10)
  $hint.Padding = New-Object System.Windows.Thickness(14, 8, 14, 8)
  $hintText = New-Object System.Windows.Controls.TextBlock
  $hintText.Text = if ($Mode -eq 'ask') { '拖选要截取的区域 · 截图后先预览、不会自动发送 · Esc 取消（提问）' } else { '拖选要截取的区域 · 截图后先预览、不会自动发送 · Esc 取消（翻译）' }
  $hintText.Foreground = [System.Windows.Media.Brushes]::White
  $hintText.FontSize = 12.5
  $hintText.FontFamily = New-Object System.Windows.Media.FontFamily('Microsoft YaHei UI')
  $hint.Child = $hintText
  [System.Windows.Controls.Canvas]::SetLeft($hint, ($dipW - 420) / 2)
  [System.Windows.Controls.Canvas]::SetTop($hint, 26)
  [void]$canvas.Children.Add($hint)

  $script:shotStart = $null
  $script:shotRect = New-Object System.Windows.Rect(0, 0, 0, 0)

  $updateMask = {
    $r = $script:shotRect
    $data = if ($r.Width -lt 1 -or $r.Height -lt 1) {
      "F0 M0,0 H$dipW V$dipH H0 Z"
    } else {
      "F0 M0,0 H$dipW V$dipH H0 Z M$([double]$r.X),$([double]$r.Y) h$([double]$r.Width) v$([double]$r.Height) h-$([double]$r.Width) Z"
    }
    $mask.Data = [System.Windows.Media.Geometry]::Parse($data)
  }

  $canvas.Add_MouseLeftButtonDown({
    param($sender, $eventArgs)
    $p = $eventArgs.GetPosition($canvas)
    $script:shotStart = $p
    $script:shotRect = New-Object System.Windows.Rect($p.X, $p.Y, 0, 0)
    $border.Visibility = [System.Windows.Visibility]::Visible
    [System.Windows.Controls.Canvas]::SetLeft($border, $p.X)
    [System.Windows.Controls.Canvas]::SetTop($border, $p.Y)
    $border.Width = 0
    $border.Height = 0
    & $updateMask
  })

  $canvas.Add_MouseMove({
    param($sender, $eventArgs)
    if (-not $script:shotStart) { return }
    $p = $eventArgs.GetPosition($canvas)
    $x = [Math]::Min($script:shotStart.X, $p.X)
    $y = [Math]::Min($script:shotStart.Y, $p.Y)
    $w = [Math]::Abs($p.X - $script:shotStart.X)
    $h = [Math]::Abs($p.Y - $script:shotStart.Y)
    $script:shotRect = New-Object System.Windows.Rect($x, $y, $w, $h)
    [System.Windows.Controls.Canvas]::SetLeft($border, $x)
    [System.Windows.Controls.Canvas]::SetTop($border, $y)
    $border.Width = $w
    $border.Height = $h
    & $updateMask
  })

  $canvas.Add_MouseLeftButtonUp({
    param($sender, $eventArgs)
    if (-not $script:shotStart) { return }
    $r = $script:shotRect
    $script:shotStart = $null
    if ($r.Width -lt 8 -or $r.Height -lt 8) {
      $mask.Data = [System.Windows.Media.Geometry]::Parse("F0 M0,0 H$dipW V$dipH H0 Z")
      $border.Visibility = [System.Windows.Visibility]::Collapsed
      return
    }

    $px = [int][Math]::Round($r.X * $dpiX)
    $py = [int][Math]::Round($r.Y * $dpiY)
    $pw = [int][Math]::Round($r.Width * $dpiX)
    $ph = [int][Math]::Round($r.Height * $dpiY)
    if ($px -lt 0) { $px = 0 }
    if ($py -lt 0) { $py = 0 }
    if (($px + $pw) -gt $shot.Width) { $pw = $shot.Width - $px }
    if (($py + $ph) -gt $shot.Height) { $ph = $shot.Height - $py }

    try {
      $crop = $shot.Clone((New-Object System.Drawing.Rectangle($px, $py, $pw, $ph)), $shot.PixelFormat)
      $root = Get-BallShotRoot
      $shots = Join-Path $root 'shots'
      if (-not (Test-Path $shots)) { [void](New-Item -ItemType Directory -Path $shots -Force) }
      try {
        Get-ChildItem -Path $shots -Filter 'shot-*.png' -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue
      } catch { }
      $name = 'shot-{0}.png' -f (Get-Date -Format 'yyyyMMdd-HHmmss')
      $crop.Save((Join-Path $shots $name), [System.Drawing.Imaging.ImageFormat]::Png)
      $crop.Dispose()
      $pending = [ordered]@{
        file = $name
        mode = $(if ($Mode -eq 'ask') { 'ask' } else { 'translate' })
        width = $pw
        height = $ph
        ts = [int64]((Get-Date).ToUniversalTime() - (Get-Date '1970-01-01')).TotalMilliseconds
      }
      $pendingJson = $pending | ConvertTo-Json -Compress
      [System.IO.File]::WriteAllText((Join-Path $root 'shot-pending.json'), $pendingJson, (New-Object System.Text.UTF8Encoding($false)))
      Write-BallLog ("shot saved {0} {1}x{2} mode={3}" -f $name, $pw, $ph, $Mode)
      $overlay.Close()
      try { $shot.Dispose() } catch { }
      Open-Chat
      Start-Sleep -Milliseconds 320
      try {
        $core = $script:chatWebView.CoreWebView2
        if ($core) { [void]$core.ExecuteScriptAsync("try{window.__dshShotRefresh&&window.__dshShotRefresh()}catch(e){}") }
      } catch { }
    } catch {
      Write-BallLog ("shot: crop failed: {0}" -f $_.Exception.Message)
      try { $overlay.Close() } catch { }
    }
  })

  $overlay.Add_KeyDown({
    param($sender, $eventArgs)
    if ($eventArgs.Key -eq [System.Windows.Input.Key]::Escape) {
      $script:shotStart = $null
      try { $overlay.Close() } catch { }
    }
  })

  $overlay.Add_Closed({
    try { $shot.Dispose() } catch { }
  })

  [void]$overlay.ShowDialog()
  try { $overlay.Content = $null } catch { }
}
#endregion

function Close-BallQuestion {
  $script:questionId = ''
  if ($script:questionWindow -and -not $script:questionWindow.IsDisposed) {
    try { $script:questionWindow.Close() } catch { }
  }
  $script:questionWindow = $null
  $script:questionSelections = @{}
  $script:questionInputs = @{}
  $script:questionButtons = @{}
}

function Send-BallQuestionAnswer([bool]$Defer = $false) {
  if (-not $script:questionId) { return }
  try {
    $answers = @{}
    foreach ($key in @($script:questionSelections.Keys)) {
      $sel = @()
      if ($script:questionSelections[$key]) { $sel = @($script:questionSelections[$key]) }
      $custom = ''
      if ($script:questionInputs.ContainsKey($key) -and $script:questionInputs[$key]) {
        $custom = [string]$script:questionInputs[$key].Text
      }
      $answers[$key] = @{ selected = $sel; custom = $custom }
    }
    $payload = @{ id = $script:questionId; answers = $answers; defer = $Defer } | ConvertTo-Json -Compress -Depth 6
    [System.IO.File]::WriteAllText($script:questionAnswerPath, $payload, (New-Object System.Text.UTF8Encoding($false)))
    Write-BallLog ("question answer: {0} question(s), defer={1}" -f $answers.Count, $Defer)
  } catch {
    Write-BallLog "question answer failed: $_"
  }
  Close-BallQuestion
  if ($Defer) { Focus-MainWindow }
}

function Update-BallQuestionToggles([string]$QuestionId) {
  $list = $script:questionSelections[$QuestionId]
  if (-not $list) { $list = New-Object System.Collections.ArrayList }
  $entries = $script:questionButtons[$QuestionId]
  if (-not $entries) { return }
  $dark = ((Get-ThemeVariant) -eq 'dark')
  $chipHex = if ($dark) { '#2C2C36' } else { '#F4F6FB' }
  $accentHex = if ($dark) { '#2A5BD7' } else { '#2F6BFF' }
  $fgHex = if ($dark) { '#ECEEF4' } else { '#17171C' }
  foreach ($entry in $entries) {
    $on = ($list -contains $entry.label)
    $entry.button.Background = ConvertTo-BallBrush ($(if ($on) { $accentHex } else { $chipHex }))
    $entry.button.Foreground = if ($on) { [System.Windows.Media.Brushes]::White } else { ConvertTo-BallBrush $fgHex }
  }
}

function Show-BallQuestion([string]$Id, $Questions) {
  if ([string]::IsNullOrWhiteSpace($Id)) { return }
  if ($script:questionId -eq $Id -and $script:questionWindow -and -not $script:questionWindow.IsDisposed) { return }
  try {
    Close-BallQuestion
    $dark = ((Get-ThemeVariant) -eq 'dark')
    $bgHex = if ($dark) { '#232329' } else { '#FFFFFF' }
    $fgHex = if ($dark) { '#ECEEF4' } else { '#17171C' }
    $mutedHex = if ($dark) { '#A6ACB9' } else { '#5A6070' }
    $edgeHex = if ($dark) { '#3C3C48' } else { '#E4E7EF' }
    $okHex = if ($dark) { '#2A5BD7' } else { '#2F6BFF' }
    $chipHex = if ($dark) { '#2C2C36' } else { '#F4F6FB' }

    $win = New-Object System.Windows.Window
    $win.WindowStyle = [System.Windows.WindowStyle]::None
    $win.AllowsTransparency = $true
    $win.Background = [System.Windows.Media.Brushes]::Transparent
    $win.ShowInTaskbar = $false
    $win.Topmost = $true
    $win.ResizeMode = [System.Windows.ResizeMode]::NoResize
    $win.SizeToContent = [System.Windows.SizeToContent]::WidthAndHeight

    $border = New-Object System.Windows.Controls.Border
    $border.Background = ConvertTo-BallBrush $bgHex
    $border.BorderBrush = ConvertTo-BallBrush $edgeHex
    $border.BorderThickness = New-Object System.Windows.Thickness(1)
    $border.CornerRadius = New-Object System.Windows.CornerRadius(12)
    $border.Padding = New-Object System.Windows.Thickness(14, 12, 14, 12)
    $border.Margin = New-Object System.Windows.Thickness(14)
    $border.Width = 360
    $shadow = New-Object System.Windows.Media.Effects.DropShadowEffect
    $shadow.BlurRadius = 22
    $shadow.ShadowDepth = 5
    $shadow.Opacity = 0.24
    $shadow.Direction = 270
    $border.Effect = $shadow

    $stack = New-Object System.Windows.Controls.StackPanel

    $title = New-Object System.Windows.Controls.TextBlock
    $title.Text = if (@($Questions).Count -gt 1) { ('DSH 有 {0} 个问题需要你回答' -f @($Questions).Count) } else { 'DSH 提问' }
    $title.Foreground = ConvertTo-BallBrush $mutedHex
    $title.FontSize = 11
    [void]$stack.Children.Add($title)

    $index = 0
    foreach ($question in @($Questions)) {
      $index += 1
      $qid = ''
      $text = ''
      $header = ''
      $multi = $false
      $options = @()
      try { $qid = [string]$question.id } catch { }
      try { $text = [string]$question.question } catch { }
      try { $header = [string]$question.header } catch { }
      try { $multi = [bool]$question.multi } catch { }
      try { $options = @($question.options) } catch { }
      if ([string]::IsNullOrWhiteSpace($qid)) { continue }

      if ($header) {
        $head = New-Object System.Windows.Controls.TextBlock
        $head.Text = $header
        $head.Foreground = ConvertTo-BallBrush $mutedHex
        $head.FontSize = 10.5
        $head.Margin = New-Object System.Windows.Thickness(0, 10, 0, 0)
        [void]$stack.Children.Add($head)
      }

      $body = New-Object System.Windows.Controls.TextBlock
      $body.Text = $text
      $body.Foreground = ConvertTo-BallBrush $fgHex
      $body.FontSize = 13
      $body.FontWeight = [System.Windows.FontWeights]::SemiBold
      $body.Margin = New-Object System.Windows.Thickness(0, 4, 0, 0)
      $body.TextWrapping = [System.Windows.TextWrapping]::Wrap
      [void]$stack.Children.Add($body)

      $script:questionSelections[$qid] = New-Object System.Collections.ArrayList
      $script:questionButtons[$qid] = New-Object System.Collections.ArrayList

      foreach ($option in $options) {
        $label = ''
        try { $label = [string]$option.label } catch { }
        if ([string]::IsNullOrWhiteSpace($label)) { continue }
        $button = New-Object System.Windows.Controls.Button
        $button.Content = $label
        $button.FontSize = 12
        $button.HorizontalContentAlignment = [System.Windows.HorizontalAlignment]::Left
        $button.Padding = New-Object System.Windows.Thickness(10, 6, 10, 6)
        $button.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
        $button.Background = ConvertTo-BallBrush $chipHex
        $button.Foreground = ConvertTo-BallBrush $fgHex
        $button.BorderThickness = New-Object System.Windows.Thickness(0)
        $button.Cursor = [System.Windows.Input.Cursors]::Hand
        $button.Tag = ('{0}|{1}|{2}' -f $qid, $(if ($multi) { '1' } else { '0' }), $label)
        $button.Add_Click({
          param($sender, $args)
          $parts = [string]$sender.Tag -split '\|', 3
          if ($parts.Count -lt 3) { return }
          $target = $parts[0]
          $isMulti = ($parts[1] -eq '1')
          $picked = $parts[2]
          if (-not $script:questionSelections.ContainsKey($target)) {
            $script:questionSelections[$target] = New-Object System.Collections.ArrayList
          }
          $bucket = $script:questionSelections[$target]
          if ($isMulti) {
            if ($bucket -contains $picked) { [void]$bucket.Remove($picked) } else { [void]$bucket.Add($picked) }
          } else {
            [void]$bucket.Clear()
            [void]$bucket.Add($picked)
          }
          Update-BallQuestionToggles $target
        })
        [void]$script:questionButtons[$qid].Add(@{ label = $label; button = $button })
        [void]$stack.Children.Add($button)
      }

      $box = New-Object System.Windows.Controls.TextBox
      $box.FontSize = 12
      $box.Padding = New-Object System.Windows.Thickness(8, 6, 8, 6)
      $box.Margin = New-Object System.Windows.Thickness(0, 8, 0, 0)
      $box.MinHeight = 30
      $box.MaxHeight = 90
      $box.AcceptsReturn = $true
      $box.TextWrapping = [System.Windows.TextWrapping]::Wrap
      $box.VerticalScrollBarVisibility = [System.Windows.Controls.ScrollBarVisibility]::Auto
      $box.Background = ConvertTo-BallBrush $chipHex
      $box.Foreground = ConvertTo-BallBrush $fgHex
      $box.BorderThickness = New-Object System.Windows.Thickness(0)
      $box.CaretBrush = ConvertTo-BallBrush $fgHex
      $box.ToolTip = '也可以直接输入回答（Ctrl+Enter 提交）'
      [void]$stack.Children.Add($box)
      $script:questionInputs[$qid] = $box
    }

    $hint = New-Object System.Windows.Controls.TextBlock
    $hint.Text = '选项可点选；也可以直接在框里打字，Ctrl+Enter 提交'
    $hint.Foreground = ConvertTo-BallBrush $mutedHex
    $hint.FontSize = 10.5
    $hint.Margin = New-Object System.Windows.Thickness(2, 6, 0, 0)
    $hint.TextWrapping = [System.Windows.TextWrapping]::Wrap
    [void]$stack.Children.Add($hint)

    $row = New-Object System.Windows.Controls.StackPanel
    $row.Orientation = [System.Windows.Controls.Orientation]::Horizontal
    $row.HorizontalAlignment = [System.Windows.HorizontalAlignment]::Right
    $row.Margin = New-Object System.Windows.Thickness(0, 10, 0, 0)

    $deferButton = New-Object System.Windows.Controls.Button
    $deferButton.Content = '去主窗口回答'
    $deferButton.FontSize = 12
    $deferButton.Padding = New-Object System.Windows.Thickness(10, 4, 10, 4)
    $deferButton.Margin = New-Object System.Windows.Thickness(0, 0, 8, 0)
    $deferButton.Background = ConvertTo-BallBrush $chipHex
    $deferButton.Foreground = ConvertTo-BallBrush $mutedHex
    $deferButton.BorderThickness = New-Object System.Windows.Thickness(0)
    $deferButton.Add_Click({ Send-BallQuestionAnswer $true })
    [void]$row.Children.Add($deferButton)

    $submit = New-Object System.Windows.Controls.Button
    $submit.Content = '提交'
    $submit.FontSize = 12
    $submit.Padding = New-Object System.Windows.Thickness(14, 4, 14, 4)
    $submit.Background = ConvertTo-BallBrush $okHex
    $submit.Foreground = [System.Windows.Media.Brushes]::White
    $submit.BorderThickness = New-Object System.Windows.Thickness(0)
    $submit.Add_Click({ Send-BallQuestionAnswer $false })
    [void]$row.Children.Add($submit)

    [void]$stack.Children.Add($row)
    $scroll = New-Object System.Windows.Controls.ScrollViewer
    $scroll.VerticalScrollBarVisibility = [System.Windows.Controls.ScrollBarVisibility]::Auto
    $scroll.HorizontalScrollBarVisibility = [System.Windows.Controls.ScrollBarVisibility]::Disabled
    $scroll.Content = $stack
    $border.Child = $scroll
    $win.Content = $border
    # 问题多时内容会高于屏幕：按工作区高度封顶 + 可滚动，否则下面的按钮点不到
    $workAreaQ = [System.Windows.SystemParameters]::WorkArea
    $border.MaxHeight = [Math]::Max(280, ($workAreaQ.Height * 0.86))
    # DragMove() 在 ScrollViewer 里会被吞掉，改成手动拖：记录起点 + Preview 事件里算位移
    $script:qDrag = $false
    $script:qStartCursor = [System.Windows.Point]::new(0, 0)
    $script:qStartLeft = 0.0
    $script:qStartTop = 0.0
    $win.Add_PreviewMouseLeftButtonDown({
      param($sender, $args)
      try {
        $src = $args.OriginalSource
        $typeName = if ($src) { $src.GetType().Name } else { "" }
        if ($typeName -match "Button|TextBox|ScrollBar|Thumb|RepeatButton") { return }
        $script:qDrag = $true
        $cursorPos = [System.Windows.Forms.Cursor]::Position
        $script:qStartCursor = [System.Windows.Point]::new($cursorPos.X, $cursorPos.Y)
        $script:qStartLeft = [double]$script:questionWindow.Left
        $script:qStartTop = [double]$script:questionWindow.Top
      } catch { }
    })
    $win.Add_PreviewMouseMove({
      param($sender, $args)
      if (-not $script:qDrag) { return }
      try {
        if ($args.LeftButton -ne [System.Windows.Input.MouseButtonState]::Pressed) { $script:qDrag = $false; return }
        $cursorPos = [System.Windows.Forms.Cursor]::Position
        $sx = if ($script:dpiX -gt 0) { $script:dpiX } else { 1 }
        $sy = if ($script:dpiY -gt 0) { $script:dpiY } else { 1 }
        $target = $script:questionWindow
        $target.Left = $script:qStartLeft + (($cursorPos.X - $script:qStartCursor.X) / $sx)
        $target.Top = $script:qStartTop + (($cursorPos.Y - $script:qStartCursor.Y) / $sy)
      } catch { }
    })
    $win.Add_PreviewMouseLeftButtonUp({
      param($sender, $args)
      $script:qDrag = $false
      try {
        $target = $script:questionWindow
        if (-not $target) { return }
        $areaR = [System.Windows.SystemParameters]::WorkArea
        $w = if ($target.ActualWidth -gt 0) { $target.ActualWidth } else { 388 }
        $h = if ($target.ActualHeight -gt 0) { $target.ActualHeight } else { 300 }
        if (($target.Left + $w) -gt $areaR.Right) { $target.Left = $areaR.Right - $w - 8 }
        if (($target.Top + $h) -gt $areaR.Bottom) { $target.Top = $areaR.Bottom - $h - 8 }
        if ($target.Left -lt $areaR.Left) { $target.Left = $areaR.Left + 8 }
        if ($target.Top -lt $areaR.Top) { $target.Top = $areaR.Top + 8 }
      } catch { }
    })

    $win.Add_KeyDown({
      param($sender, $args)
      if ($args.Key -eq [System.Windows.Input.Key]::Escape) { Send-BallQuestionAnswer $true }
      if ($args.Key -eq [System.Windows.Input.Key]::Enter -and ([System.Windows.Input.Keyboard]::Modifiers -band [System.Windows.Input.ModifierKeys]::Control)) {
        Send-BallQuestionAnswer $false
      }
    })
    $win.Add_Loaded({
      $script:approvalTopTimer = New-Object System.Windows.Threading.DispatcherTimer
      $script:approvalTopTimer.Interval = [TimeSpan]::FromMilliseconds(1500)
      $script:approvalTopTimer.Add_Tick({
        try {
          if ($script:approvalWindow -and -not $script:approvalWindow.IsDisposed) {
            $w = $script:approvalWindow
            $w.Topmost = $false
            $w.Topmost = $true
            $h = (New-Object System.Windows.Interop.WindowInteropHelper($w)).Handle
            [void][DqcBallNative]::SetWindowPos($h, [DqcBallNative]::HWND_TOPMOST, 0, 0, 0, 0, 0x0053)
            if (-not $script:approvalTopLogged) {
              $script:approvalTopLogged = $true
              Write-BallLog 'approval card raised'
            }
          }
        } catch { Write-BallLog ("approval raise failed: {0}" -f $_) }
      })
      $script:approvalTopTimer.Start()
      $win.Dispatcher.BeginInvoke([Action]{
        try {
          if ($script:approvalScroll -and $script:approvalExpand) {
            if ($script:approvalScroll.ExtentHeight -le 172) {
              $script:approvalExpand.Visibility = [System.Windows.Visibility]::Collapsed
            }
          }
        } catch { }
      }) | Out-Null
      $timer = New-Object System.Windows.Threading.DispatcherTimer
      $timer.Interval = [TimeSpan]::FromMinutes(10)
      $timer.Add_Tick({
        $timer.Stop()
        Close-BallQuestion
      })
      $timer.Start()
    })

    $scaleX = if ($script:dpiX -gt 0) { $script:dpiX } else { 1 }
    $anchor = $script:ball.PointToScreen((New-Object System.Windows.Point(0, 0)))
    $ballLeftDip = $anchor.X / $scaleX
    $ballTopDip = $anchor.Y / $scaleX
    $area = [System.Windows.SystemParameters]::WorkArea
    $win.Left = $ballLeftDip - 400
    $win.Top = $ballTopDip - 120
    if ($win.Left -lt $area.Left) { $win.Left = $area.Left + 8 }
    if (($win.Left + 400) -gt $area.Right) { $win.Left = $area.Right - 400 }
    if ($win.Top -lt $area.Top) { $win.Top = $area.Top + 8 }
    if (($win.Top + 260) -gt $area.Bottom) { $win.Top = [Math]::Max($area.Top + 8, $area.Bottom - 260) }

    $script:questionWindow = $win
    $script:questionId = $Id
    $win.Show()
    $win.Activate()
    # 内容高度只有 Show 之后才确定，按真实尺寸再夹一次，别让底部按钮落到屏外
    try {
      $realW = if ($win.ActualWidth -gt 0) { $win.ActualWidth } else { 400 }
      $realH = if ($win.ActualHeight -gt 0) { $win.ActualHeight } else { 260 }
      if (($win.Left + $realW) -gt $area.Right) { $win.Left = $area.Right - $realW - 8 }
      if (($win.Top + $realH) -gt $area.Bottom) { $win.Top = $area.Bottom - $realH - 8 }
      if ($win.Left -lt $area.Left) { $win.Left = $area.Left + 8 }
      if ($win.Top -lt $area.Top) { $win.Top = $area.Top + 8 }
      Write-BallLog ("question bubble placed: {0},{1} {2}x{3}" -f [int]$win.Left, [int]$win.Top, [int]$realW, [int]$realH)
    } catch { }
    Write-BallLog ("question bubble: {0} ({1} question(s))" -f $Id, @($Questions).Count)
  } catch {
    Write-BallLog "question bubble failed: $_"
  }
}

function Close-BallApproval {
  try {
  } catch { }
  if ($script:approvalWindow -and -not $script:approvalWindow.IsDisposed) { Write-BallLog 'approval card closed' }
  $script:approvalId = ''
  if ($script:approvalTopTimer) {
    try { $script:approvalTopTimer.Stop() } catch { }
    $script:approvalTopTimer = $null
  }
  if ($script:approvalWindow -and -not $script:approvalWindow.IsDisposed) {
    try { $script:approvalWindow.Hide() } catch { try { $script:approvalWindow.Close() } catch { } }
  }
  $script:approvalWindow = $null
}

function Show-BallNotice([string]$Title, [string]$Detail, [string]$SessionId, [string]$Action) {
  try {
    if ($script:noticeWindow -and -not $script:noticeWindow.IsDisposed) { $script:noticeWindow.Close() }
    $dark = ((Get-ThemeVariant) -eq 'dark')
    $fg = if ($dark) { '#ECEEF4' } else { '#17171C' }
    $muted = if ($dark) { '#A6ACB9' } else { '#5A6070' }
    $card = if ($dark) { '#232329' } else { '#FFFFFF' }
    $line = if ($dark) { '#3C3C48' } else { '#E4E7EF' }
    $win = New-Object System.Windows.Window
    $win.WindowStyle = [System.Windows.WindowStyle]::None
    $win.AllowsTransparency = $true
    $win.Background = [System.Windows.Media.Brushes]::Transparent
    $win.ShowInTaskbar = $false
    $win.Topmost = $true
    $win.ResizeMode = [System.Windows.ResizeMode]::NoResize
    $win.SizeToContent = [System.Windows.SizeToContent]::WidthAndHeight
    $stack = New-Object System.Windows.Controls.StackPanel
    $head = New-Object System.Windows.Controls.TextBlock
    $head.Text = if ($Title) { $Title } else { '有新消息' }
    $head.FontSize = 13
    $head.FontWeight = [System.Windows.FontWeights]::SemiBold
    $head.TextWrapping = [System.Windows.TextWrapping]::Wrap
    $head.Foreground = ConvertTo-BallBrush $fg
    [void]$stack.Children.Add($head)
    $body = New-Object System.Windows.Controls.TextBlock
    $body.Text = $Detail
    $body.FontSize = 12
    $body.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
    $body.TextWrapping = [System.Windows.TextWrapping]::Wrap
    $body.Foreground = ConvertTo-BallBrush $muted
    [void]$stack.Children.Add($body)
    $hint = New-Object System.Windows.Controls.TextBlock
    $hint.Text = '点一下切过去 · 2 分钟后自动收'
    $hint.FontSize = 10
    $hint.Margin = New-Object System.Windows.Thickness(0, 8, 0, 0)
    $hint.Foreground = ConvertTo-BallBrush $muted
    [void]$stack.Children.Add($hint)
    $border = New-Object System.Windows.Controls.Border
    $border.Background = ConvertTo-BallBrush $card
    $border.BorderBrush = ConvertTo-BallBrush $line
    $border.BorderThickness = New-Object System.Windows.Thickness(1)
    $border.CornerRadius = New-Object System.Windows.CornerRadius(14)
    $border.Padding = New-Object System.Windows.Thickness(16, 13, 16, 13)
    $border.Width = 300
    $border.Margin = New-Object System.Windows.Thickness(12)
    $closeBtn = New-Object System.Windows.Controls.TextBlock
    $closeBtn.Text = '×'
    $closeBtn.FontSize = 15
    $closeBtn.HorizontalAlignment = 'Right'
    $closeBtn.VerticalAlignment = 'Top'
    $closeBtn.Margin = New-Object System.Windows.Thickness(0, -6, -2, 0)
    $closeBtn.Cursor = [System.Windows.Input.Cursors]::Hand
    $closeBtn.Foreground = ConvertTo-BallBrush $muted
    $closeBtn.Add_MouseLeftButtonDown({
      try {
        $script:suppressSwitch = $true
        $script:noticeWindow.Hide()
        $script:noticeShownAt = $null
      } catch { }
    })
    $grid = New-Object System.Windows.Controls.Grid
    [void]$grid.Children.Add($stack)
    [void]$grid.Children.Add($closeBtn)
    $border.Child = $grid
    $shadow = New-Object System.Windows.Media.Effects.DropShadowEffect
    $shadow.BlurRadius = 20
    $shadow.ShadowDepth = 4
    $shadow.Opacity = 0.22
    $shadow.Direction = 270
    $border.Effect = $shadow
    $win.Content = $border
    $win.Add_Loaded({
      try {
        $wa = [System.Windows.SystemParameters]::WorkArea
        $ballPos = $null
        try {
          $posPath = Join-Path $script:root 'ball-position.json'
          if (Test-Path -LiteralPath $posPath) {
            $ballPos = (Get-Content -LiteralPath $posPath -Raw -Encoding UTF8) | ConvertFrom-Json
          }
        } catch { }
        if ($ballPos) {
          $bx = [double]$ballPos.x
          $by = [double]$ballPos.y
          $bw = if ($ballPos.size) { [double]$ballPos.size } else { 48 }
          $win.Left = $bx - $win.ActualWidth - 10
          $win.Top = $by + (($bw - $win.ActualHeight) / 2)
        } else {
          $win.Left = $wa.Right - $win.ActualWidth - 20
          $win.Top = $wa.Bottom - $win.ActualHeight - 96
        }
        if ($win.Left -lt $wa.Left + 8) { $win.Left = $wa.Left + 8 }
        if ($win.Top -lt $wa.Top + 8) { $win.Top = $wa.Top + 8 }
        if ($win.Top + $win.ActualHeight -gt $wa.Bottom - 8) { $win.Top = $wa.Bottom - $win.ActualHeight - 8 }
        Write-BallLog ('notice placed at ' + [int]$win.Left + ',' + [int]$win.Top)
      } catch { }
    })
    $script:noticeSessionId = $SessionId
    $script:noticeAction = $Action
    $win.Add_MouseLeftButtonDown({
      if ($script:suppressSwitch) { $script:suppressSwitch = $false; return }
      try {
        Write-BallLog ('notice clicked session=' + $script:noticeSessionId)
        if ($script:noticeSessionId) {
          $click = ConvertTo-Json @{ sessionId = $script:noticeSessionId } -Compress
          [System.IO.File]::WriteAllText((Join-Path $script:root 'notify-click.json'), $click, (New-Object System.Text.UTF8Encoding($false)))
          Write-BallLog 'notice click written notify-click.json'
        }
        # 只有宿主判定“面板打开后正好停在该会话”时才开面板；否则仅提示，避免切会话把问答取消
        $action = [string]$script:noticeAction
        Write-BallLog ('notice click action=' + $action)
        if ($action -eq 'open') {
          try {
            if (-not $script:chatWindow -or -not $script:chatWindow.IsVisible) {
              Show-ChatWindow
              Write-BallLog 'notice click -> opening panel'
            }
          } catch { Write-BallLog ('notice click open panel failed: ' + $_) }
        } else {
          Write-BallLog 'notice click -> hint only (no panel, would cancel question)'
        }
      } catch { Write-BallLog ('notice click failed: ' + $_) }
      try { $win.Hide() } catch { }
      $script:noticeShownAt = $null
    })
    try {
      $app = [System.Windows.Application]::Current
      if ($app) { $app.ShutdownMode = [System.Windows.ShutdownMode]::OnExplicitShutdown }
    } catch { }
    $script:noticeWindow = $win
    $win.Show()
    $script:noticeShownAt = Get-Date
    Write-BallLog ('notice shown: ' + $Title)
  } catch {
    Write-BallLog ('notice failed: ' + $_)
  }
}

function Show-BallApprovalDone([string]$Message) {
  try {
    $win = $script:approvalWindow
    if (-not $win -or $win.IsDisposed) { Close-BallApproval; return }
    $dark = ((Get-ThemeVariant) -eq 'dark')
    $fg = if ($dark) { '#ECEEF4' } else { '#17171C' }
    $muted = if ($dark) { '#9BA1AE' } else { '#6B7079' }
    $card = if ($dark) { '#232329' } else { '#FFFFFF' }
    $line = if ($dark) { '#3A3A42' } else { '#E6E4E0' }
    $stack = New-Object System.Windows.Controls.StackPanel
    $msg = New-Object System.Windows.Controls.TextBlock
    $msg.Text = $Message
    $msg.FontSize = 13
    $msg.TextWrapping = [System.Windows.TextWrapping]::Wrap
    $msg.Foreground = ConvertTo-BallBrush $fg
    [void]$stack.Children.Add($msg)
    $hint = New-Object System.Windows.Controls.TextBlock
    $hint.Text = '3 秒后自动消失'
    $hint.FontSize = 11
    $hint.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
    $hint.Foreground = ConvertTo-BallBrush $muted
    [void]$stack.Children.Add($hint)
    $border = New-Object System.Windows.Controls.Border
    $border.CornerRadius = New-Object System.Windows.CornerRadius(14)
    $border.Background = ConvertTo-BallBrush $card
    $border.BorderBrush = ConvertTo-BallBrush $line
    $border.BorderThickness = New-Object System.Windows.Thickness(1)
    $border.Padding = New-Object System.Windows.Thickness(16, 13, 16, 13)
    $border.Child = $stack
    $win.Content = $border
    if ($script:approvalNoticeTimer) { try { $script:approvalNoticeTimer.Stop() } catch { } }
    $script:approvalNoticeId = $script:approvalId
    $timer = New-Object System.Windows.Threading.DispatcherTimer
    $timer.Interval = [TimeSpan]::FromSeconds(3)
    $script:approvalNoticeTimer = $timer
    $timer.Add_Tick({
      try { $timer.Stop() } catch { }
      if ($script:approvalId -eq $script:approvalNoticeId) {
        try { Close-BallApproval } catch { Write-BallLog ('done timer close failed: ' + $_) }
      }
    })
    $script:approvalNoticeUntil = (Get-Date).AddSeconds(3.2)
$timer.Start()
    Write-BallLog 'approval card -> done notice'
  } catch {
    Write-BallLog ("approval done notice failed: {0}" -f $_)
    Close-BallApproval
  }
}

function Send-BallApprovalDecision([string]$Decision) {

  if (-not $script:approvalId) { return }
  $script:approvalDone[$script:approvalId] = $true
  try { Remove-Item -LiteralPath $script:approvalPath -Force -ErrorAction SilentlyContinue } catch { }
  try {
    $payload = @{ id = $script:approvalId; decision = $Decision } | ConvertTo-Json -Compress
    [System.IO.File]::WriteAllText($script:approvalAnswerPath, $payload, (New-Object System.Text.UTF8Encoding($false)))
    Write-BallLog ("approval answer: {0} id={1}" -f $Decision, $script:approvalId)
  } catch {
    Write-BallLog "approval answer failed: $_"
  }
  try { Remove-Item -LiteralPath $script:approvalPath -Force -ErrorAction SilentlyContinue } catch { }
  $note = if ($Decision -eq 'rejected') { '已拒绝。主窗口那张卡点一下即可清掉。' } else { '已批准。主窗口那张卡点一下即可清掉。' }
  Show-BallApprovalDone $note
}

function Show-BallApproval([string]$Id, [string]$Title, [string]$Detail, [string]$Tool, [string]$Cwd) {
  if ([string]::IsNullOrWhiteSpace($Id)) { return }
  if ($script:approvalDone.ContainsKey($Id)) { return }
  if ($script:approvalShown.ContainsKey($Id)) { return }
  $script:approvalShown[$Id] = $true
  $script:approvalShownAt = Get-Date
  if ($script:approvalId -eq $Id -and $script:approvalWindow -and -not $script:approvalWindow.IsDisposed) { return }
  try {
    Close-BallApproval
    $dark = ((Get-ThemeVariant) -eq 'dark')
    $bgHex = if ($dark) { '#232329' } else { '#FFFFFF' }
    $fgHex = if ($dark) { '#ECEEF4' } else { '#17171C' }
    $mutedHex = if ($dark) { '#A6ACB9' } else { '#5A6070' }
    $edgeHex = if ($dark) { '#3C3C48' } else { '#E4E7EF' }
    $okHex = if ($dark) { '#1F7A4D' } else { '#0F7B4F' }
    $noHex = if ($dark) { '#5A3038' } else { '#FBE9EC' }
    $noFgHex = if ($dark) { '#F2C3CB' } else { '#A8202F' }

    $win = New-Object System.Windows.Window
    $win.WindowStyle = [System.Windows.WindowStyle]::None
    $win.AllowsTransparency = $true
    $win.Background = [System.Windows.Media.Brushes]::Transparent
    $win.ShowInTaskbar = $false
    $win.Topmost = $true
    $win.ResizeMode = [System.Windows.ResizeMode]::NoResize
    $win.SizeToContent = [System.Windows.SizeToContent]::WidthAndHeight

    $border = New-Object System.Windows.Controls.Border
    $border.Background = ConvertTo-BallBrush $bgHex
    $border.BorderBrush = ConvertTo-BallBrush $edgeHex
    $border.BorderThickness = New-Object System.Windows.Thickness(1)
    $border.CornerRadius = New-Object System.Windows.CornerRadius(12)
    $border.Padding = New-Object System.Windows.Thickness(14, 12, 14, 12)
    $border.Margin = New-Object System.Windows.Thickness(14)
    $border.Width = 320
    $shadow = New-Object System.Windows.Media.Effects.DropShadowEffect
    $shadow.BlurRadius = 22
    $shadow.ShadowDepth = 5
    $shadow.Opacity = 0.24
    $shadow.Direction = 270
    $border.Effect = $shadow

    $stack = New-Object System.Windows.Controls.StackPanel

    $head = New-Object System.Windows.Controls.TextBlock
    $head.Text = if ($Title) { $Title } else { '需要你的批准' }
    $head.Foreground = ConvertTo-BallBrush $fgHex
    $head.FontSize = 13
    $head.FontWeight = [System.Windows.FontWeights]::SemiBold
    $head.TextWrapping = [System.Windows.TextWrapping]::Wrap
    [void]$stack.Children.Add($head)

    $toolText = (@($Tool, $Cwd) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }) -join '  ·  '
    if (-not [string]::IsNullOrWhiteSpace($toolText)) {
      $meta = New-Object System.Windows.Controls.TextBlock
      $meta.Text = $toolText
      $meta.Foreground = ConvertTo-BallBrush $mutedHex
      $meta.FontSize = 11
      $meta.Opacity = 0.85
      $meta.Margin = New-Object System.Windows.Thickness(0, 5, 0, 0)
      $meta.TextWrapping = [System.Windows.TextWrapping]::Wrap
      [void]$stack.Children.Add($meta)
    }

    $body = New-Object System.Windows.Controls.TextBlock
    $detailText = $Detail
if (-not $detailText) {
  $parts = @()
  if ($Tool) { $parts += ('工具：' + $Tool) }
  if ($Cwd) { $parts += ('目录：' + $Cwd) }
  if ($parts.Count -eq 0) { $parts += '这个操作需要你确认。' }
  $detailText = ($parts -join "`r`n")
}
$body.Text = $detailText
    $body.Foreground = ConvertTo-BallBrush $mutedHex
    $body.FontSize = 12
    $body.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
    $body.TextWrapping = [System.Windows.TextWrapping]::Wrap

    $scroll = New-Object System.Windows.Controls.ScrollViewer
    $scroll.MaxHeight = 168
    $scroll.VerticalScrollBarVisibility = [System.Windows.Controls.ScrollBarVisibility]::Auto
    $scroll.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
    $scroll.Content = $body
    [void]$stack.Children.Add($scroll)
    $script:approvalScroll = $scroll

    $expand = New-Object System.Windows.Controls.Button
$expand.Content = '展开全文'
$expand.FontSize = 11
$expand.Padding = New-Object System.Windows.Thickness(0)
$expand.Margin = New-Object System.Windows.Thickness(0, 6, 0, 0)
$expand.HorizontalAlignment = [System.Windows.HorizontalAlignment]::Left
$expand.Background = [System.Windows.Media.Brushes]::Transparent
$expand.BorderThickness = New-Object System.Windows.Thickness(0)
$expand.Foreground = ConvertTo-BallBrush $mutedHex
$expand.Cursor = [System.Windows.Input.Cursors]::Hand
$expand.Focusable = $false
$expand.Add_Click({
  try {
    $sc = $script:approvalScroll
    $ex = $script:approvalExpand
    if (-not $sc -or -not $ex) { return }
    if ($sc.MaxHeight -gt 200) {
      $sc.MaxHeight = 168
      $ex.Content = '展开全文'
    } else {
      $sc.MaxHeight = [Math]::Min(900, [System.Windows.SystemParameters]::WorkArea.Height - 200)
      $ex.Content = '收起'
    }
    Write-BallLog 'approval card toggled'
  } catch {
    Write-BallLog ("approval toggle failed: {0}" -f $_)
  }
})
[void]$stack.Children.Add($expand)
$script:approvalExpand = $expand

    $row = New-Object System.Windows.Controls.StackPanel
    $row.Orientation = [System.Windows.Controls.Orientation]::Horizontal
    $row.HorizontalAlignment = [System.Windows.HorizontalAlignment]::Right
    $row.Margin = New-Object System.Windows.Thickness(0, 12, 0, 0)

    $reject = New-Object System.Windows.Controls.Button
    $reject.Content = '拒绝'
    $reject.FontSize = 12
    $reject.Padding = New-Object System.Windows.Thickness(12, 4, 12, 4)
    $reject.Margin = New-Object System.Windows.Thickness(0, 0, 8, 0)
    $reject.Background = ConvertTo-BallBrush $noHex
    $reject.Foreground = ConvertTo-BallBrush $noFgHex
    $reject.BorderThickness = New-Object System.Windows.Thickness(0)
    $reject.Add_Click({ Send-BallApprovalDecision 'rejected' })
    [void]$row.Children.Add($reject)

    $allow = New-Object System.Windows.Controls.Button
    $allow.Content = '批准（仅这一次）'
    $allow.FontSize = 12
    $allow.Padding = New-Object System.Windows.Thickness(12, 4, 12, 4)
    $allow.Background = ConvertTo-BallBrush $okHex
    $allow.Foreground = [System.Windows.Media.Brushes]::White
    $allow.BorderThickness = New-Object System.Windows.Thickness(0)
    $allow.Add_Click({ Send-BallApprovalDecision 'allowed-once' })
    [void]$row.Children.Add($allow)

    [void]$stack.Children.Add($row)
    $border.Child = $stack
    $win.Content = $border

    $win.Add_KeyDown({
      param($sender, $args)
      if ($args.Key -eq [System.Windows.Input.Key]::Escape) { Close-BallApproval }
    })
    $win.Add_Loaded({
      $timer = New-Object System.Windows.Threading.DispatcherTimer
      $timer.Interval = [TimeSpan]::FromMinutes(5)
      $timer.Add_Tick({
        $timer.Stop()
        Close-BallApproval
      })
      $timer.Start()
    })

    $area = [System.Windows.SystemParameters]::WorkArea
    $win.Left = $script:window.Left + 72
    $win.Top = $script:window.Top - 96
    if (($win.Left + 360) -gt $area.Right) { $win.Left = $area.Right - 360 }
    if ($win.Top -lt $area.Top) { $win.Top = $script:window.Top + 72 }

    $script:approvalWindow = $win
    $script:approvalId = $Id
    $win.Add_PreviewMouseDown({
      param($sender, $args)
      try {
        $name = ''
        if ($args.OriginalSource -and $args.OriginalSource.GetType) { $name = $args.OriginalSource.GetType().Name }
        Write-BallLog ("approval mouse down: {0}" -f $name)
      } catch { }
    })
    $win.Show()
    $win.Activate()
    try { [void]$win.Focus() } catch { }
    Write-BallLog ("approval bubble: {0}" -f $Id)
  } catch {
    Write-BallLog "approval bubble failed: $_"
  }
}

function Open-Chat {
  if (-not (Read-State)) { return }
  Write-BallLog 'open chat requested'
  if (Show-ChatWindow) { return }
  if (-not $script:webViewReady) {
    Open-BrowserChat
    return
  }
  try {
    if (New-ChatWindow) { return }
  } catch {
    Write-BallLog "webview chat failed: $_"
    Close-ChatWindow
  }
  Open-BrowserChat
}

function Save-Position {
  try {
    # Store both absolute DIP coordinates and a monitor-relative fraction, so a
    # different monitor layout (unplugged screen, new resolution) can remap it.
    $fx = $null
    $fy = $null
    $mon = $null
    try {
      $scaleX = if ($script:dpiX -gt 0) { $script:dpiX } else { 1 }
      $scaleY = if ($script:dpiY -gt 0) { $script:dpiY } else { 1 }
      $centerX = [int](($window.Left + ($window.Width / 2)) * $scaleX)
      $centerY = [int](($window.Top + ($window.Height / 2)) * $scaleY)
      $screen = [System.Windows.Forms.Screen]::FromPoint((New-Object System.Drawing.Point($centerX, $centerY)))
      if ($screen) {
        $area = $screen.WorkingArea
        $areaLeft = $area.Left / $scaleX
        $areaTop = $area.Top / $scaleY
        $areaWidth = $area.Width / $scaleX
        $areaHeight = $area.Height / $scaleY
        if ($areaWidth -gt 0) { $fx = [Math]::Round(($window.Left - $areaLeft) / $areaWidth, 4) }
        if ($areaHeight -gt 0) { $fy = [Math]::Round(($window.Top - $areaTop) / $areaHeight, 4) }
        $mon = [string]$screen.DeviceName
      }
    } catch {
      Write-BallLog "position fraction failed: $_"
    }
    $payload = @{ x = [double]$window.Left; y = [double]$window.Top; fx = $fx; fy = $fy; mon = $mon } | ConvertTo-Json -Compress
    $parent = Split-Path -Parent $script:positionPath
    if ($parent) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
    Set-Content -LiteralPath $script:positionPath -Value $payload -Encoding UTF8
  } catch {
    Write-BallLog "position save failed: $_"
  }
}

function Save-ChatSize {
  try {
    if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
    $scaleX = [Math]::Max(0.5, $script:dpiX)
    $scaleY = [Math]::Max(0.5, $script:dpiY)
    $width = [Math]::Round($script:chatForm.Width / $scaleX)
    $height = [Math]::Round($script:chatForm.Height / $scaleY)
    if ($width -lt 360) { $width = 360 }
    if ($height -lt 480) { $height = 480 }
    if ($width -gt 1400) { $width = 1400 }
    if ($height -gt 1600) { $height = 1600 }
    $script:chatWidth = [double]$width
    $script:chatHeight = [double]$height
    $payload = @{ width = [double]$width; height = [double]$height } | ConvertTo-Json -Compress
    [System.IO.File]::WriteAllText($script:chatSizePath, $payload, (New-Object System.Text.UTF8Encoding($false)))
    Write-BallLog ("chat size saved {0}x{1} dip" -f $width, $height)
  } catch {
    Write-BallLog "chat size save failed: $_"
  }
}

function Set-ChatWindowSize {
  param([double]$Width, [double]$Height)
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  try {
    $scaleX = [Math]::Max(0.5, $script:dpiX)
    $scaleY = [Math]::Max(0.5, $script:dpiY)
    $width = [Math]::Max(360, [Math]::Min(1400, $Width))
    $height = [Math]::Max(480, [Math]::Min(1600, $Height))
    $script:chatForm.Width = [int][Math]::Round($width * $scaleX)
    $script:chatForm.Height = [int][Math]::Round($height * $scaleY)
    Update-ChatRegion
    Write-BallLog ("chat resize requested {0}x{1}" -f $width, $height)
  } catch {
    Write-BallLog "chat resize failed: $_"
  }
}

function Start-ChatResize {
  param([string]$Edge)
  if (-not $script:chatForm -or $script:chatForm.IsDisposed) { return }
  $script:chatResizeStart = @{
    edge = $Edge
    left = $script:chatForm.Left
    top = $script:chatForm.Top
    width = $script:chatForm.Width
    height = $script:chatForm.Height
  }
}

function Move-ChatResize {
  param([string]$Edge, [double]$Dx, [double]$Dy)
  if (-not $script:chatForm -or $script:chatForm.IsDisposed -or -not $script:chatResizeStart) { return }
  try {
    $start = $script:chatResizeStart
    $scaleX = [Math]::Max(0.5, $script:dpiX)
    $scaleY = [Math]::Max(0.5, $script:dpiY)
    $dx = [int][Math]::Round($Dx * $scaleX)
    $dy = [int][Math]::Round($Dy * $scaleY)
    $left = [int]$start.left
    $top = [int]$start.top
    $width = [int]$start.width
    $height = [int]$start.height
    $right = $left + $width
    $bottom = $top + $height

    if ($Edge -match 'e') { $width = [int]$start.width + $dx }
    if ($Edge -match 'w') { $width = [int]$start.width - $dx; $left = [int]$start.left + $dx }
    if ($Edge -match 's') { $height = [int]$start.height + $dy }
    if ($Edge -match 'n') { $height = [int]$start.height - $dy; $top = [int]$start.top + $dy }

    $minWidth = [int][Math]::Round(360 * $scaleX)
    $minHeight = [int][Math]::Round(480 * $scaleY)
    $maxWidth = [int][Math]::Round(1400 * $scaleX)
    $maxHeight = [int][Math]::Round(1600 * $scaleY)

    if ($width -lt $minWidth) {
      if ($Edge -match 'w') { $left = $right - $minWidth }
      $width = $minWidth
    }
    if ($height -lt $minHeight) {
      if ($Edge -match 'n') { $top = $bottom - $minHeight }
      $height = $minHeight
    }
    if ($width -gt $maxWidth) {
      if ($Edge -match 'w') { $left = $right - $maxWidth }
      $width = $maxWidth
    }
    if ($height -gt $maxHeight) {
      if ($Edge -match 'n') { $top = $bottom - $maxHeight }
      $height = $maxHeight
    }

    $script:chatForm.SetBounds($left, $top, $width, $height)
    Update-ChatRegion
  } catch {
    Write-BallLog "chat edge resize failed: $_"
  }
}

function End-ChatResize {
  $script:chatResizeStart = $null
  Save-ChatSize
}

function Snap-BallToEdge {
  try {
    if (-not $script:moved) { return }
    $dpi = [System.Windows.Media.VisualTreeHelper]::GetDpi($window)
    $scaleX = [Math]::Max(0.5, $dpi.DpiScaleX)
    $scaleY = [Math]::Max(0.5, $dpi.DpiScaleY)
    $handle = (New-Object System.Windows.Interop.WindowInteropHelper($window)).Handle
    $screen = if ($handle -ne [IntPtr]::Zero) {
      [System.Windows.Forms.Screen]::FromHandle($handle)
    } else {
      [System.Windows.Forms.Screen]::FromPoint([System.Windows.Forms.Cursor]::Position)
    }
    $work = $screen.WorkingArea
    $workLeft = $work.Left / $scaleX
    $workTop = $work.Top / $scaleY
    $workRight = ($work.Left + $work.Width) / $scaleX
    $workBottom = ($work.Top + $work.Height) / $scaleY

    $size = [double]$script:ballSize
    if ([double]::IsNaN($size) -or $size -le 0) { $size = 60 }
    $inset = ($window.Width - $size) / 2
    $ballLeft = $window.Left + $inset
    $ballTop = $window.Top + $inset
    $ballRight = $ballLeft + $size
    $ballBottom = $ballTop + $size
    $threshold = 26
    $peekX = $size / 2
    $peekY = $size / 2
    $targetLeft = $window.Left
    $targetTop = $window.Top

    $leftDistance = [Math]::Abs($ballLeft - $workLeft)
    $rightDistance = [Math]::Abs($workRight - $ballRight)
    $topDistance = [Math]::Abs($ballTop - $workTop)
    $bottomDistance = [Math]::Abs($workBottom - $ballBottom)

    if ($leftDistance -le $threshold -and $leftDistance -le $rightDistance) {
      $targetLeft = $workLeft - $peekX - $inset
    } elseif ($rightDistance -le $threshold) {
      $targetLeft = $workRight + $peekX - $size - $inset
    }
    if ($topDistance -le $threshold -and $topDistance -le $bottomDistance) {
      $targetTop = $workTop - $peekY - $inset
    } elseif ($bottomDistance -le $threshold) {
      $targetTop = $workBottom + $peekY - $size - $inset
    }

    if ([Math]::Abs($targetLeft - $window.Left) -gt 0.5 -or [Math]::Abs($targetTop - $window.Top) -gt 0.5) {
      $window.Left = $targetLeft
      $window.Top = $targetTop
      Write-BallLog ("ball snapped to {0},{1}" -f $targetLeft, $targetTop)
    }
  } catch {
    Write-BallLog "ball snap failed: $_"
  }
}

function ConvertTo-BallBrush {
  param([string]$Hex)
  return [System.Windows.Media.BrushConverter]::new().ConvertFromString($Hex)
}

function New-BallTipCard {
  param($Rows, [string]$Variant)
  $dark = ($Variant -eq 'dark')
  $bg = if ($dark) { '#232329' } else { '#FFFFFF' }
  $line = if ($dark) { '#3B3B47' } else { '#E6E9F0' }
  $fg = if ($dark) { '#F3F4F8' } else { '#15151B' }
  $muted = if ($dark) { '#9FA5B4' } else { '#8A8F9C' }
  $family = New-Object System.Windows.Media.FontFamily([string]"Microsoft YaHei UI")

  $card = New-Object System.Windows.Controls.Border
  $card.CornerRadius = New-Object System.Windows.CornerRadius(14)
  $card.Background = ConvertTo-BallBrush $bg
  $card.BorderBrush = ConvertTo-BallBrush $line
  $card.BorderThickness = New-Object System.Windows.Thickness(1)
  $card.Padding = New-Object System.Windows.Thickness(14, 10, 14, 10)
  $card.MinWidth = 118
  # No DropShadowEffect: inside a tooltip popup the effect needs external margin that
  # the popup itself does not provide, which is what made the card look empty.
  $card.Margin = New-Object System.Windows.Thickness(6, 6, 6, 6)

  $stack = New-Object System.Windows.Controls.StackPanel
  $first = $true
  foreach ($row in @($Rows)) {
    if (-not $row) { continue }
    if (-not $first) {
      $spacer = New-Object System.Windows.Controls.Border
      $spacer.Height = 8
      [void]$stack.Children.Add($spacer)
    }
    $first = $false
    $caption = [string]$row.caption
    if (-not [string]::IsNullOrWhiteSpace($caption)) {
      $cap = New-Object System.Windows.Controls.TextBlock
      $cap.Text = $caption
      $cap.FontFamily = $family
      $cap.FontSize = 10.5
      $cap.Foreground = ConvertTo-BallBrush $muted
      $cap.Margin = New-Object System.Windows.Thickness(0, 0, 0, 2)
      [void]$stack.Children.Add($cap)
    }
    $value = New-Object System.Windows.Controls.TextBlock
    $value.Text = [string]$row.value
    $value.FontFamily = $family
    $value.Foreground = ConvertTo-BallBrush $fg
    if ($row.strong) {
      $value.FontSize = 19
      $value.FontWeight = [System.Windows.FontWeights]::SemiBold
    } else {
      $value.FontSize = 12.5
    }
    [void]$stack.Children.Add($value)
  }

  $card.Child = $stack
  return $card
}

function Get-BallFocusRemainingText {
  # '' when idle/done/unavailable; otherwise MM:SS of the pomodoro that is running right now.
  if (-not $script:yoyoLivePath) { return '' }
  try {
    if (-not (Test-Path -LiteralPath $script:yoyoLivePath)) { return '' }
    $raw = [System.IO.File]::ReadAllText($script:yoyoLivePath, [System.Text.Encoding]::UTF8)
    if (-not $raw -or $raw.StartsWith('ERROR:')) { return '' }
    $payload = $raw | ConvertFrom-Json
    $phase = [string]$payload.state.phase
    if ($phase -ne 'running' -and $phase -ne 'paused') { return '' }
    $ms = [double]$payload.state.remainingMs
    if ($ms -lt 0) { $ms = 0 }
    $secs = [int][Math]::Floor($ms / 1000)
    return ('{0:00}:{1:00}' -f [int][Math]::Floor($secs / 60), ($secs % 60))
  } catch {
    return ''
  }
}

function Get-BallFocusRows {
  $focusText = Get-BallFocusRemainingText
  if (-not $focusText) { return @() }
  return @(@{ caption = '专注剩余'; value = $focusText })
}

function Update-BallTipCard {
  if (-not $script:ball) { return }
  $tip = $script:ball.ToolTip
  if ($tip -isnot [System.Windows.Controls.ToolTip]) { return }
  $variant = 'light'
  try { $variant = Get-ThemeVariant } catch { }
  $rows = @($script:tipRows)
  if (-not $rows -or $rows.Count -eq 0) {
    $rows = @(@{ caption = $null; value = $script:balanceToolTipLabel })
  }
  $focusRows = @(Get-BallFocusRows)
  if ($focusRows.Count -gt 0) { $rows = @($rows) + $focusRows }
  $tip.Content = New-BallTipCard -Rows $rows -Variant $variant
}

function Set-BallTipRows {
  param($Rows)
  $script:tipRows = @($Rows)
  Update-BallTipCard
}

function Set-BallTipText {
  param([string]$Text)
  Set-BallTipRows -Rows @(@{ caption = $null; value = $Text })
}

function Test-BallWalletNonZero {
  param($Wallet)
  if ($null -eq $Wallet) { return $false }
  $amount = [decimal]0
  $ok = [decimal]::TryParse(
    [string]$Wallet.balance,
    [System.Globalization.NumberStyles]::Float,
    [System.Globalization.CultureInfo]::InvariantCulture,
    [ref]$amount
  )
  if (-not $ok) { return $false }
  return [Math]::Abs($amount) -ge [decimal]0.005
}

function Get-BallBalanceRows {
  param($Result)
  if ($null -eq $Result) { return @(@{ caption = $null; value = '未登录 DeepSeek 账号' }) }
  switch ([string]$Result.status) {
    'ready' {
      $rows = @()
      $rechargeAll = @($Result.value | Where-Object { $_ })
      $recharge = @($rechargeAll | Where-Object { Test-BallWalletNonZero $_ })
      if ($recharge.Count -eq 0) { $recharge = $rechargeAll }
      $primary = if ($recharge.Count -eq 0) {
        '¥0.00'
      } else {
        (($recharge | ForEach-Object { Format-BallWallet $_ }) -join ' / ')
      }
      $rows += @{ caption = '余额'; value = $primary; strong = $true }
      $bonus = @($Result.bonusWallets | Where-Object { Test-BallWalletNonZero $_ })
      if ($bonus.Count -gt 0) {
        $rows += @{ caption = '赠送'; value = (($bonus | ForEach-Object { Format-BallWallet $_ }) -join ' / ') }
      }
      return $rows
    }
    'no-account' { return @(@{ caption = 'DeepSeek'; value = '未登录账号' }) }
    'unavailable' { return @(@{ caption = 'DeepSeek'; value = '当前版本不支持余额查询' }) }
    default { return @(@{ caption = 'DeepSeek'; value = '余额获取失败' }) }
  }
}

function Format-BallWallet {
  param($Wallet)
  $balance = [string]$Wallet.balance
  $amount = [decimal]0
  if ([decimal]::TryParse(
      $balance,
      [System.Globalization.NumberStyles]::Float,
      [System.Globalization.CultureInfo]::InvariantCulture,
      [ref]$amount
    )) {
    $balance = $amount.ToString('F2', [System.Globalization.CultureInfo]::InvariantCulture)
  }
  switch ([string]$Wallet.currency) {
    'CNY' { return '¥' + $balance }
    'USD' { return '$' + $balance }
    default { return ([string]$Wallet.currency + ' ' + $balance) }
  }
}

function Format-BallBalance {
  param($Result)
  if ($null -eq $Result) { return '未登录 DeepSeek 账号' }
  switch ([string]$Result.status) {
    'ready' {
      $lines = @()
      $recharge = @($Result.value | Where-Object { $_ })
      if ($recharge.Count -eq 0) {
        $lines += '余额 ¥0.00'
      } else {
        $lines += ('余额 ' + (($recharge | ForEach-Object { Format-BallWallet $_ }) -join ' / '))
      }
      $bonus = @($Result.bonusWallets | Where-Object { $_ })
      if ($bonus.Count -gt 0) {
        $lines += ('赠送 ' + (($bonus | ForEach-Object { Format-BallWallet $_ }) -join ' / '))
      }
      return ($lines -join "`n")
    }
    'no-account' { return '未登录 DeepSeek 账号' }
    'unavailable' { return '当前版本不支持余额查询' }
    default { return '余额获取失败' }
  }
}

function Stop-BallBalanceRequest {
  $script:balanceGeneration++
  if ($script:balanceTimeoutTimer) {
    try { $script:balanceTimeoutTimer.Stop() } catch { }
    $script:balanceTimeoutTimer = $null
  }
  if ($script:balancePollTimer) {
    try { $script:balancePollTimer.Stop() } catch { }
    $script:balancePollTimer = $null
  }
  if ($script:balanceTempPath) {
    try { Remove-Item -LiteralPath $script:balanceTempPath -Force -ErrorAction SilentlyContinue } catch { }
    $script:balanceTempPath = $null
  }
}

function Start-BallBalanceRequest {
  if ([string]::IsNullOrWhiteSpace($script:balanceUrl)) { return }
  Stop-BallBalanceRequest
  $script:balanceGeneration++
  $script:balanceActiveGeneration = $script:balanceGeneration
  Get-ChildItem -LiteralPath $script:root -Filter 'balance-*.json' -File -ErrorAction SilentlyContinue |
    Remove-Item -Force -ErrorAction SilentlyContinue
  $path = Join-Path $script:root ('balance-' + [Guid]::NewGuid().ToString('N') + '.json')
  $script:balanceTempPath = $path
  try {
    [DshBalanceFetcher]::FetchToFile($script:balanceUrl, $script:balanceToken, $path)
    $poll = New-Object System.Windows.Threading.DispatcherTimer
    $poll.Interval = [TimeSpan]::FromMilliseconds(120)
    $poll.Add_Tick({
      if ($script:balanceGeneration -ne $script:balanceActiveGeneration) { return }
      if (-not (Test-Path -LiteralPath $script:balanceTempPath)) { return }
      if ($script:balancePollTimer) { $script:balancePollTimer.Stop() }
      try {
        $raw = Get-Content -LiteralPath $script:balanceTempPath -Raw -Encoding UTF8
        Remove-Item -LiteralPath $script:balanceTempPath -Force -ErrorAction SilentlyContinue
        if ($raw -like 'ERROR:*') { throw 'balance request failed' }
        $result = $raw | ConvertFrom-Json
        Set-BallTipRows -Rows (Get-BallBalanceRows $result)
      } catch {
        Set-BallTipText '余额获取失败'
      } finally {
        if ($script:balanceTimeoutTimer) {
          try { $script:balanceTimeoutTimer.Stop() } catch { }
          $script:balanceTimeoutTimer = $null
        }
      }
    })
    $script:balancePollTimer = $poll
    $poll.Start()

    $script:balanceTimeoutTimer = New-Object System.Windows.Threading.DispatcherTimer
    $script:balanceTimeoutTimer.Interval = [TimeSpan]::FromSeconds(8)
    $script:balanceTimeoutTimer.Add_Tick({
      if ($script:balanceGeneration -ne $script:balanceActiveGeneration) { return }
      Stop-BallBalanceRequest
      Set-BallTipText '余额查询超时'
    })
    $script:balanceTimeoutTimer.Start()
  } catch {
    Set-BallTipText '余额获取失败'
  }
}

$createdNew = $false

$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\dsh-quick-chat-ball', [ref]$createdNew)
if (-not $createdNew) {
  Write-BallLog 'another ball is already running'
  exit 0
}
Initialize-WebView2

try {
  Set-Content -LiteralPath $script:pidPath -Value $PID -Encoding ASCII

  $xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="84" Height="84"
        WindowStyle="None"
        AllowsTransparency="True"
        Background="Transparent"
        Topmost="True"
        ShowInTaskbar="False"
        ShowActivated="False"
        ResizeMode="NoResize"
        WindowStartupLocation="Manual"
        UseLayoutRounding="True"
        SnapsToDevicePixels="True">
  <Grid x:Name="Root" Background="Transparent">
    <Grid x:Name="Ball" Width="60" Height="60"
          HorizontalAlignment="Center" VerticalAlignment="Center"
          Background="Transparent"
          Cursor="Hand" ToolTip="Desktop Floating Ball">
      <Grid.RenderTransform>
        <ScaleTransform x:Name="BallScale" ScaleX="1" ScaleY="1" />
      </Grid.RenderTransform>
      <Grid.RenderTransformOrigin>0.5,0.5</Grid.RenderTransformOrigin>
      <Ellipse x:Name="BallGradient" Width="60" Height="60" Stroke="#33FFFFFF" StrokeThickness="1">
        <Ellipse.Fill>
          <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
            <GradientStop Color="#86A8FF" Offset="0" />
            <GradientStop Color="#4D6BFE" Offset="0.52" />
            <GradientStop Color="#2D3FBE" Offset="1" />
          </LinearGradientBrush>
        </Ellipse.Fill>
      </Ellipse>
      <Rectangle x:Name="BallSolid" Width="60" Height="60" Visibility="Collapsed" IsHitTestVisible="False" />
      <Ellipse x:Name="BallInnerRing" Width="55" Height="55" Stroke="#22FFFFFF" StrokeThickness="1" />
      <Viewbox x:Name="BallGlyph" Width="52" Height="52" HorizontalAlignment="Center" VerticalAlignment="Center">
        <Canvas Width="64" Height="64">
          <Path Data="M32,26.6 C27,25.4 21,23.6 16.4,20.8 C13,18.6 11.4,16.6 11.6,15 C16,14.2 22,15.4 27,17.8 C29.4,19 31.2,21 32.2,23.4 C33.2,21 35,19 37.4,17.8 C42.4,15.4 48.4,14.2 52.8,15 C53,16.6 51.4,18.6 48,20.8 C43.4,23.6 37,25.4 32,26.6 Z M30.6,24.6 C32.2,33 36.6,41.4 43.4,50 L49.4,45.6 C42,37 36,28.4 33.4,23 Z"
                Fill="#FFFFFFFF" Stroke="#FFFFFFFF" StrokeThickness="1.4" StrokeLineJoin="Round" />
          <Ellipse Canvas.Left="49.6" Canvas.Top="32.2" Width="4.2" Height="4.2" Fill="#FFFFFFFF" Opacity="0.9" />
        </Canvas>
      </Viewbox>
      <Grid x:Name="BallMedia" Width="60" Height="60" Visibility="Collapsed" IsHitTestVisible="False">
        <Grid.Clip>
          <EllipseGeometry Center="30,30" RadiusX="29" RadiusY="29" />
        </Grid.Clip>
        <Image x:Name="BallImage" Stretch="UniformToFill" Visibility="Collapsed" />
        <MediaElement x:Name="BallVideo" Stretch="UniformToFill" Visibility="Collapsed"
                      LoadedBehavior="Manual" UnloadedBehavior="Manual" IsMuted="True" Volume="0" />
      </Grid>
      <Ellipse x:Name="BallBorder" Width="60" Height="60" Stroke="#33FFFFFF" StrokeThickness="1" IsHitTestVisible="False" />
    </Grid>
    <Ellipse x:Name="YoyoRing" Width="66" Height="66" Visibility="Collapsed"
             HorizontalAlignment="Center" VerticalAlignment="Center"
             Stroke="#FFD81E36" StrokeThickness="3" Fill="Transparent"
             IsHitTestVisible="False" RenderTransformOrigin="0.5,0.5">
      <Ellipse.RenderTransform>
        <RotateTransform Angle="-90" />
      </Ellipse.RenderTransform>
    </Ellipse>
  </Grid>
</Window>
"@

  $reader = New-Object System.Xml.XmlNodeReader ([xml]$xaml)
  $window = [System.Windows.Markup.XamlReader]::Load($reader)
  $script:window = $window
  $ball = $window.FindName('Ball')
  $script:ball = $ball
  $ballScale = $window.FindName('BallScale')
  $script:ballMedia = $window.FindName('BallMedia')
  $script:ballImage = $window.FindName('BallImage')
  $script:ballVideo = $window.FindName('BallVideo')
  $script:ballGlyph = $window.FindName('BallGlyph')
  $script:ballGradient = $window.FindName('BallGradient')
  $script:ballSolid = $window.FindName('BallSolid')
  $script:ballInnerRing = $window.FindName('BallInnerRing')
  $script:ballBorder = $window.FindName('BallBorder')
  $script:yoyoRing = $window.FindName('YoyoRing')
  if ($script:ballGradient) { $script:defaultBallFill = $script:ballGradient.Fill }
  $script:yoyoStateUrl = ''
  try {
    $ballUri = [uri]([string]$script:state.url)
    $token = ''
    foreach ($pair in ([string]$ballUri.Query).TrimStart('?').Split('&')) {
      $kv = $pair.Split('=', 2)
      if ($kv.Length -eq 2 -and $kv[0] -eq 'token') { $token = $kv[1] }
    }
    if ($token) {
      $script:yoyoStateUrl = ($ballUri.GetLeftPart([UriPartial]::Authority) + '/dsh-yoyo/state?token=' + $token)
    }
  } catch { }
  if ($script:state.labels -and $script:state.labels.tooltip) {
    $ball.ToolTip = [string]$script:state.labels.tooltip
  }

  $script:balanceToolTipLabel = if ($script:state.labels.tooltip) {
    [string]$script:state.labels.tooltip
  } else {
    '点击打开对话'
  }
  $script:tipRows = @(@{ caption = $null; value = $script:balanceToolTipLabel })
  $balanceToolTip = New-Object System.Windows.Controls.ToolTip
  $balanceToolTip.Background = [System.Windows.Media.Brushes]::Transparent
  $balanceToolTip.BorderThickness = New-Object System.Windows.Thickness(0)
  $balanceToolTip.Padding = New-Object System.Windows.Thickness(0)
  $balanceToolTip.HasDropShadow = $false
  # Keep the stock template: a bare ContentPresenter opened as a 0x0 popup here.
  # Anchor on the cursor so a ball docked half outside the screen still shows the card.
  [System.Windows.Controls.ToolTipService]::SetPlacement($ball, [System.Windows.Controls.Primitives.PlacementMode]::Mouse)
  [System.Windows.Controls.ToolTipService]::SetHorizontalOffset($ball, 8)
  [System.Windows.Controls.ToolTipService]::SetVerticalOffset($ball, 8)
  $ball.ToolTip = $balanceToolTip
  try { $balanceToolTip.Add_Opened({ try { Update-BallTipCard } catch { } }) } catch { }
  Update-BallTipCard
  [System.Windows.Controls.ToolTipService]::SetInitialShowDelay($ball, 450)
  [System.Windows.Controls.ToolTipService]::SetBetweenShowDelay($ball, 150)
  [System.Windows.Controls.ToolTipService]::SetShowDuration($ball, 60000)
  $balanceUrlState = if ($script:balanceUrl) { 'yes' } else { 'no' }
  Write-BallLog ("balance tooltip ready url={0}" -f $balanceUrlState)

  $script:ballVideo.Add_MediaOpened({
    try { $script:ballVideo.Play() } catch { }
  })
  $script:ballVideo.Add_MediaEnded({
    try {
      $script:ballVideo.Position = [TimeSpan]::Zero
      $script:ballVideo.Play()
    } catch { }
  })
  $script:ballVideo.Add_MediaFailed({
    Write-BallLog "ball video failed: $_"
    Set-BallBuiltin
  })

  $window.Title = 'Desktop Floating Ball'
  $window.Add_SourceInitialized({
    try {
      $helper = New-Object System.Windows.Interop.WindowInteropHelper($window)
      $handle = $helper.Handle
      $style = [DqcBallNative]::GetWindowLong($handle, [DqcBallNative]::GWL_EXSTYLE)
      [void][DqcBallNative]::SetWindowLong($handle, [DqcBallNative]::GWL_EXSTYLE, ($style -bor [DqcBallNative]::WS_EX_TOOLWINDOW))
    } catch {
      Write-BallLog "toolwindow style failed: $_"
    }
  })
  $window.Add_ContentRendered({
    try {
      $dpi = [System.Windows.Media.VisualTreeHelper]::GetDpi($window)
      $script:dpiX = [Math]::Max(0.5, $dpi.DpiScaleX)
      $script:dpiY = [Math]::Max(0.5, $dpi.DpiScaleY)
    } catch {
      $script:dpiX = 1.0
      $script:dpiY = 1.0
    }
  })
  try {
    $appMain = [System.Windows.Application]::Current
    if ($appMain) { $appMain.ShutdownMode = [System.Windows.ShutdownMode]::OnExplicitShutdown }
  } catch { Write-BallLog ('shutdown mode failed: ' + $_) }
  try {
    [AppDomain]::CurrentDomain.add_UnhandledException({
      param($s2, $e2)
      try { Write-BallLog ('UNHANDLED: ' + $e2.ExceptionObject) } catch { }
    })
  } catch { }
  $window.Add_Closed({
    try { Stop-BallBalanceRequest } catch { }
    try { if ($script:appearanceTimer) { $script:appearanceTimer.Stop() } } catch { }
    try { if ($script:startupPrewarmTimer) { $script:startupPrewarmTimer.Stop() } } catch { }
    $script:startupPrewarmTimer = $null
    try { Stop-BallMedia } catch { }
    try { Close-ChatWindow } catch { }
    try { Remove-Item -LiteralPath $script:pidPath -Force -ErrorAction SilentlyContinue } catch { }
    try { [void]$mutex.ReleaseMutex() } catch { }
    try { [System.Windows.Threading.Dispatcher]::CurrentDispatcher.InvokeShutdown() } catch { }
  })

  $ball.Add_MouseEnter({
    $ballScale.ScaleX = 1.06
    $ballScale.ScaleY = 1.06
    if (-not [string]::IsNullOrWhiteSpace($script:balanceUrl)) {
      Set-BallTipText '正在查询余额…'
      Start-BallBalanceRequest
    }
    Prewarm-ChatWindow
  })
  $ball.Add_MouseLeave({
    $ballScale.ScaleX = 1.0
    $ballScale.ScaleY = 1.0
    Stop-BallBalanceRequest
  })
  $ball.Add_MouseLeftButtonDown({
    $script:dragging = $true
    $script:moved = $false
    $script:startCursor = [System.Windows.Forms.Cursor]::Position
    $script:startLeft = [double]$window.Left
    $script:startTop = [double]$window.Top
    [void]$ball.CaptureMouse()
  })
  $ball.Add_MouseMove({
    if (-not $script:dragging) { return }
    $current = [System.Windows.Forms.Cursor]::Position
    $dx = ($current.X - $script:startCursor.X) / $script:dpiX
    $dy = ($current.Y - $script:startCursor.Y) / $script:dpiY
    if ([Math]::Abs($dx) + [Math]::Abs($dy) -gt 4) { $script:moved = $true }
    if ($script:moved) {
      $bounds = Get-BallBounds ($script:startLeft + $dx) ($script:startTop + $dy)
      $window.Left = $bounds.x
      $window.Top = $bounds.y
    }
  })
  $ball.Add_MouseRightButtonUp({
    try {
      Show-BallMenu
    } catch {
      Write-BallLog ("ball right click failed: {0}" -f $_.Exception.Message)
    }
  })

  $ball.Add_MouseLeftButtonUp({
    if (-not $script:dragging) { return }
    $script:dragging = $false
    [void]$ball.ReleaseMouseCapture()
    if ($script:moved) {
      Snap-BallToEdge
      Save-Position
    } else {
      # Toggle: a click opens the chat, a click while it is open hides it again.
      # The hidden window keeps its warm WebView, so reopening stays instant.
      $chatForm = $script:chatForm
      if ($chatForm -and -not $chatForm.IsDisposed -and $chatForm.Visible) {
        Write-BallLog 'ball click hide'
        Hide-ChatWindow
        return
      }
      $script:lastBallClickAt = [DateTime]::UtcNow
      Open-Chat
    }
  })

  $work = [System.Windows.SystemParameters]::WorkArea
  $initialX = $work.Right - 104
  $initialY = $work.Bottom - 124
  try {
    if (Test-Path -LiteralPath $script:positionPath) {
      $saved = Get-Content -LiteralPath $script:positionPath -Raw -Encoding UTF8 | ConvertFrom-Json
      $candidateX = [double]$saved.x
      $candidateY = [double]$saved.y
      # Remap onto the current monitor layout when the saved fraction exists.
      $hasFraction = ($null -ne $saved.fx) -and ($null -ne $saved.fy)
      if ($hasFraction) {
        $dpi = Get-BallDpi
        $scaleX = $dpi.x
        $scaleY = $dpi.y
        $screen = $null
        try {
          $centerX = [int](($candidateX + ($window.Width / 2)) * $scaleX)
          $centerY = [int](($candidateY + ($window.Height / 2)) * $scaleY)
          $screen = [System.Windows.Forms.Screen]::FromPoint((New-Object System.Drawing.Point($centerX, $centerY)))
        } catch {
          Write-BallLog "position screen lookup failed: $_"
        }
        if (-not $screen) { $screen = [System.Windows.Forms.Screen]::PrimaryScreen }
        if ($screen) {
          $area = $screen.WorkingArea
          $areaLeft = $area.Left / $scaleX
          $areaTop = $area.Top / $scaleY
          $areaWidth = $area.Width / $scaleX
          $areaHeight = $area.Height / $scaleY
          $candidateX = $areaLeft + ([double]$saved.fx * $areaWidth)
          $candidateY = $areaTop + ([double]$saved.fy * $areaHeight)
          Write-BallLog ("position remapped from fraction {0},{1} on {2} -> {3},{4}" -f $saved.fx, $saved.fy, $screen.DeviceName, [int]$candidateX, [int]$candidateY)
        }
      }
      $bounds = Get-BallBounds $candidateX $candidateY
      $initialX = $bounds.x
      $initialY = $bounds.y
    }
  } catch {
    Write-BallLog "position read failed: $_"
  }
  $window.Left = $initialX
  $window.Top = $initialY
  Write-BallLog ("work area {0},{1} {2}x{3}; initial {4},{5}" -f [int]$work.Left, [int]$work.Top, [int]$work.Width, [int]$work.Height, [int]$initialX, [int]$initialY)

  $timer = New-Object System.Windows.Threading.DispatcherTimer
  $timer.Interval = [TimeSpan]::FromMilliseconds(1500)
  $timer.Add_Tick({
    if (-not (Get-Process -Id $script:dshPid -ErrorAction SilentlyContinue)) {
      Write-BallLog 'Harness host exited; closing ball'
      Close-ChatWindow
      $window.Close()
      [System.Windows.Threading.Dispatcher]::CurrentDispatcher.InvokeShutdown()
      return
    }
    if (-not (Test-Path -LiteralPath $script:statePath)) {
      Write-BallLog 'state file removed; closing ball'
      Close-ChatWindow
      $window.Close()
      [System.Windows.Threading.Dispatcher]::CurrentDispatcher.InvokeShutdown()
      return
    }
    # Keep the ball recoverable: it never shows in the taskbar, so a hidden or minimized
    # ball window would be impossible to click again.
    try {
      if ($window.WindowState -eq [System.Windows.WindowState]::Minimized) {
        $window.WindowState = [System.Windows.WindowState]::Normal
      }
      if (-not $window.IsVisible) {
        $window.Show()
        Write-BallLog 'ball window was hidden; restored'
      }
    } catch {
      Write-BallLog "ball visibility watchdog failed: $_"
    }
  })
  $timer.Start()

  $window.Show()
  try { Apply-BallAppearance (Read-Appearance) } catch { Write-BallLog "initial ball appearance failed: $_" }
  try {
    $script:appearanceStamp = if (Test-Path -LiteralPath $script:appearancePath) {
      (Get-Item -LiteralPath $script:appearancePath).LastWriteTimeUtc.Ticks.ToString()
    } else { '' }
  } catch { $script:appearanceStamp = '' }
  function Update-YoyoRing {
    # Keep the hover card honest even when the ring hides itself (idle/done). Rebuild only
    # when the MM:SS label actually changes, and only while the card is open.
    try {
      $focusText = Get-BallFocusRemainingText
      if ($focusText -ne $script:focusTipText) {
        $script:focusTipText = $focusText
        $tip = if ($script:ball) { $script:ball.ToolTip } else { $null }
        if ($tip -and $tip.IsOpen) { Update-BallTipCard }
      }
    } catch {
      # the tooltip must never break the ring
    }
    $ring = $script:yoyoRing
    if (-not $ring) { return }
    $payload = $null
    try {
      if (Test-Path -LiteralPath $script:yoyoLivePath) {
        $raw = [System.IO.File]::ReadAllText($script:yoyoLivePath, [System.Text.Encoding]::UTF8)
        if ($raw -and -not $raw.StartsWith('ERROR:')) { $payload = $raw | ConvertFrom-Json }
      }
    } catch { $payload = $null }
    $phase = if ($payload) { [string]$payload.state.phase } else { '' }
    if ($phase -ne 'running' -and $phase -ne 'paused') {
      if ($ring.Visibility -ne 'Collapsed') { $ring.Visibility = 'Collapsed' }
      return
    }
    $total = if ($payload.state.totalMs) { [double]$payload.state.totalMs } else { 1500000.0 }
    $remaining = [double]$payload.state.remainingMs
    if ($total -le 0) { $total = 1500000.0 }
    $frac = 1.0 - ($remaining / $total)
    if ($frac -lt 0) { $frac = 0.0 }
    if ($frac -gt 1) { $frac = 1.0 }
    $size = [double]$script:ballSize + 6
    $thick = 3.0
    $path = $size - $thick
    $circumference = [Math]::PI * $path
    $unit = $circumference / $thick
    $ring.Width = $size
    $ring.Height = $size
    $dash = New-Object System.Windows.Media.DoubleCollection
    $dash.Add([Math]::Max(0.0001, $frac * $unit))
    $dash.Add([Math]::Max(0.0001, $unit - ($frac * $unit)))
    $ring.StrokeDashArray = $dash
    $ring.StrokeDashOffset = 0
    $ring.Opacity = if ($phase -eq 'paused') { 0.35 } else { 1.0 }
    if ($ring.Visibility -ne 'Visible') { $ring.Visibility = 'Visible' }
  }

  $script:yoyoLivePath = Join-Path $script:root 'yoyo-live.json'
  $script:yoyoFails = 0
  $script:yoyoTicks = 0
  function Update-YoyoFetch {
    if (-not $script:yoyoStateUrl) { return }
    $script:yoyoTicks = $script:yoyoTicks + 1
    if ($script:yoyoFails -ge 3 -and ($script:yoyoTicks % 5) -ne 0) { return }
    try {
      [DshYoyoFetcher]::FetchOverwrite($script:yoyoStateUrl, $script:yoyoLivePath)
    } catch { }
    try {
      if (Test-Path -LiteralPath $script:yoyoLivePath) {
        $raw = [System.IO.File]::ReadAllText($script:yoyoLivePath, [System.Text.Encoding]::UTF8)
        if ($raw.StartsWith('ERROR:')) { $script:yoyoFails = $script:yoyoFails + 1 } else { $script:yoyoFails = 0 }
      }
    } catch { }
  }

  $script:appearanceTimer = New-Object System.Windows.Threading.DispatcherTimer
  $script:appearanceTimer.Interval = [TimeSpan]::FromSeconds(1)
  $script:appearanceTimer.Add_Tick({
    try {
      if ($script:noticeWindow -and -not $script:noticeWindow.IsDisposed -and $script:noticeWindow.IsVisible -and $script:noticeShownAt) {
        try {
          if (((Get-Date) - $script:noticeShownAt).TotalSeconds -ge 120) {
            $script:noticeWindow.Hide()
            $script:noticeShownAt = $null
            Write-BallLog 'notice auto-hidden (120s)'
          }
        } catch { }
      }
      if (Test-Path -LiteralPath (Join-Path $script:root 'notice-close.json')) {
        Remove-Item -LiteralPath (Join-Path $script:root 'notice-close.json') -Force -ErrorAction SilentlyContinue
        if ($script:noticeWindow -and -not $script:noticeWindow.IsDisposed) { $script:noticeWindow.Hide() }
        $script:noticeShownAt = $null
        Write-BallLog 'notice closed (answered)'
      }

      if (Test-Path -LiteralPath (Join-Path $script:root 'notify.json')) {
        try {
          $noticeRaw = Get-Content -LiteralPath (Join-Path $script:root 'notify.json') -Raw -Encoding UTF8 -ErrorAction Stop
          Remove-Item -LiteralPath (Join-Path $script:root 'notify.json') -Force -ErrorAction SilentlyContinue
          $notice = $noticeRaw | ConvertFrom-Json
          if ($notice) { Show-BallNotice ([string]$notice.title) ([string]$notice.detail) ([string]$notice.sessionId) ([string]$notice.action) }
        } catch {
          Write-BallLog ('notify.json handle failed: ' + $_)
        }
      }
      if (Test-Path -LiteralPath $script:openRequestPath) {
        Remove-Item -LiteralPath $script:openRequestPath -Force -ErrorAction SilentlyContinue
        Write-BallLog 'open request from host'
        Open-Chat
      }
      if (Test-Path -LiteralPath $script:ctlRequestPath) {
        try {
          $ctlRaw = Get-Content -LiteralPath $script:ctlRequestPath -Raw -ErrorAction Stop
          Remove-Item -LiteralPath $script:ctlRequestPath -Force -ErrorAction SilentlyContinue
          if ($script:pendingSession -and $script:pendingSessionTicks -gt 0) {
            try {
              if ($script:chatWebView -and $script:chatWebView.CoreWebView2) {
                $pendingProbe = "(function(){var t='" + $script:pendingSession + "';if(!window.__dshOpenSession){return 'NO_HOOK'}window.__dshOpenSession(t);return 'started'})()"
                [void]$script:chatWebView.CoreWebView2.ExecuteScriptAsync($pendingProbe)
              }
            } catch {
              Write-BallLog "pending session re-assert failed: $_"
            }
            $script:pendingSessionTicks = $script:pendingSessionTicks - 1
            if ($script:pendingSessionTicks -le 0) { $script:pendingSession = '' }
          }
          $ctl = $ctlRaw | ConvertFrom-Json
          $ctlAction = [string]$ctl.action
          Write-BallLog ("ctl request: {0}" -f $ctlAction)
          switch ($ctlAction) {
            'open-switch' {
              # 只开面板并切会话，不动主窗口
              Open-Chat
              $ctlSession = [string]$ctl.session
              if ($ctlSession.Length -gt 0) {
                $safeSession = ($ctlSession -replace '[^A-Za-z0-9_-]', '')
                if ($safeSession.Length -gt 0) {
                  $probe = "(function(){var t='" + $safeSession + "';if(!window.__dshOpenSession){return 'NO_HOOK'}window.__dshOpenSession(t);return 'started'})()"
                  try {
                    [void]$script:chatWebView.CoreWebView2.ExecuteScriptAsync($probe)
                  } catch {
                    Write-BallLog "open-switch session switch failed: $_"
                  }
                  $script:pendingSession = $safeSession
                  $script:pendingSessionTicks = 40
                  Write-BallLog ("open-switch handed to panel: {0}" -f $safeSession)
                }
              }
            }
            'to-ball' {
              Open-Chat
              Minimize-MainWindow
              $ctlSession = [string]$ctl.session
              if ($ctlSession.Length -gt 0) {
                $safeSession = ($ctlSession -replace '[^A-Za-z0-9_-]', '')
                if ($safeSession.Length -gt 0) {
                  $probe = "(function(){var t='" + $safeSession + "';if(!window.__dshOpenSession){return 'NO_HOOK'}window.__dshOpenSession(t);return 'started'})()"
                  try {
                    [void]$script:chatWebView.CoreWebView2.ExecuteScriptAsync($probe)
                  } catch {
                    Write-BallLog "ctl session switch failed: $_"
                  }
                  $script:pendingSession = $safeSession
                  $script:pendingSessionTicks = 40
                  Write-BallLog ("ctl session handed to panel: {0}" -f $safeSession)
                }
              }
              Activate-ChatWindow
            }
            'to-main' {
              Hide-ChatWindow
              Focus-MainWindow
            }
            'open' { Open-Chat }
            'close' { Hide-ChatWindow }
          }
        } catch {
          Write-BallLog "ctl request failed: $_"
        }
      }
      try {
        if (Test-Path -LiteralPath $script:approvalAnswerPath) {
          $answerRaw = [System.IO.File]::ReadAllText($script:approvalAnswerPath, [System.Text.Encoding]::UTF8)
          Remove-Item -LiteralPath $script:approvalAnswerPath -Force -ErrorAction SilentlyContinue
          if ($answerRaw) {
            $answer = $answerRaw | ConvertFrom-Json
            if ($answer -and ([string]$answer.id -eq $script:approvalId)) {
              $script:approvalDone[$script:approvalId] = $true
              try { Remove-Item -LiteralPath $script:approvalPath -Force -ErrorAction SilentlyContinue } catch { }
              if ((Get-Date) -ge $script:approvalNoticeUntil) { Close-BallApproval }
            }
          }
        }
        if (Test-Path -LiteralPath $script:approvalPath) {
          $reqRaw = [System.IO.File]::ReadAllText($script:approvalPath, [System.Text.Encoding]::UTF8)
          if ($reqRaw) {
            $req = ($reqRaw -replace '^\uFEFF', '') | ConvertFrom-Json
            $script:approvalMissingTicks = 0
            if ($req -and $req.id) { Show-BallApproval ([string]$req.id) ([string]$req.title) ([string]$req.detail) ([string]$req.tool) ([string]$req.cwd) }
            if ($script:approvalId -and -not $script:approvalDone[$script:approvalId] -and $script:approvalShownAt -and ((Get-Date) - $script:approvalShownAt).TotalSeconds -ge 20) {
              $script:approvalDone[$script:approvalId] = $true
              Show-BallApprovalDone '这张审批 20 秒没人处理，已收起；可到主窗口继续'
            }
          }
        } elseif ($script:approvalId -and ((Get-Date) -ge $script:approvalNoticeUntil)) {
          $script:approvalMissingTicks = [int]$script:approvalMissingTicks + 1
          if ($script:approvalMissingTicks -ge 3) {

            Write-BallLog ('approval file missing for ' + $script:approvalMissingTicks + ' ticks, closing')

            $script:approvalMissingTicks = 0

            if (-not $script:approvalDone[$script:approvalId]) {

              $script:approvalDone[$script:approvalId] = $true

              Show-BallApprovalDone '主窗口已处理这张审批，本卡自动收起'

            }

          }
        } else {
          $script:approvalMissingTicks = 0
        }
      } catch {
        Write-BallLog "approval poll failed: $_"
      }
      try {
        if ($script:questionId) {
          if (Test-Path -LiteralPath $script:questionAnswerPath) {
            $qAnswerRaw = [System.IO.File]::ReadAllText($script:questionAnswerPath, [System.Text.Encoding]::UTF8)
            if ($qAnswerRaw) { Close-BallQuestion }
          }
        }
        $qStamp = if (Test-Path -LiteralPath $script:questionPath) { (Get-Item -LiteralPath $script:questionPath).LastWriteTimeUtc.Ticks.ToString() } else { '' }
        if (-not (Test-Path -LiteralPath $script:questionPath)) {
          if ($script:questionId) { Close-BallQuestion }
          $script:questionStamp = ''
        } elseif ($qStamp -ne $script:questionStamp) {
          $script:questionStamp = $qStamp
          $qRaw = [System.IO.File]::ReadAllText($script:questionPath, [System.Text.Encoding]::UTF8)
          if ($qRaw) {
            $q = ($qRaw -replace '^\uFEFF', '') | ConvertFrom-Json
            if ($q -and $q.id) {
              Write-BallLog 'question poll: wpf card disabled (panel dock renders it)'
            }
          }
        }
      } catch {
        Write-BallLog "question poll failed: $_"
      }

      $stamp = if (Test-Path -LiteralPath $script:appearancePath) {
        (Get-Item -LiteralPath $script:appearancePath).LastWriteTimeUtc.Ticks.ToString()
      } else { '' }
      if ($stamp -ne $script:appearanceStamp) {
        $script:appearanceStamp = $stamp
        Apply-BallAppearance (Read-Appearance)
      }
      Update-YoyoFetch
      Update-YoyoRing
      $variant = Get-ThemeVariant
      if ($variant -ne $script:themeVariant) {
        $script:themeVariant = $variant
        Write-BallLog ("system theme changed: {0}" -f $variant)
        $appearanceNow = Read-Appearance
        $kindNow = if ($appearanceNow) { [string]$appearanceNow.ballKind } else { 'builtin' }
        if ([string]::IsNullOrWhiteSpace($kindNow) -or $kindNow -eq 'builtin') {
          Apply-BallAppearance $appearanceNow
        }
      }
    } catch { }
  })
  $script:appearanceTimer.Start()
  Write-BallLog "ball shown for host pid $script:dshPid"

  # Start a hidden off-screen chat WebView after the ball settles. The first
  # click then promotes an already-painted window instead of showing a blank
  # white WebView2 surface while DSH boots.
  try {
    $script:startupPrewarmTimer = New-Object System.Windows.Threading.DispatcherTimer
    $script:startupPrewarmTimer.Interval = [TimeSpan]::FromMilliseconds(200)
    $script:startupPrewarmTimer.Add_Tick({
      try { $script:startupPrewarmTimer.Stop() } catch { }
      $script:startupPrewarmTimer = $null
      Prewarm-ChatWindow
    })
    $script:startupPrewarmTimer.Start()
  } catch {
    Write-BallLog "startup chat prewarm scheduling failed: $_"
  }

  if ($TestOpen) {
    $script:testOpened = $false
    $testTimer = New-Object System.Windows.Threading.DispatcherTimer
    $testTimer.Interval = [TimeSpan]::FromMilliseconds(900)
    $testTimer.Add_Tick({
      $testTimer.Stop()
      if ($script:testOpened) { return }
      $script:testOpened = $true
      Open-Chat
    })
    $testTimer.Start()
  }

  [System.Windows.Threading.Dispatcher]::Run()
} catch {
  Write-BallLog "FATAL: $_"
  try {
    Close-ChatWindow
  } catch {
  }
  try {
    Remove-Item -LiteralPath $script:pidPath -Force -ErrorAction SilentlyContinue
  } catch {
  }
  try {
    [void]$mutex.ReleaseMutex()
  } catch {
  }
  exit 1
}
