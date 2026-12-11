param([string]$Root = (Join-Path $env:LOCALAPPDATA 'dsh-quick-chat'))
$log = Join-Path $Root 'notify.log'
function NLog([string]$m) { try { Add-Content -LiteralPath $log -Value ((Get-Date).ToString('HH:mm:ss.fff') + ' ' + $m) -Encoding UTF8 } catch { } }
NLog 'start root=' + $Root
if (-not $Root) { $Root = Join-Path $env:LOCALAPPDATA 'dsh-quick-chat'; NLog 'fallback root' }
$requestPath = Join-Path $Root 'notify-request.json'
if (-not (Test-Path -LiteralPath $requestPath)) {
  $fallback = Join-Path $env:LOCALAPPDATA 'dsh-quick-chat'
  $alt = Join-Path $fallback 'notify-request.json'
  if (Test-Path -LiteralPath $alt) { $Root = $fallback; $requestPath = $alt; NLog 'fallback path' }
}
if (-not (Test-Path -LiteralPath $requestPath)) { NLog 'no request'; exit 0 }
try {
  $raw = [System.IO.File]::ReadAllText($requestPath, [System.Text.Encoding]::UTF8)
  $req = $raw | ConvertFrom-Json
  if (-not $req) { NLog 'empty request'; exit 0 }
  $payload = ConvertTo-Json @{
    title     = [string]$req.title
    detail    = [string]$req.detail
    sessionId = [string]$req.sessionId
  action    = [string]$req.action
  } -Compress
  [System.IO.File]::WriteAllText((Join-Path $Root 'notify.json'), $payload, (New-Object System.Text.UTF8Encoding($false)))
  Remove-Item -LiteralPath $requestPath -Force -ErrorAction SilentlyContinue
  NLog ('wrote notify.json ' + $payload)
} catch { NLog ('failed: ' + $_.Exception.Message) }
