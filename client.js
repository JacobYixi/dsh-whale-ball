if (!window.__DQC_DEFINED__) { window.__DQC_DEFINED__ = 1;
window.__ModuleLoader__.load({
  id: 'dsh-whale-ball',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports

    // 外观路由统一带 token（宿主启动时生成，见 %LOCALAPPDATA%\dsh-quick-chat\token.txt）
    const __dqFetchBase = window.fetch.bind(window)
    let __dqToken = ''
    window.fetch = function (input, init) {
      try {
        const u = typeof input === 'string' ? input : (input && input.url) || ''
        if (u.indexOf('/dsh-quick-chat-appearance') >= 0) {
          const h = new Headers((init && init.headers) || undefined)
          if (__dqToken) h.set('x-dq-token', __dqToken)
          init = Object.assign({}, init, { headers: h })
        }
      } catch (e) {}
      return __dqFetchBase(input, init)
    }
    __dqFetchBase('/dsh-quick-chat-appearance/token', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (d) { if (d && d.token) __dqToken = d.token })
      .catch(function () {})
    const React = require('react')
    const ReactDOM = require('react-dom')
    // web 版把 createRoot 放在 react-dom/client，老实现只在 react-dom 上；这里统一兜底
    const __dqReactDOM = (() => {
      if (ReactDOM && typeof ReactDOM.createRoot === 'function') return ReactDOM
      try { const c = require('react-dom/client'); if (c && typeof c.createRoot === 'function') return c } catch { }
      try { const c = require('react-dom'); if (c && typeof c.createRoot === 'function') return c } catch { }
      return ReactDOM
    })()
    const h = React.createElement
    const { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } = React

    const PLUGIN_ID = 'dsh-whale-ball'
    const VERSION = '1.1.3'
    // Keep the original storage key so upgrading users retain history and preferences.
    const STORAGE_KEY = 'dsh-quick-chat.prefs.v1'
const PREFS_ROUTE = '/dsh-quick-chat-prefs'
    const PANEL_MIN_WIDTH = 340
    const PANEL_MIN_HEIGHT = 420
    const PANEL_DEFAULT_WIDTH = 432
    const PANEL_DEFAULT_HEIGHT = 628

    // ---------------------------------------------------------------------
    // Copy
    // ---------------------------------------------------------------------

    const ZH = {
      appName: '桌面悬浮球',
      appSubtitle: '随时问，随手继续',
      newChat: '新对话',
  workspace: '工作区',
  followMain: '跟随',
  workspaceDefault: '未分组',
      history: '历史对话',
      permission: '权限',
      readOnly: '仅可查看',
      workspaceWrite: '工作区内修改',
      fullAccess: '完全权限',
      autoReview: '自动审查',
      model: '模型',
      onlyOneModel: '当前 DSH 模型目录只有 1 个可用模型',
      reasoning: '推理等级',
      teamMode: '启用智能体团队协作',
      thinkingOff: '关闭思考模式',
      attach: '添加图片或附件',
      uploadingAttachment: '上传中',
      removeAttachment: '移除附件',
      pin: '置顶到桌面',
      unpin: '返回应用内',
      pinWindow: '窗口置顶',
      unpinWindow: '取消窗口置顶',
      minimizeWindow: '最小化窗口',
      more: '更多',
      minimize: '收起',
      close: '关闭',
      send: '发送',
      stop: '停止生成',
      placeholder: '给 DeepSeek 发消息…',
      placeholderNamed: '给 {name} 发消息…',
      hint: 'Enter 发送 · Shift + Enter 换行',
      emptyTitle: '你好，我是 DeepSeek',
      emptyBody: '不用离开当前界面，随时问点什么。',
      suggestions: ['帮我梳理一下当前项目', '解释一段代码', '写一封简短的邮件'],
      thinking: '正在思考…',
      sending: '正在发送…',
      queued: '排队中',
      sendingLabel: '发送中',
      usingTool: '正在使用 {name}',
      openFull: '在完整界面打开',
      hideBubble: '隐藏悬浮球',
      showBubble: '显示悬浮球',
      hideBubbleHint: '之后可从桌面悬浮球重新打开',
      sessionGone: '这个会话已经不存在了（可能已在 DSH 里删除）',
      pipUnsupported: '当前窗口不支持桌面置顶，已继续使用应用内悬浮窗',
      pipFailed: '无法打开置顶小窗，已继续使用应用内悬浮窗',
      pipReturn: '返回应用内',
      pipHint: '此窗口会保持在其它窗口上方',
      copy: '复制',
      copied: '已复制',
      retry: '重试',
      newChatTitle: '新对话',
      noHistory: '还没有历史对话',
  loadOlder: '向上滚动以加载更早的消息',
  loadOlderFailed: '加载超时，稍后再试',
  loadingOlder: '正在加载…',
      historyEmptyHint: '发出第一条消息后，这里会出现最近的聊天。',
      justNow: '刚刚',
      minutesAgo: '{n} 分钟前',
      hoursAgo: '{n} 小时前',
      daysAgo: '{n} 天前',
      today: '今天',
      sessionError: '会话载入失败',
      createError: '无法创建会话',
      sendError: '发送失败',
      stopError: '停止失败',
      loading: '正在准备对话…',
      noSession: '还没有可用的会话',
      sessionDeleted: '这个会话已不存在，已为你新建一个',
      imageAttachment: '[图片]',
      fileAttachment: '[文件]',
      toolCommand: '命令',
      toolFile: '文件工具',
      toolSearch: '搜索',
      toolWeb: '网页',
      toolAgent: '子代理',
      toolOther: '工具',
      scrollBottom: '回到底部',
      clearConfirm: '只清除聊天历史列表，不会删除会话。继续？',
      you: '你',
      assistant: 'DeepSeek',
      online: '就绪',
      offline: '连接已断开',
      poweredBy: 'DeepSeek Harness',
      shortcutHint: 'Alt + Q 随时唤起',
      newChatMenu: '开始一段新的对话',
      closeMenu: '关闭面板',
      about: '关于鲸尾悬浮球',
      aboutBody: '一个常驻桌面的小球，点开就是当前这一场 DSH 对话。',
      changelog: '更新日志',
      updateCheck: '检查更新',
      updateChecking: '正在检查…',
      updateAvailable: '有新版 {version}',
      updateSame: '{version} 已是最新',
      updateOlder: '本地 {local} 比线上 {remote} 新',
      updateUnknown: '本地 {local} · 线上 {remote}',
      updateFailed: '检查失败，稍后再试',
      updateOpen: '打开下载页',
      updateCopy: '复制升级指令',
      updateCopied: '已复制',
      updateHistory: '查看历史版本',
      updateLinkCopied: '已复制链接，粘贴到浏览器打开',
      expandToMain: '展开到主窗口',
      shrinkToBall: '缩小到球',
      focusTitle: '专注',
      appearanceSettings: '外观与设置',
    shotNotSent: '截图还没发送',
      resetLook: '恢复全部默认',
      focusBack: '返回对话',
      focusMissing: '小组件没加载出来：可能没装 dsh-ladybug-yoyo-pomodoro，或者 DSH 还没重启',
      focusUnavailable: '悠悠球宿主没响应，稍后再试',
  focusCollapsed: '番茄钟已收起（计时还在跑）',
  focusExpand: '展开番茄钟',
      aboutCredit: '基于 han8421 的 dsh-desktop-ball 0.19.0，在其基础上优化。',
      back: '返回',
      aboutExpand: '展开改动清单',
      aboutCollapse: '收起改动清单',
      theme: '主题',
      themeCustom: '自定义配色',
      themeBg: '底色',
      themeAccent: '强调色',
      themeGrain: '颗粒',
      colorMode: '颜色模式',
      colorModeSystem: '跟随系统',
      colorModeLight: '浅色',
      colorModeDark: '深色',
      grainLow: '细',
      grainMid: '中',
      grainHigh: '粗',
      version: '版本 {version}',
      openFailed: '无法切换到完整界面',
      settings: '偏好设置',
      hideBubbleDone: '悬浮球已隐藏，可从桌面重新打开',
      showBubbleDone: '已恢复悬浮球，收起小窗后即可看到',
      standaloneHint: '桌面悬浮球 · 关闭后悬浮球仍在',
      closeWindow: '关闭窗口',
      useWindowClose: '请使用窗口右上角的关闭按钮',
      desktopMode: '桌面悬浮球模式',
      pipOpening: '正在打开置顶小窗…',
      copiedCode: '已复制代码',
      copyFailed: '复制失败',
    }

    const EN = {
      appName: 'Desktop Floating Ball',
      appSubtitle: 'Ask anytime, pick up anywhere',
      newChat: 'New chat',
  workspace: 'Workspace',
  followMain: 'Auto',
  workspaceDefault: 'Ungrouped',
      history: 'History',
      permission: 'Permissions',
      readOnly: 'Read only',
      workspaceWrite: 'Workspace write',
      fullAccess: 'Full access',
      autoReview: 'Auto review',
      model: 'Model',
      onlyOneModel: 'The DSH model catalog exposes only 1 available model',
      reasoning: 'Reasoning',
      teamMode: 'Enable agent teamwork',
      thinkingOff: 'Disable thinking',
      attach: 'Add images or files',
      uploadingAttachment: 'Uploading',
      removeAttachment: 'Remove attachment',
      pin: 'Pin to desktop',
      unpin: 'Return to app',
      pinWindow: 'Keep on top',
      unpinWindow: 'Stop keeping on top',
      minimizeWindow: 'Minimize window',
      more: 'More',
      minimize: 'Minimize',
      close: 'Close',
      send: 'Send',
      stop: 'Stop generating',
      placeholder: 'Message DeepSeek…',
      placeholderNamed: 'Message {name}…',
      hint: 'Enter to send · Shift + Enter for a new line',
      emptyTitle: 'Hi, I’m DeepSeek',
      emptyBody: 'Ask anything without leaving what you’re doing.',
      suggestions: ['Get me oriented in this project', 'Explain a piece of code', 'Draft a short email'],
      thinking: 'Thinking…',
      sending: 'Sending…',
      queued: 'Queued',
      sendingLabel: 'Sending',
      usingTool: 'Using {name}',
      openFull: 'Open in full view',
      hideBubble: 'Hide floating bubble',
      showBubble: 'Show floating bubble',
      hideBubbleHint: 'You can reopen it from the desktop floating ball',
      sessionGone: 'That session no longer exists (it may have been deleted in DSH).',
      pipUnsupported: 'This window cannot stay on top. Continuing in the in-app panel.',
      pipFailed: 'Could not open the pinned window. Continuing in the app.',
      pipReturn: 'Return to app',
      pipHint: 'This window stays above other windows',
      copy: 'Copy',
      copied: 'Copied',
      retry: 'Retry',
      newChatTitle: 'New chat',
      noHistory: 'No chats yet',
  loadOlder: 'Scroll up to load earlier messages',
  loadOlderFailed: 'Timed out — try again later',
  loadingOlder: 'Loading…',
      historyEmptyHint: 'Your recent chats will appear here after the first message.',
      justNow: 'Just now',
      minutesAgo: '{n} min ago',
      hoursAgo: '{n} hr ago',
      daysAgo: '{n} d ago',
      today: 'Today',
      sessionError: 'Could not load the session',
      createError: 'Could not create a session',
      sendError: 'Send failed',
      stopError: 'Could not stop',
      loading: 'Preparing your chat…',
      noSession: 'No session is available',
      sessionDeleted: 'That session no longer exists. A new one has been created.',
      imageAttachment: '[image]',
      fileAttachment: '[file]',
      toolCommand: 'command',
      toolFile: 'file tool',
      toolSearch: 'search',
      toolWeb: 'web',
      toolAgent: 'subagent',
      toolOther: 'tool',
      scrollBottom: 'Back to bottom',
      clearConfirm: 'Only the chat history list is cleared; sessions are kept. Continue?',
      you: 'You',
      assistant: 'DeepSeek',
      online: 'Ready',
      offline: 'Disconnected',
      poweredBy: 'DeepSeek Harness',
      shortcutHint: 'Alt + Q to open',
      newChatMenu: 'Start a new conversation',
      closeMenu: 'Close panel',
      about: 'About the Whale-tail Ball',
      aboutBody: 'A little ball that lives on your desktop — click it to talk in the DSH session you already have open.',
      changelog: 'Changelog',
      updateCheck: 'Check for updates',
      updateChecking: 'Checking…',
      updateAvailable: 'Version {version} is available',
      updateSame: '{version} is up to date',
      updateOlder: 'Local {local} is newer than {remote}',
      updateUnknown: 'Local {local} · remote {remote}',
      updateFailed: 'Check failed, try again later',
      updateOpen: 'Open download page',
      updateCopy: 'Copy upgrade prompt',
      updateCopied: 'Copied',
      updateHistory: 'All releases',
      updateLinkCopied: 'Link copied — paste it in your browser',
      expandToMain: 'Open in main window',
      shrinkToBall: 'Shrink to ball',
      focusTitle: 'Focus',
      appearanceSettings: 'Appearance & settings',
    shotNotSent: 'Not sent yet',
      resetLook: 'Reset everything',
      focusBack: 'Back to chat',
      focusMissing: 'Widget did not load — is dsh-ladybug-yoyo-pomodoro installed, and has DSH been restarted?',
      focusUnavailable: 'The yoyo host is not responding, try again later',
  focusCollapsed: 'Focus widget is collapsed (the timer keeps running)',
  focusExpand: 'Show widget',
      aboutCredit: "Based on han8421's dsh-desktop-ball 0.19.0, with improvements.",
      back: 'Back',
      aboutExpand: 'Show what changed',
      aboutCollapse: 'Hide what changed',
      theme: 'Theme',
      themeCustom: 'Custom colours',
      themeBg: 'Base',
      themeAccent: 'Accent',
      themeGrain: 'Grain',
      colorMode: 'Colour mode',
      colorModeSystem: 'Follow system',
      colorModeLight: 'Light',
      colorModeDark: 'Dark',
      grainLow: 'Fine',
      grainMid: 'Mid',
      grainHigh: 'Coarse',
      version: 'Version {version}',
      openFailed: 'Could not switch to the full view',
      settings: 'Preferences',
      hideBubbleDone: 'Floating ball hidden. Reopen it from the desktop.',
      showBubbleDone: 'Floating ball restored. It appears when this panel is closed.',
      standaloneHint: 'Desktop Floating Ball · the ball stays after closing',
      closeWindow: 'Close window',
      useWindowClose: 'Use the close button at the top-right of the window',
      desktopMode: 'Desktop floating mode',
      pipOpening: 'Opening the pinned window…',
      copiedCode: 'Code copied',
      copyFailed: 'Copy failed',
    }

    const STRINGS = { zh: ZH, en: EN }
    const TOOL_NAMES = {
      zh: {
        command: '命令',
        file: '文件工具',
        search: '搜索',
        web: '网页',
        agent: '子代理',
        other: '工具',
      },
      en: {
        command: 'command',
        file: 'file tool',
        search: 'search',
        web: 'web',
        agent: 'subagent',
        other: 'tool',
      },
    }

    function isZh(lang) {
      return String(lang || '').toLowerCase().startsWith('zh')
    }

    function makeTranslator(lang) {
      const table = isZh(lang) ? ZH : EN
      return (key, values) => {
        const template = table[key] ?? EN[key] ?? key
        if (!values) return template
        return template.replace(/\{(\w+)\}/g, (_, name) => (values[name] == null ? '' : String(values[name])))
      }
    }

    function detectLang(ctx) {
      try {
        const service = ctx && (typeof ctx.get === 'function' ? ctx.get('locale') : ctx.locale)
        const active = service && typeof service.getLocale === 'function' ? service.getLocale().active : undefined
        if (typeof active === 'string' && active.length > 0) return active
      } catch {
        /* fall through to the browser language */
      }
      try {
        return navigator.language || 'en'
      } catch {
        return 'en'
      }
    }

    function normalizeLangPref(value) {
      return value === 'zh' || value === 'en' ? value : 'auto'
    }

    function resolveLanguage(ctx, pref) {
      const normalized = normalizeLangPref(pref)
      if (normalized === 'zh') return 'zh-CN'
      if (normalized === 'en') return 'en'
      return detectLang(ctx)
    }

    const EN_TEXT = {
      '已保存': 'Saved',
      '保存失败：': 'Save failed: ',
      '已上传': 'Uploaded',
      '上传失败：': 'Upload failed: ',
      '已应用': 'Applied',
      '已删除': 'Deleted',
      '应用失败：': 'Apply failed: ',
      '删除失败：': 'Delete failed: ',
      '视频': 'Video',
      '使用此图': 'Use this image',
      '删除': 'Delete',
      '默认': 'Default',
      '蓝': 'Blue',
      '墨': 'Ink',
      '紫': 'Purple',
      '玫': 'Rose',
      '无': 'None',
      '白': 'White',
      '浅灰': 'Light gray',
      '米白': 'Cream',
      '浅绿': 'Light green',
      '浅紫': 'Lilac',
      '设置悬浮球图标和聊天背景。不上传图片时也可以选纯色；上传的图片/GIF/视频会复制到插件数据目录。':
        'Customize the floating ball and chat background. Solid colors work without an upload; uploaded images/GIFs/videos are copied into the plugin data directory.',
      '悬浮球图标': 'Ball icon',
      '自定义': 'Custom',
      '上传图片 / GIF / 视频': 'Upload image / GIF / video',
      '裁剪': 'Crop',
      '最近使用': 'Recent',
      '大小': 'Size',
      '当前 Host 还是旧外观接口，重启 DSH 后「应用」才会保存形状和大小':
        'The Host still has the old appearance API. Restart DSH before Apply can save shape and size.',
      '形状在图标裁剪面板里选择；修改大小后点应用同步到桌面悬浮球':
        'Choose a shape in the crop panel; click Apply after changing size to sync the desktop ball.',
      '应用中…': 'Applying…',
      '应用': 'Apply',
      '聊天背景': 'Chat background',
      '上传背景图片': 'Upload background image',
      '选取显示区域': 'Choose display area',
      '助手名称': 'Assistant name',
      '保存': 'Save',
      '当前 Host 还是没有背景区域字段，重启 DSH 后才会同步到聊天窗口':
        'The Host does not provide background-area fields yet. Restart DSH to sync it to the chat window.',
      '同时修改 AI 回复气泡和输入区提示背景': 'Also updates the AI reply bubble and composer hint background',
      '图片显示': 'Image display',
      '填充': 'Fill',
      '适应': 'Fit',
      '拉伸': 'Stretch',
      '图片位置': 'Image position',
      '居中': 'Center',
      '顶部': 'Top',
      '底部': 'Bottom',
      '左侧': 'Left',
      '右侧': 'Right',
      '消息颜色': 'Message colors',
      '用户气泡': 'User bubble',
      'AI 气泡': 'AI bubble',
      '跟随主题': 'Follow theme',
      '应用颜色': 'Apply colors',
      '当前 Host 还是旧外观接口，重启 DSH 后背景区域、位置和消息颜色才会生效':
        'The Host still has the old appearance API. Restart DSH before background area, position and message colors take effect.',
      '设置聊天背景显示区域': 'Set chat background display area',
      '聊天窗口预览': 'Chat window preview',
      '恢复默认': 'Reset',
      '取消': 'Cancel',
      '应用裁剪': 'Apply crop',
      '裁剪悬浮球图标': 'Crop ball icon',
      '形状': 'Shape',
      '悬浮球预览': 'Ball preview',
      '拖动选框移动，拖动四角改变大小；滚轮缩放图片':
        'Drag the selection to move it, drag a corner to resize, and use the wheel to zoom.',
      '使用此图片': 'Use this image',
      '完成裁剪': 'Done',
      '拖放文件': 'Drop files here',
      '最大 50 MB。支持图片、Markdown、PDF、Office 文档等。':
        'Up to 50 MB. Images, Markdown, PDF, Office documents and more.',
      '最多添加 50 个附件': 'You can add at most 50 attachments',
      '当前客户端没有问答服务': 'This client has no question service',
      '回答失败': 'Answer failed',
      '这个提问正在 DSH 主窗口等待回答；请在主窗口完成。':
        'This question is waiting in the DSH main window. Please answer it there.',
      '这个提问正在 DSH 主窗口等待回答；DSH 的 answer 接口只接受已转交的 continued 提问，请在主窗口完成。':
        'This question is waiting in the DSH main window. The answer API only accepts continued questions; please answer it there.',
      '读取文件失败': 'Could not read the file',
      '当前环境没有文件上传服务': 'File upload is unavailable in this environment',
      '上传失败': 'Upload failed',
      '等待审批': 'Waiting for approval',
      '此操作需要你的授权。': 'This action needs your authorization.',
      '拒绝': 'Reject',
      '允许一次': 'Allow once',
      '回答已提交，等待助手继续': 'Answer submitted; waiting for the assistant',
      '请在 DSH 主窗口回答': 'Answer in the DSH main window',
      '助手提问（已回答）': 'Assistant question (answered)',
      '助手需要你确认': 'The assistant needs your confirmation',
      '关闭': 'Close',
      '关闭提问卡片': 'Close question card',
      '输入你的答案（可选）': 'Type your answer (optional)',
      '去主窗口回答': 'Answer in main window',
      '跳过': 'Skip',
      '提交中…': 'Submitting…',
      '提交回答': 'Submit answer',
      '圆形': 'Circle',
      '圆角方形': 'Rounded square',
      '方形': 'Square',
      '横向长方形': 'Wide',
      '纵向长方形': 'Tall',
    }

    function trText(lang, zh, en) {
      if (isZh(lang)) return zh
      return en === undefined ? EN_TEXT[zh] || zh : en
    }

    // ---------------------------------------------------------------------
    // Small helpers
    // ---------------------------------------------------------------------

    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max)
    }

    function finite(value, fallback) {
      return typeof value === 'number' && Number.isFinite(value) ? value : fallback
    }

    function isRecord(value) {
      return typeof value === 'object' && value !== null && !Array.isArray(value)
    }

    function minimumTop() {
      try {
        const root = document.documentElement
        if (root.dataset.fullscreen === 'true') return 8
        return root.dataset.platform === 'win32' || root.dataset.platform === 'darwin' ? 48 : 8
      } catch {
        return 8
      }
    }

    function normalizeGeometry(value, fallback) {
      if (!isRecord(value)) return fallback
      const width = clamp(finite(value.w, fallback.w), PANEL_MIN_WIDTH, Math.max(PANEL_MIN_WIDTH, window.innerWidth - 16))
      const height = clamp(finite(value.h, fallback.h), PANEL_MIN_HEIGHT, Math.max(PANEL_MIN_HEIGHT, window.innerHeight - 16))
      const x = clamp(finite(value.x, fallback.x), 8, Math.max(8, window.innerWidth - width - 8))
      const minY = minimumTop()
      const y = clamp(finite(value.y, fallback.y), minY, Math.max(minY, window.innerHeight - height - 8))
      return { x, y, w: width, h: height }
    }


    // Panel skins. Every skin supplies a light and a dark variant; "custom" derives
    // its gradient from the two colours the user picked.
    const NOISE_URL =
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E\")"

    const SKINS = [
      {
        id: 'frost',
        swatch: 'linear-gradient(140deg,#ffffff,#dbe6f6)',
        name: { zh: '玻璃', en: 'Glass' },
        light: {
          bg: 'linear-gradient(170deg,rgba(255,255,255,.88),rgba(244,247,252,.78) 38%,rgba(238,243,250,.80) 70%,rgba(250,252,255,.88))',
          edge: 'rgba(255,255,255,.78)',
          shadow: '0 30px 80px rgba(12,24,55,.26),0 6px 18px rgba(12,24,55,.10),0 0 0 1px rgba(24,36,70,.05),inset 0 1px 0 rgba(255,255,255,1),inset 0 -30px 48px -24px rgba(52,96,180,.10)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(118,152,232,.10),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(84,196,186,.07),transparent 62%)',
          grain: '.14', weave: '0',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(52,55,66,.90),rgba(26,28,36,.86) 40%,rgba(22,24,31,.88) 72%,rgba(38,41,51,.90))',
          edge: 'rgba(255,255,255,.12)',
          shadow: '0 30px 80px rgba(0,0,0,.55),0 6px 18px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -30px 48px -24px rgba(70,110,230,.14)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(96,130,255,.12),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(70,190,180,.08),transparent 62%)',
          grain: '.16', weave: '0',
        },
      },
      {
        id: 'sand',
        swatch: 'linear-gradient(140deg,#f7ecd8,#cbb489)',
        name: { zh: '暖砂', en: 'Sand' },
        light: {
          bg: 'linear-gradient(170deg,rgba(250,243,231,.96),rgba(240,229,209,.94) 40%,rgba(233,220,197,.95) 72%,rgba(246,238,224,.96))',
          edge: 'rgba(255,250,240,.80)',
          shadow: '0 30px 80px rgba(74,54,24,.24),0 6px 18px rgba(74,54,24,.10),0 0 0 1px rgba(120,96,56,.07),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -30px 48px -24px rgba(190,146,78,.14)',
          glow: 'radial-gradient(130% 70% at 10% -18%,rgba(224,180,108,.16),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(206,132,90,.10),transparent 62%)',
          grain: '.74', weave: '0.70',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(58,51,42,.95),rgba(33,29,24,.93) 40%,rgba(28,25,21,.94) 72%,rgba(45,40,33,.95))',
          edge: 'rgba(255,236,205,.14)',
          shadow: '0 30px 80px rgba(0,0,0,.55),0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,236,205,.12),inset 0 -30px 48px -24px rgba(200,150,80,.16)',
          glow: 'radial-gradient(130% 70% at 10% -18%,rgba(226,176,96,.15),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(214,126,84,.10),transparent 62%)',
          grain: '.60', weave: '0.70',
        },
      },
      {
        id: 'grit',
        swatch: 'linear-gradient(140deg,#e6e4de,#9d9a92)',
        name: { zh: '粗砂', en: 'Grit' },
        light: {
          bg: 'linear-gradient(170deg,rgba(232,230,224,.97),rgba(212,209,201,.95) 42%,rgba(204,201,193,.96) 74%,rgba(226,224,217,.97))',
          edge: 'rgba(255,255,255,.62)',
          shadow: '0 30px 80px rgba(28,26,20,.30),0 6px 18px rgba(28,26,20,.14),0 0 0 1px rgba(60,56,46,.10),inset 0 1px 0 rgba(255,255,255,.72),inset 0 -30px 48px -24px rgba(120,110,88,.20)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(180,176,164,.22),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(140,136,124,.14),transparent 62%)',
          grain: '.90', weave: '0.86',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(46,45,43,.96),rgba(26,25,24,.94) 42%,rgba(22,21,20,.95) 74%,rgba(38,37,35,.96))',
          edge: 'rgba(255,255,255,.11)',
          shadow: '0 30px 80px rgba(0,0,0,.60),0 6px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.10),inset 0 -30px 48px -24px rgba(120,110,88,.18)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(190,186,172,.10),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(140,136,124,.08),transparent 62%)',
          grain: '.70', weave: '0.86',
        },
      },
      {
        id: 'haze',
        swatch: 'linear-gradient(140deg,#f2f6fc,#c3d2e6)',
        name: { zh: '雾面', en: 'Haze' },
        light: {
          bg: 'linear-gradient(170deg,rgba(244,248,253,.94),rgba(226,235,246,.92) 40%,rgba(218,228,242,.93) 72%,rgba(241,246,252,.94))',
          edge: 'rgba(255,255,255,.70)',
          shadow: '0 30px 80px rgba(22,38,66,.26),0 6px 18px rgba(22,38,66,.11),0 0 0 1px rgba(30,50,84,.06),inset 0 1px 0 rgba(255,255,255,.85),inset 0 -30px 48px -24px rgba(70,110,170,.16)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(120,160,220,.16),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(110,150,200,.10),transparent 62%)',
          grain: '.54', weave: '0.40',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(46,54,68,.95),rgba(26,31,42,.93) 40%,rgba(21,26,36,.94) 72%,rgba(38,45,58,.95))',
          edge: 'rgba(206,224,255,.13)',
          shadow: '0 30px 80px rgba(0,0,0,.58),0 6px 18px rgba(0,0,0,.30),inset 0 1px 0 rgba(206,224,255,.12),inset 0 -30px 48px -24px rgba(90,130,200,.18)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(130,170,230,.14),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(110,150,200,.09),transparent 62%)',
          grain: '.46', weave: '0.40',
        },
      },
      {
        id: 'mint',
        swatch: 'linear-gradient(140deg,#f4fbf8,#c9e7dd)',
        name: { zh: '青竹', en: 'Mint' },
        light: {
          bg: 'linear-gradient(170deg,rgba(252,255,253,.90),rgba(233,246,241,.84) 40%,rgba(226,241,235,.86) 72%,rgba(250,255,252,.90))',
          edge: 'rgba(255,255,255,.76)',
          shadow: '0 30px 80px rgba(10,50,42,.20),0 6px 18px rgba(10,50,42,.08),0 0 0 1px rgba(18,80,66,.05),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -30px 48px -24px rgba(52,160,130,.10)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(70,190,160,.14),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(90,170,210,.08),transparent 62%)',
          grain: '.16', weave: '0',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(44,58,54,.92),rgba(24,33,31,.88) 40%,rgba(20,28,27,.90) 72%,rgba(36,46,43,.92))',
          edge: 'rgba(196,255,236,.13)',
          shadow: '0 30px 80px rgba(0,0,0,.55),0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 rgba(196,255,236,.12),inset 0 -30px 48px -24px rgba(52,180,150,.14)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(70,190,160,.13),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(90,170,210,.08),transparent 62%)',
          grain: '.18', weave: '0',
        },
      },
      {
        id: 'linen',
        swatch: 'linear-gradient(140deg,#faf8f1,#dcd5c2)',
        name: { zh: '亚麻', en: 'Linen' },
        light: {
          bg: 'linear-gradient(170deg,rgba(251,249,242,.97),rgba(240,236,225,.95) 40%,rgba(232,228,216,.96) 72%,rgba(247,244,236,.97))',
          edge: 'rgba(255,254,248,.84)',
          shadow: '0 30px 80px rgba(56,48,26,.22),0 6px 18px rgba(56,48,26,.09),0 0 0 1px rgba(96,86,54,.06),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -30px 48px -24px rgba(150,130,80,.14)',
          glow: 'radial-gradient(130% 70% at 10% -18%,rgba(206,190,146,.18),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(180,164,120,.10),transparent 62%)',
          grain: '.72', weave: '0.70',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(52,50,44,.95),rgba(30,29,26,.93) 40%,rgba(25,24,21,.94) 72%,rgba(42,40,35,.95))',
          edge: 'rgba(255,250,232,.13)',
          shadow: '0 30px 80px rgba(0,0,0,.56),0 6px 18px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,250,232,.12),inset 0 -30px 48px -24px rgba(170,150,100,.16)',
          glow: 'radial-gradient(130% 70% at 10% -18%,rgba(206,190,146,.12),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(180,164,120,.08),transparent 62%)',
          grain: '.58', weave: '0.70',
        },
      },
      {
        id: 'sakura',
        swatch: 'linear-gradient(140deg,#fff7fa,#f4d3e0)',
        name: { zh: '樱', en: 'Sakura' },
        light: {
          bg: 'linear-gradient(170deg,rgba(255,252,253,.90),rgba(252,240,245,.84) 40%,rgba(249,234,240,.86) 72%,rgba(255,250,252,.90))',
          edge: 'rgba(255,255,255,.78)',
          shadow: '0 30px 80px rgba(74,20,44,.20),0 6px 18px rgba(74,20,44,.08),0 0 0 1px rgba(120,30,70,.05),inset 0 1px 0 rgba(255,255,255,.95),inset 0 -30px 48px -24px rgba(220,110,160,.10)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(238,130,180,.14),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(180,140,235,.08),transparent 62%)',
          grain: '.16', weave: '0',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(58,46,52,.92),rgba(33,26,30,.88) 40%,rgba(28,22,26,.90) 72%,rgba(46,36,41,.92))',
          edge: 'rgba(255,214,232,.13)',
          shadow: '0 30px 80px rgba(0,0,0,.55),0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,214,232,.12),inset 0 -30px 48px -24px rgba(220,110,160,.14)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(238,130,180,.13),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(180,140,235,.08),transparent 62%)',
          grain: '.18', weave: '0',
        },
      },
      {
        id: 'midnight',
        darkSkin: true,
        swatch: 'linear-gradient(140deg,#3a4256,#12151d)',
        name: { zh: '午夜', en: 'Midnight' },
        light: {
          bg: 'linear-gradient(170deg,rgba(78,86,106,.94),rgba(44,49,62,.92) 40%,rgba(34,38,49,.93) 72%,rgba(62,69,86,.94))',
          edge: 'rgba(255,255,255,.16)',
          shadow: '0 30px 80px rgba(6,10,20,.42),0 6px 18px rgba(6,10,20,.22),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -30px 48px -24px rgba(90,130,240,.16)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(120,150,255,.18),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(80,190,180,.10),transparent 62%)',
          grain: '.14', weave: '0',
        },
        dark: {
          bg: 'linear-gradient(170deg,rgba(42,47,60,.95),rgba(20,23,31,.94) 40%,rgba(15,18,25,.95) 72%,rgba(30,34,45,.95))',
          edge: 'rgba(255,255,255,.13)',
          shadow: '0 30px 80px rgba(0,0,0,.60),0 6px 18px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -30px 48px -24px rgba(90,130,240,.16)',
          glow: 'radial-gradient(130% 70% at 8% -18%,rgba(120,150,255,.16),transparent 58%),radial-gradient(110% 60% at 104% 112%,rgba(80,190,180,.09),transparent 62%)',
          grain: '.12', weave: '0',
        },
      },
    ]

    const DEFAULT_SKIN = { bg: '#eef2f8', accent: '#4d6bfe' }

    function skinById(id) {
      return SKINS.find((skin) => skin.id === id) || SKINS[0]
    }

    // Skin names are localised with the panel language; shared by the menu and the settings page.
    function skinLabel(skin, lang) {
      return (skin && skin.name && (skin.name[lang === 'en' ? 'en' : 'zh'])) || ''
    }

    // The whale tail doubles as the ball icon, so the settings preview and the swatch must match it.
    function WhaleGlyph({ size = 22, color = '#fff' }) {
      return h(
        'svg',
        { viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': 'true', focusable: 'false' },
        h('path', {
          d: 'M32,26.6 C27,25.4 21,23.6 16.4,20.8 C13,18.6 11.4,16.6 11.6,15 C16,14.2 22,15.4 27,17.8 C29.4,19 31.2,21 32.2,23.4 C33.2,21 35,19 37.4,17.8 C42.4,15.4 48.4,14.2 52.8,15 C53,16.6 51.4,18.6 48,20.8 C43.4,23.6 37,25.4 32,26.6 Z',
          fill: color,
        }),
        h('path', { d: 'M30.6,24.6 C32.2,33 36.6,41.4 43.4,50 L49.4,45.6 C42,37 36,28.4 33.4,23 Z', fill: color }),
        h('circle', { cx: 52, cy: 34.6, r: 2.1, fill: color, opacity: '0.9' }),
      )
    }

    // Custom skins are built from one base colour plus one accent, so the panel keeps
    // the same layered structure instead of turning into a flat block of colour.
    function customSkinVars(custom, dark) {
      const base = (custom && custom.bg) || DEFAULT_SKIN.bg
      const accent = (custom && custom.accent) || DEFAULT_SKIN.accent
      const mix = (color, weight, other) => `color-mix(in srgb, ${color} ${weight}%, ${other})`
      const grain = custom && typeof custom.grain === 'string' ? custom.grain : '.18'
  // Custom themes tie the weave to the grain: one knob, two effects.
  const weave = String(Number(grain))
      if (dark) {
        return {
          bg: `linear-gradient(170deg,${mix(base, 74, '#0d0f14')},${mix(base, 52, '#0d0f14')} 42%,${mix(base, 44, '#0d0f14')} 74%,${mix(base, 66, '#0d0f14')})`,
          edge: 'rgba(255,255,255,.14)',
          shadow: `0 30px 80px rgba(0,0,0,.55),0 6px 18px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -30px 48px -24px ${mix(accent, 22, 'transparent')}`,
          glow: `radial-gradient(130% 70% at 8% -18%,${mix(accent, 20, 'transparent')},transparent 58%)`,
          grain,
          weave,
        }
      }
      return {
        bg: `linear-gradient(170deg,${mix(base, 52, '#ffffff')},${mix(base, 82, '#ffffff')} 42%,${mix(base, 70, '#ffffff')} 74%,${mix(base, 60, '#ffffff')})`,
        edge: 'rgba(255,255,255,.80)',
        shadow: `0 30px 80px rgba(18,26,50,.24),0 6px 18px rgba(18,26,50,.09),inset 0 1px 0 rgba(255,255,255,1),inset 0 -30px 48px -24px ${mix(accent, 18, 'transparent')}`,
        glow: `radial-gradient(130% 70% at 8% -18%,${mix(accent, 16, 'transparent')},transparent 58%)`,
        grain,
        weave,
      }
    }

    function skinVars(skinId, custom, dark) {
      const vars = skinId === 'custom' ? customSkinVars(custom, dark) : (dark ? skinById(skinId).dark : skinById(skinId).light)
      // A CSS custom property cannot hold two comma-separated backgrounds and still
      // line up with background-size, so the glow is split into two layers.
      const parts = String(vars.glow || '').split(/,\s*(?=radial-gradient\()/)
      return {
        '--dqc-skin-bg': vars.bg,
        '--dqc-skin-edge': vars.edge,
        '--dqc-skin-shadow': vars.shadow,
        '--dqc-skin-glow-a': parts[0] || 'radial-gradient(0 0 at 0 0,transparent,transparent)',
        '--dqc-skin-glow-b': parts[1] || 'radial-gradient(0 0 at 0 0,transparent,transparent)',
        '--dqc-skin-grain': String(Math.min(0.3, Number(vars.grain || 0) * 0.3)),
      '--dqc-skin-weave': String(vars.weave === undefined ? Math.min(0.85, Number(vars.grain || 0) * 0.95) : Number(vars.weave)),
      }
    }

    function loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return {}
        const parsed = JSON.parse(raw)
        if (!isRecord(parsed)) return {}
        // A stored colour mode only counts when the user picked it themselves; anything
        // else (including a value that leaked in while testing) falls back to following
        // the system.
        if (parsed.colorMode && parsed.colorModePinned !== true) {
          delete parsed.colorMode
        }
        return parsed
      } catch {
        return {}
      }
    }

    let prefsPushTimer = null

/** 偏好同步到宿主侧文件，重启后端口变化也不丢 */
function pushPrefsToHost(payload) {
  if (prefsPushTimer) clearTimeout(prefsPushTimer)
  prefsPushTimer = setTimeout(() => {
    prefsPushTimer = null
    fetch(PREFS_ROUTE, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload || loadPrefs()),
    }).catch(() => {})
  }, 250)
}

/** 启动时拉回宿主侧偏好：只补本地缺的键，绝不把本地旧值推回宿主 */
function hydratePrefsFromHost() {
  if (typeof window === 'undefined') return Promise.resolve()
  try {
    if (window.sessionStorage.getItem('dsh-quick-chat.hydrated') === '1') return Promise.resolve()
    window.sessionStorage.setItem('dsh-quick-chat.hydrated', '1')
  } catch {
    /* sessionStorage 不可用就每次都比一次，仍然只补缺 */
  }
  return fetch(PREFS_ROUTE, { cache: 'no-store' })
    .then((response) => (response.ok ? response.json() : null))
    .then((server) => {
      const remote = server && typeof server === 'object' ? server : null
      if (!remote) return
      const keys = Object.keys(remote).filter((key) => key !== 'updatedAt')
      if (keys.length === 0) return
      const local = loadPrefs()
      const merged = { ...local }
      let changed = false
      // 宿主侧比本地新时，翻译会话这两个字段以宿主为准（否则旧 localStorage 会把新值盖回去）
      const localAt = Number(local && local.updatedAt) || 0
      const remoteAt = Number(remote.updatedAt) || 0
      const remoteWins = remoteAt > localAt
      for (const key of keys) {
        const mine = merged[key]
        const theirs = remote[key]
        const mineEmpty = mine === undefined || mine === null || mine === ''
        const theirsEmpty = theirs === undefined || theirs === null || theirs === ''
        const forceRemote = remoteWins && key === 'shotSessionId'
        if ((mineEmpty && !theirsEmpty) || (forceRemote && merged[key] !== theirs)) {
          merged[key] = theirs
          changed = true
        }
      }
      if (changed && remoteAt > localAt) merged.updatedAt = remoteAt
      if (!changed) return
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
      window.location.reload()
    })
    .catch(() => {})
}

function bootHydratePrefs() {
  try {
    void hydratePrefsFromHost()
  } catch {
    /* noop */
  }
}

// 页面加载后补一次宿主偏好（端口变化导致 localStorage 为空时靠它恢复）
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootHydratePrefs, { once: true })
  } else {
    setTimeout(bootHydratePrefs, 0)
  }
}

function savePrefs(patch) {
      try {
        const merged = { ...loadPrefs(), ...patch }
        merged.updatedAt = Date.now()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  if (typeof pushPrefsToHost === 'function') pushPrefsToHost(merged)
      } catch {
        /* localStorage may be unavailable in a locked-down renderer */
      }
    }

    function cleanTitle(value) {
      if (typeof value !== 'string') return ''
      const text = value.trim()
      if (text === '') return ''
      if (/^session-[0-9a-f-]{8,}$/i.test(text)) return ''
      return text.length > 80 ? text.slice(0, 79) + '…' : text
    }

    function relativeTime(timestamp, lang, t) {
      if (!timestamp || !Number.isFinite(timestamp)) return ''
      const diff = Math.max(0, Date.now() - timestamp)
      const minute = 60_000
      const hour = 60 * minute
      const day = 24 * hour
      if (diff < minute) return t('justNow')
      if (diff < hour) return t('minutesAgo', { n: Math.floor(diff / minute) })
      if (diff < day) return t('hoursAgo', { n: Math.floor(diff / hour) })
      if (diff < 7 * day) return t('daysAgo', { n: Math.floor(diff / day) })
      try {
        return new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric' }).format(timestamp)
      } catch {
        return ''
      }
    }

    function defaultPanelGeometry() {
      const vw = Math.max(360, window.innerWidth || 1200)
      const vh = Math.max(480, window.innerHeight || 900)
      const width = Math.min(PANEL_DEFAULT_WIDTH, vw - 24)
      const height = Math.min(PANEL_DEFAULT_HEIGHT, vh - 112)
      return {
        x: Math.max(12, vw - width - 24),
        y: Math.max(minimumTop(), vh - height - 128),
        w: width,
        h: height,
      }
    }

    function defaultBubbleGeometry() {
      const vw = Math.max(320, window.innerWidth || 1200)
      const vh = Math.max(400, window.innerHeight || 900)
      return { x: vw - 78, y: vh - 112 }
    }

    function isInsideRect(point, rect) {
      return point.x >= rect.x && point.y >= rect.y && point.x <= rect.x + rect.w && point.y <= rect.y + rect.h
    }

    function formatFailure(error) {
      if (!error) return ''
      if (typeof error === 'string') return error
      if (typeof error.message === 'string' && error.message.length > 0) return error.message
      try {
        return JSON.stringify(error)
      } catch {
        return String(error)
      }
    }

    function normalizeQuestionItems(value) {
      if (!Array.isArray(value)) return []
      const result = []
      for (let index = 0; index < value.length; index += 1) {
        const item = value[index]
        if (!isRecord(item) || typeof item.question !== 'string') continue
        result.push({
          id: typeof item.id === 'string' && item.id ? item.id : `question-${index}`,
          header: typeof item.header === 'string' ? item.header : '',
          question: item.question,
          detail: typeof item.detail === 'string' ? item.detail : '',
          multiSelect: Boolean(item.multiSelect === true || item.multi_select === true),
          options: Array.isArray(item.options)
            ? item.options
                .filter((option) => isRecord(option) && typeof option.label === 'string')
                .map((option) => ({
                  label: option.label,
                  description: typeof option.description === 'string' ? option.description : '',
                }))
            : [],
        })
      }
      return result
    }

    function askQuestionsFromToolCall(data) {
      if (!data || data.name !== 'ask_user_question') return null
      let args = data.arguments
      if (typeof args === 'string') {
        try {
          args = JSON.parse(args)
        } catch {
          return null
        }
      }
      if (!isRecord(args)) return null
      const questions = normalizeQuestionItems(args.questions)
      return questions.length > 0 ? questions : null
    }

    function contentToText(content, t) {
      if (!Array.isArray(content)) return ''
      const parts = []
      for (const block of content) {
        if (!isRecord(block)) continue
        if (block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
        else if (block.type === 'image') parts.push(t('imageAttachment'))
        else if (block.type === 'file') {
          const name = block.attachment && typeof block.attachment.name === 'string' ? block.attachment.name : ''
          parts.push(name ? `📎 ${name}` : t('fileAttachment'))
        }
      }
      return parts.join('\n').trim()
    }

    function attachmentsOfContent(content) {
      if (!Array.isArray(content)) return []
      const attachments = []
      for (const block of content) {
        if (!isRecord(block)) continue
        if (block.type === 'image' && isRecord(block.attachment)) {
          attachments.push({ kind: 'image', attachment: block.attachment })
        } else if (block.type === 'file' && isRecord(block.attachment)) {
          attachments.push({ kind: 'file', attachment: block.attachment })
        }
      }
      return attachments
    }

    function userTextOfContent(content) {
      if (!Array.isArray(content)) return ''
      const parts = []
      for (const block of content) {
        if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
      }
      return parts.join('\n').trim()
    }

    function toolLabel(name, t) {
      const value = String(name || '').toLowerCase()
      if (/(bash|pwsh|shell|terminal|exec|command)/.test(value)) return t('toolCommand')
      if (/(file|read|write|edit|glob|grep|search\/files|directory)/.test(value)) return t('toolFile')
      if (/(search|web_search|websearch)/.test(value)) return t('toolSearch')
      if (/(web|fetch|http|browser)/.test(value)) return t('toolWeb')
      if (/(subagent|agent|workflow)/.test(value)) return t('toolAgent')
      return t('toolOther')
    }

    async function copyText(text) {
      if (typeof text !== 'string' || text.length === 0) return false
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text)
          return true
        }
      } catch {
        /* try the legacy path below */
      }
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        area.style.pointerEvents = 'none'
        document.body.append(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        return ok
      } catch {
        return false
      }
    }

    function isPipSupported() {
      try {
        return typeof documentPictureInPicture !== 'undefined' && typeof documentPictureInPicture.requestWindow === 'function'
      } catch {
        return false
      }
    }

    /**
     * The native desktop ball opens the normal Web GUI in a dedicated browser
     * window with this hash. The fragment is inherited across the Host's
     * token-to-cookie redirect, so the quick chat can boot in standalone mode
     * without changing any Host route.
     */
    function standaloneInfo() {
      try {
        if (window.__DQC_STANDALONE__ === 1) { try { fetch('/dsh-quick-chat/log?m=standalone-via-flag') } catch { } ; return { nonce: '' } }
        const match = /^#dsh-quick-chat(?:=([A-Za-z0-9_-]{1,64}))?$/.exec(location.hash || '')
        if (match) return { nonce: match[1] || '' }
        if (isWebViewHost()) { try { fetch('/dsh-quick-chat/log?m=standalone-via-webview') } catch { } ; return { nonce: '' } }
        return null
      } catch {
        return null
      }
    }
    /** True when the page is hosted by the plugin's own WebView2 window. */
    function isWebViewHost() {
      try {
        return Boolean(
          typeof window !== 'undefined' &&
            window.chrome &&
            window.chrome.webview &&
            typeof window.chrome.webview.postMessage === 'function',
        )
      } catch {
        return false
      }
    }

    function standaloneTitle(nonce) {
      const zh = (() => {
        try {
          return /^zh/i.test(navigator.language || '')
        } catch {
          return false
        }
      })()
      const base = zh ? '桌面悬浮球' : 'Desktop Floating Ball'
      return nonce ? `${base} · DSH ${nonce}` : `${base} · DSH`
    }

    function isNativeDesktopShell() {
      try {
        const ua = String((typeof navigator !== 'undefined' && navigator.userAgent) || '')
        const platform = String(
          (document.documentElement && document.documentElement.dataset.platform) ||
            (typeof navigator !== 'undefined' && navigator.platform) ||
            '',
        )
        const bridge = typeof window !== 'undefined' ? window.dshDesktop : undefined
        const desktopBridge = Boolean(bridge && bridge.protocolVersion)
        const desktopProtocol = location.protocol === 'dsh-app:'
        return (desktopBridge || desktopProtocol || /Electron/i.test(ua)) && /win/i.test(platform)
      } catch {
        return false
      }
    }

    // ---------------------------------------------------------------------
    // Styles
    // ---------------------------------------------------------------------

    // Frosted glass chrome + the floating-ball mark used as the assistant avatar.
    const GLASS_CSS = `
.dqc-skin-bg-row{margin-top:8px}
.dqc-skin-bg-dot{width:22px;height:22px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(20,20,28,.10)}
.dqc-skin-bg-dot[data-active='true']{box-shadow:inset 0 0 0 2px var(--dqc-accent,#4d6bfe),0 0 0 2px rgba(255,255,255,.9)}
.dqc-set-reset{margin:10px 12px 20px;justify-content:flex-end}
.dqc-layer{--dqc-fluke-disc:#fff;--dqc-fluke-ink:#15151b;--dqc-fluke-ring:#a9b4c6}
.dqc-panel[data-chat-dark=true] .dqc-ai-avatar{background:#1d1d22!important;color:#fff!important;box-shadow:0 0 0 1px #6e6e82 inset!important}
.dqc-fluke{display:block;flex:none}
.dqc-ai-avatar{background:#fff!important;color:#15151b!important;box-shadow:0 0 0 1px #a9b4c6 inset!important;border-radius:50%!important;padding:2px!important;overflow:visible!important}
.dqc-panel{background:var(--dqc-skin-bg)!important;border-color:var(--dqc-skin-edge)!important;box-shadow:var(--dqc-skin-shadow)!important;-webkit-backdrop-filter:blur(26px) saturate(150%);backdrop-filter:blur(26px) saturate(150%)}.dqc-panel::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;border-radius:inherit;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E"),var(--dqc-skin-glow-a),var(--dqc-skin-glow-b);background-size:64px 64px,auto,auto;background-repeat:repeat,no-repeat,no-repeat;background-blend-mode:normal,normal,normal;opacity:var(--dqc-skin-grain,.55)}.dqc-panel[data-pip=true]::after{display:none}.dqc-panel::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;border-radius:inherit;opacity:var(--dqc-skin-weave,.2);background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.085) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 1px,transparent 1px 3px),repeating-linear-gradient(45deg,rgba(0,0,0,.035) 0 1px,transparent 1px 5px)}.dqc-panel[data-chat-dark=true]::before{background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.075) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px),repeating-linear-gradient(45deg,rgba(255,255,255,.03) 0 1px,transparent 1px 5px)}.dqc-panel[data-pip=true]::before{display:none}
.dqc-head{background:transparent!important;border-bottom-color:rgba(20,24,35,.07)!important}
.dqc-skin-box{padding:7px 9px 8px;display:flex;flex-direction:column;gap:6px}
.dqc-skin-title{font-size:11.5px;font-weight:600;color:var(--dqc-fg)}
.dqc-skin-row{display:flex;gap:6px;align-items:center}
.dqc-skin-dot{width:22px;height:22px;border-radius:50%;border:1px solid rgba(20,24,35,.14);cursor:pointer;padding:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.6);transition:transform .12s ease,box-shadow .12s ease}
.dqc-skin-dot:hover{transform:translateY(-1px)}
.dqc-skin-dot[data-active=true]{box-shadow:0 0 0 2px #4d6bfe,inset 0 1px 0 rgba(255,255,255,.6)}
.dqc-skin-dot-custom{font-size:13px;line-height:1;color:var(--dqc-muted);background:transparent!important;border-style:dashed;display:flex;align-items:center;justify-content:center}
.dqc-skin-colors{display:flex;gap:10px;font-size:11px;color:var(--dqc-muted);align-items:center}
.dqc-colormode-row{gap:5px;flex-wrap:wrap}
.dqc-skin-colormode-label{font-size:11px;color:var(--dqc-muted);margin-right:2px}
.dqc-about-head{display:flex;align-items:center;gap:6px;width:100%;padding:0;margin:0;border:0;background:transparent;cursor:pointer;color:var(--dqc-fg);font-size:11.5px;font-weight:600;text-align:left}
.dqc-about-head:hover{opacity:.8}
.dqc-about-chevron{font-size:10px;color:var(--dqc-muted)}
.dqc-skin-colors label{display:flex;gap:5px;align-items:center;cursor:pointer}
.dqc-skin-grain{display:flex;gap:4px}
.dqc-skin-grain-btn{padding:2px 8px;font-size:11px;line-height:1.3;border-radius:6px;border:1px solid rgba(20,24,35,.16);background:transparent;color:var(--dqc-muted);cursor:pointer}
.dqc-skin-grain-btn[data-active=true]{background:#4d6bfe;border-color:#4d6bfe;color:#fff}
.dqc-skin-color{width:28px;height:20px;padding:0;border:1px solid rgba(20,24,35,.16);border-radius:5px;background:transparent;cursor:pointer}
.dqc-compose-wrap{background:transparent!important}
.dqc-composer{background:rgba(255,255,255,.66)!important;border-color:rgba(20,24,35,.09)!important;box-shadow:0 1px 2px rgba(20,35,80,.04),inset 0 1px 0 rgba(255,255,255,.9)!important}
.dqc-ai-body{background:var(--dqc-ai-card,transparent)!important;box-shadow:none!important;border-color:transparent!important;padding:0!important}
.dqc-user-bubble{background:var(--dqc-user)!important;border-color:color-mix(in srgb,var(--dqc-accent) 18%,transparent)!important}
.dqc-msg-file{background:rgba(255,255,255,.72)!important}
.dqc-chip{background:rgba(255,255,255,.72)!important}
.dqc-panel[data-chat-dark=true]{-webkit-backdrop-filter:blur(26px) saturate(140%);backdrop-filter:blur(26px) saturate(140%)}
.dqc-panel[data-chat-dark=true] .dqc-composer{background:rgba(255,255,255,.10)!important;border-color:rgba(255,255,255,.16)!important}
.dqc-panel[data-chat-dark=true] .dqc-user-bubble{background:rgba(255,255,255,.13)!important}
.dqc-panel[data-chat-dark=true] .dqc-msg-file,.dqc-panel[data-chat-dark=true] .dqc-chip{background:rgba(255,255,255,.08)!important}
.dqc-panel::before{content:""!important;position:absolute!important;inset:0!important;z-index:0!important;pointer-events:none!important;border-radius:inherit!important;display:block!important;background-color:transparent!important;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.105) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.13) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(0,0,0,.045) 0 1px,transparent 1px 7px)!important;background-size:auto,auto,auto!important;background-repeat:repeat,repeat,repeat!important;opacity:var(--dqc-skin-weave,.2)!important}
.dqc-panel[data-chat-dark=true]::before{display:none!important}
.dqc-panel[data-dqc-skin]:not([data-pip=true])::before{display:block!important}
.dqc-panel[data-chat-dark=true][data-dqc-skin]::before{display:none!important}
.dqc-settings .dqc-settings-scroll{position:absolute;inset:44px 0 0;overflow-y:auto;padding:2px 12px 18px;z-index:1}
.dqc-settings .dqc-set{display:block;max-width:none;padding:0;margin:0}
.dqc-settings .dqc-set-head{display:none}
.dqc-settings .dqc-set-section{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.72);border:1px solid rgba(20,24,35,.08)}
.dqc-settings .dqc-skin-box{padding:10px 12px;margin:0 0 10px;border-radius:12px;background:rgba(255,255,255,.72);border:1px solid rgba(20,24,35,.08)}
.dqc-settings .dqc-set-inline,.dqc-settings .dqc-set-row{flex-wrap:wrap}
.dqc-settings .dqc-set-swatches{gap:6px}
.dqc-panel[data-chat-dark=true] .dqc-settings .dqc-set-section,.dqc-panel[data-chat-dark=true] .dqc-settings .dqc-skin-box{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.14)}
`
    const CSS = `
.dqc-layer{--dqc-accent:var(--dsw-alias-brand-primary,#4d6bfe);--dqc-accent-strong:var(--dsw-static-deepseek-600,#4868b2);--dqc-bg:var(--dsw-alias-bg-layer-1,#fff);--dqc-bg-base:var(--dsw-alias-bg-base,#f7f8fa);--dqc-input:var(--dsw-alias-bg-layer-2,#f2f4f7);--dqc-raised:var(--dsw-alias-bg-overlay,#fff);--dqc-fg:var(--dsw-alias-label-primary,#14161a);--dqc-muted:var(--dsw-alias-label-secondary,#69707d);--dqc-faint:var(--dsw-alias-label-tertiary,#9aa1ad);--dqc-border:var(--dsw-alias-border-l1,rgba(20,24,35,.09));--dqc-border-strong:var(--dsw-alias-border-l2,rgba(20,24,35,.14));--dqc-danger:var(--dsw-alias-state-error-primary,#d33b3b);--dqc-user:color-mix(in srgb,var(--dqc-accent) 9%,var(--dqc-bg));--dqc-shadow:0 26px 80px rgba(14,26,60,.22),0 6px 24px rgba(14,26,60,.10);--dqc-font:inherit;font-family:var(--dqc-font);color:var(--dqc-fg);pointer-events:none;position:fixed;inset:0;z-index:2147483000}
.dqc-layer *,.dqc-layer *::before,.dqc-layer *::after{box-sizing:border-box}
.dqc-layer button,.dqc-layer textarea{font-family:inherit}
.dqc-layer button{color:inherit}
.dqc-bubble{pointer-events:auto;position:fixed;z-index:2147483003;width:56px;height:56px;padding:0;border:1px solid color-mix(in srgb,#fff 72%,transparent);border-radius:50%;background:var(--dqc-bg);box-shadow:0 16px 40px rgba(35,54,120,.24),0 3px 10px rgba(35,54,120,.12),inset 0 1px 0 rgba(255,255,255,.8);display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;transition:transform .16s ease,box-shadow .16s ease;outline:none}
.dqc-bubble::before{content:"";position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from 210deg,color-mix(in srgb,var(--dqc-accent) 60%,#fff),#fff 35%,color-mix(in srgb,var(--dqc-accent) 35%,#fff) 70%,#fff);opacity:.55;z-index:-1;filter:blur(.2px)}
.dqc-bubble:hover{transform:translateY(-2px) scale(1.025);box-shadow:0 20px 46px rgba(35,54,120,.28),0 4px 12px rgba(35,54,120,.14)}
.dqc-bubble:active{cursor:grabbing;transform:scale(.98)}
.dqc-bubble:focus-visible{box-shadow:0 0 0 3px color-mix(in srgb,var(--dqc-accent) 30%,transparent),0 16px 40px rgba(35,54,120,.24)}
.dqc-bubble[data-dragging=true]{cursor:grabbing;transition:none}
.dqc-bubble-mark{display:flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:11px;overflow:hidden;box-shadow:0 4px 10px rgba(50,80,200,.22)}
.dqc-bubble-badge{position:absolute;top:2px;right:2px;width:11px;height:11px;border-radius:50%;background:#ff5b5b;border:2px solid var(--dqc-bg);box-shadow:0 0 0 1px rgba(255,91,91,.18)}
.dqc-bubble-hint{pointer-events:none;position:fixed;z-index:2147483002;padding:5px 8px;border-radius:7px;background:color-mix(in srgb,var(--dqc-fg) 92%,transparent);color:var(--dqc-bg);font-size:10.5px;line-height:1.3;white-space:nowrap;opacity:0;transform:translateY(3px);transition:opacity .14s ease,transform .14s ease;box-shadow:0 4px 12px rgba(0,0,0,.16)}
.dqc-bubble:hover+.dqc-bubble-hint,.dqc-bubble:focus-visible+.dqc-bubble-hint{opacity:1;transform:translateY(0)}
.dqc-panel{pointer-events:auto;position:fixed;z-index:2147483001;display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--dqc-bg);border:1px solid color-mix(in srgb,var(--dqc-border) 82%,transparent);border-radius:22px;box-shadow:var(--dqc-shadow);overflow:hidden;animation:dqc-panel-in .18s cubic-bezier(.2,.8,.25,1);outline:none;isolation:isolate}
.dqc-panel[data-pip=true]{position:fixed;inset:0;width:100%!important;height:100%!important;border:0;border-radius:0;box-shadow:none;animation:none}
.dqc-panel::before{content:"";pointer-events:none;position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.55),transparent 26%);opacity:.6;z-index:0}
body[data-ds-dark-theme] .dqc-panel::before,.dqc-pip-host[data-theme=dark] .dqc-panel::before{display:none}
.dqc-panel[data-pip=true]::before{display:none}
.dqc-chat-bg{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center;pointer-events:none;overflow:hidden}
.dqc-chat-bg-crop{position:absolute;display:block;max-width:none;max-height:none;object-fit:fill;pointer-events:none}
.dqc-drop-overlay{position:absolute;inset:8px;z-index:50;border:1.5px dashed color-mix(in srgb,var(--dqc-accent) 55%,transparent);border-radius:16px;background:color-mix(in srgb,var(--dqc-bg) 82%,transparent);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;pointer-events:none;text-align:center;padding:24px;color:var(--dqc-fg)}
.dqc-drop-icon{width:74px;height:74px;border-radius:22px;background:linear-gradient(145deg,color-mix(in srgb,var(--dqc-accent) 18%,transparent),color-mix(in srgb,var(--dqc-accent) 8%,transparent));color:var(--dqc-accent);display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.dqc-drop-title{font-size:16px;font-weight:600;color:var(--dqc-fg)}
.dqc-drop-hint{font-size:11px;line-height:1.5;color:var(--dqc-muted);max-width:320px}
.dqc-chat-bg::after{content:"";position:absolute;inset:0;background:transparent}
.dqc-chat-bg[data-kind=color]::after{display:none}
.dqc-chat-bg[data-kind=color]{background:linear-gradient(180deg,color-mix(in srgb,var(--dqc-chat-color,#f4f6fb) 88%,#fff),var(--dqc-chat-color,#f4f6fb) 48%,color-mix(in srgb,var(--dqc-chat-color,#f4f6fb) 93%,#000))}
.dqc-panel[data-chat-kind=color] .dqc-head{background:transparent;border-bottom-color:transparent}
.dqc-panel[data-chat-kind=color] .dqc-compose-wrap{background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--dqc-chat-color,#f4f6fb) 42%,transparent))}
.dqc-panel[data-chat-kind=color] .dqc-composer{background:color-mix(in srgb,var(--dqc-chat-color,#f4f6fb) 68%,#fff);border-color:color-mix(in srgb,var(--dqc-chat-color,#f4f6fb) 78%,#000)}
.dqc-panel[data-chat-kind=color] .dqc-ai-body{background:var(--dqc-ai-card,var(--dqc-bg));color:var(--dqc-ai-fg,var(--dqc-fg));border:1px solid color-mix(in srgb,var(--dqc-border) 60%,transparent);border-radius:14px;padding:10px 12px;box-shadow:0 8px 22px rgba(15,25,55,.06)}
.dqc-panel[data-ai-color=true] .dqc-ai-body{background:var(--dqc-ai-card);color:var(--dqc-ai-fg);border:1px solid color-mix(in srgb,var(--dqc-border) 60%,transparent);border-radius:14px;padding:10px 12px;box-shadow:0 8px 22px rgba(15,25,55,.06)}
.dqc-panel[data-ai-color=true] .dqc-ai-name,.dqc-panel[data-ai-color=true] .dqc-msg-actions{color:color-mix(in srgb,var(--dqc-ai-fg) 70%,transparent)}
.dqc-panel[data-chat-dark=true] .dqc-head .dqc-icon-btn{color:#e8ebf2}
.dqc-panel[data-chat-dark=true] .dqc-head .dqc-icon-btn:hover{background:rgba(255,255,255,.12);color:#fff}
.dqc-panel[data-chat-dark=true]{--dqc-bg:#1b1d22;--dqc-bg-base:#111318;--dqc-input:rgba(255,255,255,.08);--dqc-raised:#24262c;--dqc-fg:#f1f3f8;--dqc-muted:#b6bcc7;--dqc-faint:#8e95a3;--dqc-border:rgba(255,255,255,.13);--dqc-border-strong:rgba(255,255,255,.22);--dqc-user:rgba(255,255,255,.12)}
.dqc-layer:has(.dqc-panel[data-chat-dark=true]){--dqc-bg:#1b1d22;--dqc-bg-base:#111318;--dqc-input:rgba(255,255,255,.08);--dqc-raised:#24262c;--dqc-fg:#f1f3f8;--dqc-muted:#b6bcc7;--dqc-faint:#8e95a3;--dqc-border:rgba(255,255,255,.13);--dqc-border-strong:rgba(255,255,255,.22);--dqc-user:rgba(255,255,255,.12)}
.dqc-panel[data-chat-dark=true] .dqc-composer{background:rgba(18,20,26,.72);border-color:rgba(255,255,255,.18);color:var(--dqc-fg)}
.dqc-panel[data-chat-dark=true] .dqc-composer[data-focus=true]{background:rgba(18,20,26,.82);border-color:rgba(255,255,255,.38);box-shadow:0 0 0 3px rgba(255,255,255,.06)}
.dqc-panel[data-chat-dark=true] .dqc-textarea{color:var(--dqc-fg)}
.dqc-panel[data-chat-dark=true] .dqc-textarea::placeholder{color:var(--dqc-muted)}
.dqc-panel[data-chat-dark=true] .dqc-send:disabled{background:linear-gradient(145deg,#7c95ff,#4d6bfe);color:#fff;opacity:.42}
.dqc-panel[data-chat-bg=true]::before{display:none}
.dqc-panel[data-chat-kind=color]::before{display:none}
.dqc-head{position:relative;z-index:2;flex:none;height:44px;display:flex;align-items:center;gap:2px;padding:0 7px;cursor:grab;user-select:none;background:var(--dqc-bg);border-bottom:1px solid color-mix(in srgb,var(--dqc-border) 55%,transparent);touch-action:none}
body[data-ds-dark-theme] .dqc-head,.dqc-pip-host[data-theme=dark] .dqc-head{background:var(--dqc-bg)}
.dqc-head:active{cursor:grabbing}
.dqc-panel[data-pip=true] .dqc-head{cursor:default}
.dqc-head button,.dqc-head .dqc-identity{user-select:none}
.dqc-icon-btn{flex:none;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:9px;background:transparent;color:var(--dqc-muted);cursor:pointer;transition:background .12s ease,color .12s ease,transform .12s ease;outline:none}
.dqc-icon-btn:hover{background:var(--dqc-input);color:var(--dqc-fg)}
.dqc-icon-btn:active{transform:scale(.94)}
.dqc-icon-btn:focus-visible{box-shadow:0 0 0 2px color-mix(in srgb,var(--dqc-accent) 28%,transparent)}
.dqc-icon-btn[data-active=true]{color:var(--dqc-accent);background:transparent}
.dqc-icon-btn:disabled{opacity:.4;cursor:default}
.dqc-collapse{margin-right:-3px}
.dqc-identity{display:flex;align-items:center;gap:9px;min-width:0;flex:1;padding:2px 0}
.dqc-identity-mark{flex:none;width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 5px 12px rgba(50,80,200,.18)}
.dqc-identity-text{min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.25}
.dqc-title-row{display:flex;align-items:center;gap:5px;min-width:0}
.dqc-title{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:13.5px;font-weight:650;letter-spacing:.01em;color:var(--dqc-fg);white-space:nowrap}
.dqc-live-dot{width:5px;height:5px;border-radius:50%;background:var(--dqc-faint);flex:none;transition:background .2s ease}
.dqc-live-dot[data-running=true]{background:var(--dqc-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--dqc-accent) 14%,transparent);animation:dqc-pulse 1.6s ease-in-out infinite}
.dqc-live-dot[data-error=true]{background:var(--dqc-danger);box-shadow:0 0 0 3px color-mix(in srgb,var(--dqc-danger) 12%,transparent)}
.dqc-subtitle{font-size:10.5px;color:var(--dqc-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:165px}
.dqc-head-left{display:flex;align-items:center;gap:1px;flex:none}
.dqc-actions{display:flex;align-items:center;gap:1px;flex:none;margin-left:auto}
.dqc-body{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:18px 18px 8px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dqc-muted) 25%,transparent) transparent}
.dqc-body::-webkit-scrollbar{width:7px}
.dqc-body::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dqc-muted) 22%,transparent);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.dqc-empty{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 8px 34px;animation:dqc-fade-in .26s ease}
.dqc-loading{min-height:100%;display:flex;align-items:center;justify-content:center;gap:7px;color:var(--dqc-muted);font-size:11.5px}
.dqc-empty-mark{position:relative;width:66px;height:66px;border-radius:21px;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 16px 36px color-mix(in srgb,var(--dqc-accent) 26%,transparent);margin-bottom:16px}
.dqc-empty-mark::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}
.dqc-empty-title{font-size:19px;font-weight:650;letter-spacing:-.01em;color:var(--dqc-fg);margin:0 0 5px}
.dqc-empty-body{font-size:12.5px;line-height:1.7;color:var(--dqc-muted);max-width:290px;margin:0 0 17px}
.dqc-chips{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;max-width:332px}
.dqc-chip{appearance:none;border:1px solid var(--dqc-border);background:color-mix(in srgb,var(--dqc-bg) 72%,var(--dqc-input));color:var(--dqc-muted);border-radius:999px;padding:7px 11px;font-size:11.5px;line-height:1.3;cursor:pointer;transition:border-color .12s ease,color .12s ease,background .12s ease,transform .12s ease}
.dqc-chip:hover{border-color:color-mix(in srgb,var(--dqc-accent) 32%,var(--dqc-border));color:var(--dqc-fg);background:var(--dqc-bg);transform:translateY(-1px)}
.dqc-chip:active{transform:translateY(0)}
.dqc-chip:focus-visible{outline:2px solid color-mix(in srgb,var(--dqc-accent) 35%,transparent);outline-offset:1px}
.dqc-msg{display:flex;gap:9px;margin:0 0 15px;animation:dqc-msg-in .18s ease}
.dqc-msg[data-role=user]{justify-content:flex-end}
.dqc-msg[data-role=system]{justify-content:center;margin:3px 0 13px}
.dqc-user-bubble{position:relative;max-width:84%;background:var(--dqc-user);color:var(--dqc-user-fg,var(--dqc-fg));border:1px solid color-mix(in srgb,var(--dqc-accent) 10%,transparent);padding:9px 12px;border-radius:15px 15px 4px 15px;font-size:13px;line-height:1.65;white-space:pre-wrap;word-break:break-word;box-shadow:0 1px 2px rgba(20,35,80,.03)}
.dqc-user-text{white-space:pre-wrap;word-break:break-word}
.dqc-msg-attachments{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin-bottom:6px}
.dqc-msg-image{width:132px;height:132px;border-radius:9px;overflow:hidden;background:color-mix(in srgb,var(--dqc-fg) 8%,transparent);display:flex;align-items:center;justify-content:center;color:var(--dqc-faint);font-size:10px}
.dqc-msg-image img{width:100%;height:100%;object-fit:cover;display:block}
.dqc-msg-file{display:flex;align-items:center;gap:7px;min-width:0;max-width:240px;height:42px;padding:4px 8px 4px 4px;border:1px solid var(--dqc-border);border-radius:9px;background:color-mix(in srgb,var(--dqc-raised) 82%,transparent);color:var(--dqc-muted)}
.dqc-msg-file-ext{width:30px;height:30px;flex:none;border-radius:6px;background:linear-gradient(145deg,color-mix(in srgb,var(--dqc-accent) 82%,#fff),var(--dqc-accent));color:#fff;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center}
.dqc-msg-file-info{min-width:0;display:flex;flex-direction:column;gap:1px}
.dqc-msg-file-name{max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dqc-fg);font-size:10px}
.dqc-msg-file-meta{color:var(--dqc-faint);font-size:8.5px}
.dqc-user-meta{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:4px;font-size:9.5px;color:var(--dqc-faint)}
.dqc-user-meta[data-state=queued]{color:color-mix(in srgb,var(--dqc-accent) 75%,var(--dqc-faint))}
.dqc-ai-avatar{flex:none;width:24px;height:24px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;margin-top:1px;box-shadow:0 3px 8px rgba(50,80,200,.15)}
.dqc-ai-avatar img,.dqc-ai-avatar video{width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit}
.dqc-ai-body{min-width:0;flex:1;font-size:13px;line-height:1.72;color:var(--dqc-fg);overflow-wrap:anywhere}
.dqc-panel[data-chat-bg=true] .dqc-ai-body{background:var(--dqc-ai-card,var(--dqc-bg));color:var(--dqc-ai-fg,var(--dqc-fg));border:1px solid color-mix(in srgb,var(--dqc-border) 60%,transparent);border-radius:14px;padding:10px 12px;box-shadow:0 8px 22px rgba(15,25,55,.06)}
.dqc-panel[data-chat-bg=true] .dqc-system-row{background:var(--dqc-bg)}
.dqc-panel[data-chat-bg=true] .dqc-empty{background:var(--dqc-bg);border-radius:14px;padding:16px}
.dqc-ai-name{font-size:10.5px;font-weight:600;letter-spacing:.02em;color:var(--dqc-faint);margin:0 0 3px;display:flex;align-items:center;gap:6px}
.dqc-msg-time{font-weight:400;color:var(--dqc-faint);opacity:.8}
.dqc-msg-actions{display:flex;gap:2px;margin-top:3px;opacity:0;transition:opacity .12s ease}
.dqc-msg:hover .dqc-msg-actions,.dqc-msg:focus-within .dqc-msg-actions{opacity:1}
.dqc-mini-btn{appearance:none;border:0;background:transparent;color:var(--dqc-faint);font-size:10px;line-height:1.4;padding:2px 5px;border-radius:5px;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.dqc-mini-btn:hover{background:var(--dqc-input);color:var(--dqc-fg)}
.dqc-cursor{display:inline-block;width:2px;height:13px;margin-left:2px;border-radius:2px;background:var(--dqc-accent);vertical-align:-2px;animation:dqc-caret 1s step-end infinite}
.dqc-thinking{display:flex;align-items:center;gap:5px;padding:5px 0 7px;color:var(--dqc-muted);font-size:11.5px}
.dqc-thinking-dot{width:4.5px;height:4.5px;border-radius:50%;background:color-mix(in srgb,var(--dqc-accent) 65%,var(--dqc-muted));animation:dqc-bounce 1.25s infinite ease-in-out}
.dqc-thinking-dot:nth-child(2){animation-delay:.13s}
.dqc-thinking-dot:nth-child(3){animation-delay:.26s}
.dqc-system-row{display:flex;align-items:center;justify-content:center;gap:6px;max-width:92%;padding:5px 10px;border-radius:999px;background:color-mix(in srgb,var(--dqc-danger) 7%,transparent);border:1px solid color-mix(in srgb,var(--dqc-danger) 14%,transparent);color:var(--dqc-danger);font-size:10.5px;line-height:1.5;text-align:center;overflow-wrap:anywhere}
.dqc-retry{appearance:none;border:0;background:transparent;color:var(--dqc-danger);font-size:10.5px;font-weight:600;cursor:pointer;padding:1px 4px;border-radius:4px;text-decoration:underline;text-underline-offset:2px}
.dqc-scroll-bottom{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);z-index:3;appearance:none;border:1px solid var(--dqc-border);background:var(--dqc-raised);color:var(--dqc-muted);border-radius:999px;padding:5px 10px;font-size:10px;cursor:pointer;box-shadow:0 5px 16px rgba(20,35,80,.12);display:inline-flex;align-items:center;gap:4px}
.dqc-scroll-bottom:hover{color:var(--dqc-fg)}
.dqc-code{margin:9px 0 11px;border:1px solid var(--dqc-border);border-radius:11px;overflow:hidden;background:color-mix(in srgb,var(--dqc-bg-base) 66%,#0f172a 4%)}
.dqc-code-head{display:flex;align-items:center;justify-content:space-between;gap:8px;height:29px;padding:0 7px 0 11px;background:color-mix(in srgb,var(--dqc-input) 68%,transparent);border-bottom:1px solid color-mix(in srgb,var(--dqc-border) 76%,transparent)}
.dqc-code-lang{font-size:9.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--dqc-faint);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dqc-code-copy{appearance:none;border:0;background:transparent;color:var(--dqc-muted);font-size:9.5px;line-height:1;padding:4px 6px;border-radius:4px;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.dqc-code-copy:hover{background:var(--dqc-bg);color:var(--dqc-fg)}
.dqc-code pre{margin:0;padding:11px 12px;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.65;color:var(--dqc-fg);tab-size:2}
.dqc-md p{margin:0 0 10px;white-space:pre-wrap}
.dqc-md p:last-child{margin-bottom:0}
.dqc-md h1,.dqc-md h2,.dqc-md h3,.dqc-md h4{margin:2px 0 8px;line-height:1.4;font-weight:650;color:var(--dqc-fg)}
.dqc-md h1{font-size:16px}.dqc-md h2{font-size:15px}.dqc-md h3{font-size:14px}.dqc-md h4{font-size:13px}
.dqc-md ul,.dqc-md ol{margin:5px 0 10px;padding-left:20px}
.dqc-md li{margin:3px 0;padding-left:1px}
.dqc-md li::marker{color:var(--dqc-faint)}
.dqc-md blockquote{margin:8px 0 10px;padding:4px 0 4px 11px;border-left:2px solid color-mix(in srgb,var(--dqc-accent) 35%,var(--dqc-border));color:var(--dqc-muted)}
.dqc-md a{color:var(--dqc-accent);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--dqc-accent) 32%,transparent)}
.dqc-md a:hover{border-bottom-color:var(--dqc-accent)}
.dqc-table-wrap{max-width:100%;overflow-x:auto;margin:8px 0 11px;border:1px solid var(--dqc-border);border-radius:9px;background:color-mix(in srgb,var(--dqc-raised) 55%,transparent);scrollbar-width:thin}
.dqc-md-table{width:100%;min-width:420px;border-collapse:collapse;font-size:11.5px;line-height:1.55}
.dqc-md-table th,.dqc-md-table td{padding:6px 8px;border-bottom:1px solid color-mix(in srgb,var(--dqc-border) 82%,transparent);vertical-align:top;overflow-wrap:anywhere}
.dqc-md-table th{background:color-mix(in srgb,var(--dqc-fg) 6%,transparent);color:var(--dqc-fg);font-weight:650;white-space:nowrap}
.dqc-md-table td{color:var(--dqc-fg)}
.dqc-md-table tbody tr:last-child td{border-bottom:0}
.dqc-md-table tbody tr:nth-child(even){background:color-mix(in srgb,var(--dqc-fg) 2.5%,transparent)}
.dqc-md-table code{font-size:10.5px}
.dqc-md code.dqc-inline{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;padding:1.5px 4.5px;border-radius:4px;background:var(--dqc-input);border:1px solid color-mix(in srgb,var(--dqc-border) 80%,transparent)}
.dqc-md strong{font-weight:650}
.dqc-live-bar{flex:none;height:0;overflow:hidden;display:flex;align-items:center;gap:6px;padding:0 18px;color:var(--dqc-muted);font-size:10.5px;transition:height .16s ease,padding .16s ease;background:linear-gradient(180deg,transparent,var(--dqc-bg))}
.dqc-live-bar[data-show=true]{height:23px;padding-top:2px}
.dqc-mini-spinner{width:10px;height:10px;border:1.5px solid color-mix(in srgb,var(--dqc-accent) 22%,transparent);border-top-color:var(--dqc-accent);border-radius:50%;animation:dqc-spin .8s linear infinite;flex:none}
.dqc-question-dock{position:relative;z-index:2;flex:none;display:flex;flex-direction:column;gap:8px;max-height:min(46vh,380px);overflow-y:auto;padding:2px 13px 5px;scrollbar-width:thin}
.dqc-question-card{display:flex;flex-direction:column;flex:none;max-height:calc(min(46vh,380px) - 8px);border:1px solid var(--dqc-border);border-radius:12px;background:var(--dqc-raised);box-shadow:0 8px 24px rgba(25,40,90,.08);overflow:hidden}
.dqc-question-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;background:color-mix(in srgb,var(--dqc-accent) 7%,var(--dqc-raised));border-bottom:1px solid var(--dqc-border);color:var(--dqc-fg);font-size:11px;font-weight:600}
.dqc-question-head-right{display:flex;align-items:center;gap:7px;flex:none}
.dqc-question-close{width:19px;height:19px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dqc-faint);display:flex;align-items:center;justify-content:center;cursor:pointer}
.dqc-question-close:hover{background:color-mix(in srgb,var(--dqc-fg) 8%,transparent);color:var(--dqc-fg)}
.dqc-approval-reason{padding:11px;color:var(--dqc-fg);font-size:11px;line-height:1.6;white-space:pre-wrap;word-break:break-word}
.dqc-approval-card .dqc-question-head{background:color-mix(in srgb,#d97706 9%,var(--dqc-raised))}
.dqc-question-count{font-size:9px;font-weight:400;color:var(--dqc-faint)}
.dqc-question-list{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;padding:0 11px;scrollbar-width:thin}
.dqc-question-item{padding:9px 0;border-top:1px solid color-mix(in srgb,var(--dqc-border) 70%,transparent)}
.dqc-question-item:first-child{border-top:0}
.dqc-question-label{font-size:9px;letter-spacing:.03em;color:var(--dqc-faint);margin-bottom:2px}
.dqc-question-title{font-size:12px;font-weight:600;line-height:1.5;color:var(--dqc-fg);margin-bottom:4px}
.dqc-question-detail{font-size:11px;line-height:1.55;color:var(--dqc-muted);margin-bottom:6px}
.dqc-question-detail .dqc-md p{margin-bottom:5px}
.dqc-question-options{display:flex;flex-direction:column;gap:5px;margin-bottom:6px}
.dqc-question-option{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;padding:6px 8px;border:1px solid var(--dqc-border);border-radius:8px;background:var(--dqc-bg);color:var(--dqc-fg);text-align:left;cursor:pointer;font-size:11px}
.dqc-question-option:hover:not(:disabled){border-color:color-mix(in srgb,#4d6bfe 45%,var(--dqc-border));background:color-mix(in srgb,#4d6bfe 5%,var(--dqc-bg))}
.dqc-question-option[data-active=true]{border-color:#4d6bfe;background:color-mix(in srgb,#4d6bfe 10%,var(--dqc-bg));box-shadow:inset 0 0 0 1px color-mix(in srgb,#4d6bfe 22%,transparent)}
.dqc-question-option:focus-visible{outline:2px solid #4d6bfe;outline-offset:1px}
.dqc-question-option-label{font-weight:550;line-height:1.45}
.dqc-question-option-desc{font-size:9.5px;line-height:1.45;color:var(--dqc-muted)}
.dqc-question-input{width:100%;height:30px;padding:0 8px;border:1px solid var(--dqc-border);border-radius:7px;background:var(--dqc-bg);color:var(--dqc-fg);font-size:11px;outline:none}
.dqc-question-input:focus{border-color:#4d6bfe}
.dqc-question-error{flex:none;padding:6px 11px;color:var(--dqc-danger);font-size:10px;line-height:1.45;border-top:1px solid color-mix(in srgb,var(--dqc-danger) 18%,var(--dqc-border))}
.dqc-question-hint{flex:1;align-self:center;font-size:11px;opacity:.6}
.dqc-question-actions{flex:none;display:flex;justify-content:flex-end;align-items:center;gap:6px;padding:8px 11px;border-top:1px solid var(--dqc-border);background:color-mix(in srgb,var(--dqc-fg) 2%,var(--dqc-raised))}
.dqc-question-skip,.dqc-question-submit{height:28px;min-width:64px;padding:0 12px;border-radius:7px;font-size:10.5px;white-space:nowrap;cursor:pointer}
.dqc-question-skip{border:1px solid var(--dqc-border);background:transparent;color:var(--dqc-muted)}
.dqc-question-submit{border:0;background:#4d6bfe;color:#fff;box-shadow:0 2px 6px rgba(77,107,254,.2)}
.dqc-question-skip:disabled,.dqc-question-submit:disabled{opacity:.5;cursor:default}
.dqc-compose-wrap{position:relative;z-index:2;flex:none;padding:6px 13px 8px;background:linear-gradient(180deg,transparent,var(--dqc-bg) 26%)}
.dqc-panel[data-chat-bg=true] .dqc-head{background:linear-gradient(180deg,rgba(18,20,26,.58),rgba(18,20,26,0));color:#fff;border-bottom-color:transparent;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
.dqc-panel[data-chat-bg=true] .dqc-head .dqc-icon-btn{color:#fff}
.dqc-panel[data-chat-bg=true] .dqc-head .dqc-icon-btn:hover{background:rgba(255,255,255,.12);color:#fff}
.dqc-panel[data-chat-bg=true] .dqc-head .dqc-icon-btn[data-active=true]{background:transparent;color:#a8c0ff}
.dqc-panel[data-chat-bg=true] .dqc-compose-wrap{background:linear-gradient(180deg,transparent,rgba(18,20,26,.30) 38%,rgba(18,20,26,.56));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
.dqc-panel[data-chat-bg=true] .dqc-composer{background:rgba(18,20,26,.44);border-color:rgba(255,255,255,.18);color:#fff;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
.dqc-panel[data-chat-bg=true] .dqc-textarea{color:#fff}
.dqc-panel[data-chat-bg=true] .dqc-textarea::placeholder{color:rgba(255,255,255,.55)}
.dqc-panel[data-chat-bg=true] .dqc-tool-pill,.dqc-panel[data-chat-dark=true] .dqc-tool-pill{color:rgba(255,255,255,.78)}
.dqc-panel[data-chat-bg=true] .dqc-ws-hint{font-size:10.5px;line-height:1.5;color:var(--dqc-muted);padding:0 6px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .dqc-ws-note{color:var(--dqc-accent)}
 .dqc-ws-foot{opacity:.75;padding-top:2px} .dqc-ws-current{font-size:10px;opacity:.62;letter-spacing:.01em} .dqc-menu-sub{margin-left:auto;font-size:10px;opacity:.55;max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .dqc-ws-raw{color:var(--dqc-muted);white-space:normal;word-break:break-all;font-size:10px;line-height:1.45;max-height:72px;overflow:auto}
 .dqc-ws-menu{position:fixed;top:50px;left:auto;right:8px;bottom:auto;width:270px;max-width:calc(100vw - 16px);max-height:min(330px, calc(100vh - 110px));overflow:auto;padding:7px;border-radius:15px;z-index:80;background:var(--dqc-raised);border:1px solid var(--dqc-border);box-shadow:0 20px 48px rgba(14,26,60,.24)}
 .dqc-ws-hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .dqc-ws-item{align-items:flex-start;text-align:left;gap:1px;border-radius:10px;padding:7px 9px}
 .dqc-ws-item-path{font-size:10px;color:var(--dqc-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.3}
 .dqc-ws-item{position:relative} .dqc-ws-item[data-current=true]::after{content:'当前';position:absolute;right:8px;top:7px;font-size:9px;padding:1px 5px;border-radius:6px;opacity:.7;background:color-mix(in srgb,var(--dqc-fg) 8%,transparent)}
 .dqc-ws-item[data-current=true]::after{content:'· 当前';margin-left:auto;font-size:10px;color:var(--dqc-muted)}
.dqc-ws-note{padding:4px 10px 8px;font-size:11px;line-height:1.45;color:var(--dqc-muted)}
.dqc-ws-item[disabled]{opacity:.55;cursor:default}
.dqc-tool-workspace[data-locked=true]{opacity:.85}
.dqc-ws-title{padding:5px 8px 7px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--dqc-faint)}
.dqc-ws-item{display:flex;flex-direction:column;gap:2px;width:100%;padding:8px 9px;border:0;border-radius:9px;background:transparent;color:var(--dqc-fg);font-size:12.5px;text-align:left;cursor:pointer}
.dqc-ws-item:hover{background:var(--dqc-input)}
.dqc-ws-item[data-active=true]{background:color-mix(in srgb,var(--dqc-accent) 14%,transparent);color:var(--dqc-accent)}
.dqc-ws-item-path{font-size:10.5px;color:var(--dqc-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:196px}
.dqc-tool-workspace{flex:0 0 auto}
.dqc-tool-workspace .dqc-tool-pill-label{max-width:82px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dqc-tool-pill:hover,.dqc-panel[data-chat-bg=true] .dqc-tool-pill[data-active=true],.dqc-panel[data-chat-dark=true] .dqc-tool-pill:hover,.dqc-panel[data-chat-dark=true] .dqc-tool-pill[data-active=true]{background:rgba(255,255,255,.18);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.24)}
.dqc-panel[data-chat-bg=true] .dqc-composer[data-focus=true]{border-color:rgba(255,255,255,.42);box-shadow:0 0 0 3px rgba(255,255,255,.08);background:rgba(18,20,26,.66)}
.dqc-panel[data-chat-bg=true] .dqc-send:disabled{background:linear-gradient(145deg,#7c95ff,#4d6bfe);color:#fff;opacity:.42}
.dqc-composer{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:5px;padding:7px 8px 7px 12px;border:1px solid var(--dqc-border-strong);border-radius:18px;background:var(--dqc-input);transition:border-color .14s ease,box-shadow .14s ease,background .14s ease;min-height:76px}
.dqc-composer[data-focus=true]{border-color:color-mix(in srgb,var(--dqc-accent) 45%,var(--dqc-border-strong));box-shadow:0 0 0 3px color-mix(in srgb,var(--dqc-accent) 8%,transparent);background:color-mix(in srgb,var(--dqc-input) 82%,var(--dqc-bg) 18%)}
.dqc-composer[data-disabled=true]{opacity:.7}
.dqc-attachments{display:flex;flex-wrap:wrap;gap:5px;min-width:0}
.dqc-attachment{display:flex;align-items:center;gap:6px;min-width:0;max-width:240px;height:34px;padding:3px 4px 3px 3px;border:1px solid var(--dqc-border);border-radius:8px;background:color-mix(in srgb,var(--dqc-raised) 82%,transparent);color:var(--dqc-muted);font-size:10px}
.dqc-attachment[data-status=error]{border-color:color-mix(in srgb,var(--dqc-danger) 40%,var(--dqc-border))}
.dqc-attachment-thumb{width:26px;height:26px;flex:none;border-radius:5px;object-fit:cover;display:block}
.dqc-attachment-ext{width:26px;height:26px;flex:none;border-radius:5px;background:linear-gradient(145deg,color-mix(in srgb,var(--dqc-accent) 82%,#fff),var(--dqc-accent));color:#fff;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center;letter-spacing:.02em}
.dqc-attachment-info{min-width:0;display:flex;flex-direction:column;gap:1px}
.dqc-attachment-name{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dqc-fg);font-size:10px}
.dqc-attachment-note{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dqc-faint);font-size:8.5px}
.dqc-attachment[data-status=error] .dqc-attachment-note{color:var(--dqc-danger)}
.dqc-attachment-remove{width:18px;height:18px;flex:none;border:0;border-radius:50%;background:transparent;color:var(--dqc-faint);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.dqc-attachment-remove:hover:not(:disabled){background:color-mix(in srgb,var(--dqc-danger) 12%,transparent);color:var(--dqc-danger)}
.dqc-attachment-remove:disabled{opacity:.45;cursor:default}
.dqc-textarea{flex:1;min-width:0;resize:none;border:0;outline:0;background:transparent;color:var(--dqc-fg);font-size:13px;line-height:1.55;padding:5px 0 4px;max-height:124px;min-height:24px;overflow-y:auto;scrollbar-width:thin}
.dqc-textarea::placeholder{color:var(--dqc-faint)}
.dqc-compose-actions{display:flex;align-items:center;gap:2px;flex:none;padding-bottom:1px}
.dqc-compose-bar{display:flex;align-items:center;gap:4px;min-width:0;min-height:28px}
.dqc-compose-left{display:flex;align-items:center;gap:3px;min-width:0}
.dqc-compose-right{display:flex;align-items:center;gap:3px;min-width:0;margin-left:auto}
.dqc-tool-pill{height:26px;min-width:0;padding:0 6px;border:0;border-radius:8px;background:transparent;color:var(--dqc-muted);font-size:11px;line-height:1;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer;transition:background .12s ease,color .12s ease}
.dqc-tool-pill:hover,.dqc-tool-pill[data-active=true]{background:color-mix(in srgb,var(--dqc-fg) 12%,transparent);color:var(--dqc-fg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dqc-fg) 16%,transparent)}
.dqc-tool-pill-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dqc-tool-plus{width:26px;padding:0;justify-content:center}
.dqc-tool-model{max-width:132px}
.dqc-tool-model .dqc-tool-pill-label{max-width:120px}
.dqc-tool-permission{max-width:112px}
.dqc-tool-permission .dqc-tool-pill-label{max-width:78px}
.dqc-tool-menu{position:absolute;z-index:26;bottom:calc(100% + 8px);background:var(--dqc-raised);border:1px solid var(--dqc-border);border-radius:13px;box-shadow:0 16px 44px rgba(15,25,55,.18),0 3px 10px rgba(15,25,55,.08);padding:6px;animation:dqc-menu-in .13s ease;overflow:hidden}
.dqc-tool-menu-left{left:10px;width:214px;max-width:calc(100% - 20px)}
.dqc-tool-menu-right{right:10px;width:300px;max-width:calc(100% - 20px)}
.dqc-tool-title{padding:5px 7px 6px;color:var(--dqc-faint);font-size:9.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
.dqc-tool-scroll{max-height:214px;overflow-y:auto;scrollbar-width:thin}
.dqc-tool-group{padding:6px 7px 3px;color:var(--dqc-faint);font-size:9px;font-weight:600;letter-spacing:.05em}
.dqc-tool-option{appearance:none;border:0;background:transparent;width:100%;min-height:31px;display:flex;align-items:center;gap:8px;padding:5px 7px;border-radius:8px;color:var(--dqc-fg);font-size:12px;text-align:left;cursor:pointer}
.dqc-tool-option:hover{background:var(--dqc-input)}
.dqc-tool-option[data-active=true]{background:color-mix(in srgb,var(--dqc-accent) 10%,transparent);color:var(--dqc-accent)}
.dqc-tool-option-label{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px}
.dqc-tool-badge{padding:1px 6px;border-radius:999px;background:color-mix(in srgb,var(--dqc-accent) 12%,transparent);color:var(--dqc-accent);font-size:9.5px;line-height:1.4;flex:none}
.dqc-tool-empty{padding:8px 7px;color:var(--dqc-faint);font-size:11px}
.dqc-tool-hint{padding:2px 7px 7px;color:var(--dqc-faint);font-size:10px;line-height:1.45}
.dqc-tool-divider{height:1px;margin:5px 6px;background:var(--dqc-border)}
.dqc-tool-row-title{padding:2px 7px 5px;color:var(--dqc-faint);font-size:9.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
.dqc-tool-chips{display:flex;flex-wrap:wrap;gap:4px;padding:0 4px 4px}
.dqc-tool-chip{height:24px;padding:0 8px;border:1px solid var(--dqc-border);border-radius:7px;background:transparent;color:var(--dqc-muted);font-size:10.5px;cursor:pointer}
.dqc-tool-chip:hover{color:var(--dqc-fg);border-color:var(--dqc-border-strong)}
.dqc-tool-chip[data-active=true]{background:var(--dqc-accent);border-color:var(--dqc-accent);color:#fff}
.dqc-tool-toggle{width:100%;min-height:32px;border:0;background:transparent;padding:5px 7px;border-radius:8px;display:flex;align-items:center;gap:8px;color:var(--dqc-fg);font-size:12px;cursor:pointer}
.dqc-tool-toggle:hover{background:var(--dqc-input)}
.dqc-tool-switch{width:30px;height:17px;border-radius:999px;background:var(--dqc-border-strong);position:relative;flex:none;transition:background .14s ease}
.dqc-tool-switch::after{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .14s ease}
.dqc-tool-toggle[data-active=true] .dqc-tool-switch{background:var(--dqc-accent)}
.dqc-tool-toggle[data-active=true] .dqc-tool-switch::after{transform:translateX(13px)}
.dqc-stop{width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:var(--dqc-muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.dqc-stop:hover{background:color-mix(in srgb,var(--dqc-danger) 10%,transparent);color:var(--dqc-danger)}
.dqc-send{width:32px;height:32px;border:0;border-radius:50%;background:linear-gradient(145deg,#7c95ff,#4d6bfe);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 5px 14px rgba(77,107,254,.28);transition:opacity .12s ease,transform .12s ease,box-shadow .12s ease}
.dqc-send:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 7px 18px rgba(77,107,254,.34)}
.dqc-send:active:not(:disabled){transform:translateY(0) scale(.96)}
.dqc-send:disabled{background:linear-gradient(145deg,#7c95ff,#4d6bfe);color:#fff;opacity:.42;box-shadow:none;cursor:default}
.dqc-hint-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 3px 0;color:var(--dqc-faint);font-size:9.5px;line-height:1.35;user-select:none}
.dqc-hint-left{display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dqc-hint-right{display:flex;align-items:center;gap:4px;flex:none}
.dqc-kbd{border:1px solid color-mix(in srgb,var(--dqc-border) 90%,transparent);border-bottom-color:var(--dqc-border-strong);border-radius:4px;padding:0 4px;font-size:8.5px;line-height:14px;color:var(--dqc-faint);background:color-mix(in srgb,var(--dqc-bg) 62%,transparent)}
.dqc-resize{position:absolute;right:2px;bottom:2px;width:16px;height:16px;cursor:nwse-resize;z-index:4;touch-action:none;opacity:.55}
.dqc-resize::before,.dqc-resize::after{content:"";position:absolute;right:4px;bottom:4px;border-right:1.5px solid var(--dqc-faint);border-bottom:1.5px solid var(--dqc-faint);border-radius:0 0 2px 0;width:7px;height:7px}
.dqc-resize::after{width:3.5px;height:3.5px;right:3px;bottom:3px;opacity:.65}
.dqc-resize:hover{opacity:1}
.dqc-window-edge{position:fixed;z-index:60;background:transparent;touch-action:none}
.dqc-window-edge:hover{background:color-mix(in srgb,var(--dqc-accent) 14%,transparent)}
.dqc-window-edge-n{top:0;left:16px;right:16px;height:12px;cursor:ns-resize}
.dqc-window-edge-s{bottom:0;left:16px;right:16px;height:12px;cursor:ns-resize}
.dqc-window-edge-w{left:8px;top:16px;bottom:16px;width:12px;cursor:ew-resize}
.dqc-window-edge-e{right:8px;top:16px;bottom:16px;width:12px;cursor:ew-resize}
.dqc-window-edge-nw{left:0;top:0;width:16px;height:16px;z-index:62;cursor:nwse-resize}
.dqc-window-edge-ne{right:0;top:0;width:16px;height:16px;z-index:62;cursor:nesw-resize}
.dqc-window-edge-sw{left:0;bottom:0;width:16px;height:16px;z-index:62;cursor:nesw-resize}
.dqc-window-edge-se{right:0;bottom:0;width:16px;height:16px;z-index:62;cursor:nwse-resize}
.dqc-panel[data-webview=true] .dqc-body{margin-right:20px}
.dqc-menu{position:absolute;z-index:20;top:53px;right:10px;width:268px;max-width:calc(100% - 20px);background:var(--dqc-raised);border:1px solid var(--dqc-border);border-radius:13px;box-shadow:0 16px 44px rgba(15,25,55,.18),0 3px 10px rgba(15,25,55,.08);padding:5px;animation:dqc-menu-in .13s ease;overflow:hidden}
.dqc-menu[data-wide=true]{width:292px}
.dqc-menu[data-dqc-dark=true]{--dqc-bg:#1b1d22;--dqc-bg-base:#111318;--dqc-input:rgba(255,255,255,.08);--dqc-raised:#24262c;--dqc-fg:#f1f3f8;--dqc-muted:#b6bcc7;--dqc-faint:#8b93a3;--dqc-border:rgba(255,255,255,.14);--dqc-border-strong:rgba(255,255,255,.2);--dqc-danger:#ff7676}
.dqc-menu-back{appearance:none;border:0;background:transparent;padding:0 6px 0 0;margin:0;color:var(--dqc-muted);font-size:15px;line-height:1;cursor:pointer}
.dqc-menu-back:hover{color:var(--dqc-fg)}
.dqc-menu-title-back{color:var(--dqc-fg);font-size:11.5px;font-weight:600;letter-spacing:0;text-transform:none;gap:6px;padding:4px 8px 6px}
.dqc-changelog{max-height:320px;overflow-y:auto;scrollbar-width:thin;display:flex;flex-direction:column;gap:9px;padding:2px 10px 10px}
.dqc-changelog-version{font-size:11px;font-weight:600;color:var(--dqc-fg)}
.dqc-changelog-items{display:flex;flex-direction:column;gap:2px;margin-top:3px}
.dqc-changelog-item{font-size:10.5px;line-height:1.5;color:var(--dqc-muted)}
.dqc-update{margin:4px 0 6px;padding:7px 9px;border-radius:10px;background:var(--dqc-input);color:var(--dqc-muted);font-size:10.5px;line-height:1.55;display:flex;flex-direction:column;gap:5px}
.dqc-update-strong{color:var(--dqc-fg);font-size:11px;font-weight:600}
.dqc-update-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:1px}
.dqc-update-btn{appearance:none;border:1px solid var(--dqc-border);background:transparent;border-radius:7px;padding:3px 8px;color:var(--dqc-fg);font-size:10.5px;line-height:1.4;cursor:pointer}
.dqc-update-btn:hover{background:var(--dqc-raised)}
.dqc-update-btn[data-primary=true]{border-color:transparent;background:var(--dqc-accent);color:#fff}
.dqc-update-btn[data-primary=true]:hover{filter:brightness(1.06)}
.dqc-update-link{appearance:none;border:0;background:transparent;padding:0;color:var(--dqc-faint);font-size:10.5px;text-decoration:underline;cursor:pointer;align-self:flex-start}
.dqc-focus{position:absolute;inset:44px 0 0;z-index:7;display:flex;flex-direction:column;padding:6px 8px 10px;background:var(--dqc-bg);border-radius:0 0 14px 14px}
.dqc-focus-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px 6px;color:var(--dqc-faint);font-size:10.5px}
.dqc-focus-title{font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.dqc-focus-back{appearance:none;border:1px solid var(--dqc-border);background:transparent;border-radius:7px;padding:2px 8px;color:var(--dqc-fg);font-size:10.5px;cursor:pointer}
.dqc-focus-back:hover{background:var(--dqc-raised)}
.dqc-focus-host{position:relative;flex:1;min-height:0;overflow:hidden;border-radius:12px}
.dqc-focus-collapsed{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 14px 0;padding:10px 12px;border-radius:10px;background:var(--dqc-raised);border:1px solid var(--dqc-line);font-size:12px;color:var(--dqc-muted)}
.dqc-focus-collapsed-text{flex:1 1 140px}
.dqc-focus-expand{border:0;border-radius:8px;padding:5px 10px;font-size:12px;font-family:inherit;cursor:pointer;background:var(--dqc-accent);color:#fff}
.dqc-focus-note{margin-top:6px;color:var(--dqc-muted);font-size:10.5px;line-height:1.5;text-align:center}
.dqc-menu-title-text{flex:1}
.dqc-menu-title{display:flex;align-items:center;justify-content:flex-start;gap:4px;padding:6px 8px 6px;color:var(--dqc-faint);font-size:9.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
.dqc-menu-list{max-height:302px;overflow-y:auto;scrollbar-width:thin}
.dqc-menu-item{appearance:none;border:0;background:transparent;width:100%;min-height:33px;display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:8px;color:var(--dqc-fg);font-size:12px;line-height:1.35;text-align:left;cursor:pointer}
.dqc-menu-item:hover{background:var(--dqc-input)}
.dqc-menu-item:disabled{opacity:.4;cursor:default;background:transparent}
.dqc-menu-item[data-danger=true]{color:var(--dqc-danger)}
.dqc-menu-item[data-danger=true] .dqc-menu-icon{color:var(--dqc-danger)}
.dqc-menu-icon{flex:none;width:15px;height:15px;display:inline-flex;align-items:center;justify-content:center;color:var(--dqc-muted)}
.dqc-menu-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dqc-menu-trail{margin-left:auto;color:var(--dqc-faint);font-size:11px}
.dqc-menu-sub{display:block;font-size:9.5px;color:var(--dqc-faint);margin-top:1px}
.dqc-menu-sep{height:1px;margin:4px 6px;background:var(--dqc-border)}
.dqc-load-older{width:100%;padding:10px 0 6px;font-size:10.5px;letter-spacing:.02em;color:var(--dqc-faint);opacity:.62;text-align:center;user-select:none}
.dqc-load-older:hover{color:var(--dqc-fg)}
.dqc-load-older:disabled{cursor:default;opacity:.6}
.dqc-history-item{appearance:none;border:0;background:transparent;width:100%;display:flex;align-items:flex-start;gap:9px;padding:8px;border-radius:8px;text-align:left;cursor:pointer}
.dqc-history-item:hover{background:var(--dqc-input)}
.dqc-history-item[data-current=true]{background:color-mix(in srgb,var(--dqc-accent) 8%,transparent)}
.dqc-history-icon{flex:none;width:18px;height:18px;border-radius:6px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--dqc-accent) 12%,transparent);color:var(--dqc-accent);margin-top:1px}
.dqc-history-text{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.dqc-history-title{font-size:11.5px;line-height:1.45;color:var(--dqc-fg);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dqc-history-time{font-size:9px;color:var(--dqc-faint)}
.dqc-empty-menu{padding:12px 9px 14px;text-align:center;color:var(--dqc-faint);font-size:10.5px;line-height:1.6}
.dqc-toast{position:absolute;left:50%;bottom:116px;transform:translateX(-50%);z-index:30;max-width:calc(100% - 30px);padding:7px 11px;border-radius:8px;background:color-mix(in srgb,var(--dqc-fg) 94%,transparent);color:var(--dqc-bg);font-size:10.5px;line-height:1.45;box-shadow:0 8px 26px rgba(0,0,0,.22);animation:dqc-toast-in .16s ease;text-align:center;pointer-events:none}
.dqc-pip-overlay{position:fixed;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,transparent,var(--dqc-accent),transparent);opacity:.35;z-index:50;pointer-events:none}
.dqc-pip-host{position:fixed;inset:0;display:flex;flex-direction:column;overflow:hidden;background:var(--dqc-bg)}
.dqc-pip-host .dqc-panel{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;border-radius:0!important;border:0!important;box-shadow:none!important;animation:none!important}
.dqc-pip-host .dqc-resize{display:none}
.dqc-pip-host .dqc-head{cursor:default}
.dqc-layer[data-standalone=true]{pointer-events:auto;position:fixed;inset:0;background:var(--dqc-bg-base);z-index:2147483647;display:flex}
.dqc-panel[data-standalone=true]{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:0;border:0;box-shadow:none;animation:none}
.dqc-panel[data-standalone=true]::before{display:none}
.dqc-panel[data-standalone=true] .dqc-head{cursor:default}
.dqc-panel[data-webview=true] .dqc-head{cursor:grab}
.dqc-panel[data-webview=true] .dqc-head:active{cursor:grabbing}
.dqc-close-window:hover{background:color-mix(in srgb,var(--dqc-danger) 10%,transparent);color:var(--dqc-danger)}
.dqc-panel[data-standalone=true] .dqc-resize{display:none}
html[data-dqc-standalone="1"],html[data-dqc-standalone="1"] body{overflow:hidden!important}
html[data-dqc-standalone="1"] body{background:var(--dsw-alias-bg-base,#f7f8fa)}
.dqc-sidebar{appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 9px;border-radius:8px;color:var(--dsw-alias-label-secondary,var(--dqc-muted));font-size:13px;line-height:20px;font-family:inherit;text-align:left;cursor:pointer;white-space:nowrap;transition:background .12s ease,color .12s ease}
.dqc-sidebar:hover{background:var(--dsw-alias-bg-layer-2,var(--dqc-input));color:var(--dsw-alias-label-primary,var(--dqc-fg))}
.dqc-sidebar:focus-visible{outline:2px solid color-mix(in srgb,var(--dqc-accent) 30%,transparent);outline-offset:-2px}
.dqc-sidebar[data-wide=false]{width:32px;justify-content:center;padding:0}
.dqc-sidebar-icon{flex:none;width:18px;height:18px;border-radius:6px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.dqc-sidebar-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.dqc-sidebar-kbd{flex:none;font-family:inherit;font-size:9px;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary,var(--dqc-faint));border:1px solid var(--dsw-alias-border-l1,var(--dqc-border));border-radius:4px;padding:0 4px;line-height:15px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,var(--dqc-bg)) 55%,transparent)}
.dqc-sidebar[data-hasunread=true] .dqc-sidebar-icon::after{content:"";position:absolute;width:5px;height:5px;border-radius:50%;background:#ff5b5b;transform:translate(7px,-7px);box-shadow:0 0 0 1.5px var(--dsw-alias-bg-layer-1,var(--dqc-bg))}
.dqc-sidebar-icon{position:relative}
.dqc-pip-host .dqc-layer{position:static;inset:auto;pointer-events:auto;width:100%;height:100%}
@keyframes dqc-panel-in{from{opacity:0;transform:translateY(7px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes dqc-menu-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
.dqc-set{display:flex;flex-direction:column;gap:18px;color:var(--dsw-alias-label-primary,#14161a);font-size:12.5px}
.dqc-set-head h2{margin:0 0 4px;font-size:16px;font-weight:650;color:var(--dsw-alias-label-primary,#14161a)}
.dqc-set-head p{margin:0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary,#69707d)}
.dqc-set-section{display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--dsw-alias-border-l1,#e6e9f0);border-radius:12px;background:var(--dsw-alias-bg-layer-1,#fff)}
.dqc-set-label{font-size:12px;font-weight:600}
.dqc-set-inline{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.dqc-set-ball{width:48px;height:48px;flex:none;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#86a8ff,#4d6bfe 55%,#2d3fbe);box-shadow:0 6px 14px rgba(50,80,200,.18)}
.dqc-set-ball img,.dqc-set-ball video{width:100%;height:100%;object-fit:cover;display:block}
.dqc-set-bg{width:76px;height:48px;flex:none;border-radius:8px;border:1px solid var(--dsw-alias-border-l1,#e6e9f0);background-size:cover;background-position:center}
.dqc-set-swatches{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dqc-set-swatch{width:28px;height:28px;padding:0;border:1px solid rgba(0,0,0,.12);border-radius:50%;cursor:pointer;transition:box-shadow .12s ease,transform .12s ease}
.dqc-set-swatch:hover{transform:translateY(-1px)}
.dqc-set-swatch[data-active=true]{box-shadow:0 0 0 2px var(--dsw-alias-bg-layer-1,#fff),0 0 0 4px var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-swatch:disabled{cursor:default;opacity:.6}
.dqc-set-color{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--dsw-alias-label-secondary,#69707d);cursor:pointer}
.dqc-set-color input{width:28px;height:24px;padding:0;border:0;background:none;cursor:pointer}
.dqc-set-message-colors{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1,#e9edf5)}
.dqc-set-message-colors .dqc-set-row-label{width:60px}
.dqc-set-message-color{height:28px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:8px}
.dqc-set-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dqc-set-btn{height:30px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:8px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#14161a);font-size:12px;cursor:pointer}
.dqc-set-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#4d6bfe);color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-btn:disabled{opacity:.55;cursor:default}
.dqc-set-status{min-height:16px;font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dqc-set-status:not(:empty){color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-btn-quiet{background:transparent}
.dqc-set-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px}
.dqc-set-row-label{width:34px;font-size:11px;color:var(--dsw-alias-label-secondary,#5d6575);flex:none}
.dqc-set-choice{height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5d6575);font-size:11px;cursor:pointer}
.dqc-set-choice:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#4d6bfe);color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-choice[data-active=true]{border-color:var(--dsw-alias-brand-primary,#4d6bfe);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 10%,transparent);color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-choice:disabled{opacity:.55;cursor:default}
.dqc-set-range{width:150px;accent-color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-set-size-value{min-width:42px;font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dqc-set-apply-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1,#e9edf5)}
.dqc-set-hint{font-size:10.5px;color:var(--dsw-alias-label-tertiary,#8b93a1);line-height:1.45}
.dqc-set-hint[data-warn=true]{color:#c2410c}
.dqc-set-apply{background:var(--dsw-alias-brand-primary,#4d6bfe);border-color:var(--dsw-alias-brand-primary,#4d6bfe);color:#fff}
.dqc-set-apply:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 88%,#000);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 88%,#000);color:#fff}
.dqc-set-name-row{display:flex;align-items:center;gap:10px;margin-top:12px}
.dqc-set-name-row .dqc-set-row-label{width:60px}
.dqc-set-input{flex:1;min-width:0;height:30px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:8px;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1a1f2e);font-size:12px;outline:none}
.dqc-set-input:focus{border-color:var(--dsw-alias-brand-primary,#4d6bfe);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 12%,transparent)}
.dqc-set-label-sub{margin-top:14px;font-size:10px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dqc-media-history{display:flex;flex-wrap:wrap;gap:9px;margin-top:8px}
.dqc-media-history-item{position:relative;width:56px;height:56px;flex:none}
.dqc-media-history-thumb{width:56px;height:56px;padding:0;border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f2f4f7) 80%,#fff);cursor:pointer;display:flex;align-items:center;justify-content:center}
.dqc-media-history-thumb:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#4d6bfe);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 14%,transparent)}
.dqc-media-history-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.dqc-media-history-video{font-size:14px;color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-media-history-delete{position:absolute;top:-5px;right:-5px;width:17px;height:17px;padding:0;border:1px solid #fff;border-radius:50%;background:rgba(25,31,45,.72);color:#fff;font-size:12px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}
.dqc-media-history-delete:hover:not(:disabled){background:var(--dsw-alias-state-error-primary,#d33b3b)}
.dqc-media-history-delete:disabled{opacity:.45;cursor:default}
.dqc-crop-overlay{position:fixed;inset:0;z-index:120;background:rgba(20,27,45,.34);display:flex;align-items:center;justify-content:center;padding:20px}
.dqc-crop-card{width:min(360px,100%);background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:16px;box-shadow:0 24px 70px rgba(15,25,55,.24);padding:16px}
.dqc-crop-title{font-size:14px;font-weight:600;margin-bottom:12px;color:var(--dsw-alias-label-primary,#1a1f2e)}
.dqc-crop-stage{width:240px;height:240px;max-width:100%;margin:0 auto 12px;border-radius:50%;overflow:hidden;background:#eef1f7;display:flex;align-items:center;justify-content:center;cursor:grab}
.dqc-crop-stage img{width:100%;height:100%;object-fit:cover;transform-origin:center;transition:transform .05s linear;user-select:none}
.dqc-crop-control{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:11px;color:var(--dsw-alias-label-secondary,#5d6575)}
.dqc-crop-control span{width:28px;flex:none}
.dqc-crop-control input{flex:1;accent-color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dqc-crop-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}
.dqc-bg-editor-overlay{position:fixed;inset:0;z-index:130;background:rgba(20,27,45,.45);display:flex;align-items:center;justify-content:center;padding:18px}
.dqc-bg-editor-card{width:min(760px,100%);max-height:calc(100vh - 36px);overflow:auto;background:var(--dsw-alias-bg-base,#fff);border:1px solid var(--dsw-alias-border-l2,#d8dce5);border-radius:16px;box-shadow:0 24px 70px rgba(15,25,55,.28);padding:16px}
.dqc-bg-editor-title{font-size:14px;font-weight:600;margin-bottom:12px;color:var(--dsw-alias-label-primary,#1a1f2e)}
.dqc-bg-editor-layout{display:flex;gap:18px;align-items:flex-start}
.dqc-bg-editor-stage{position:relative;flex:1;min-width:0;height:300px;border-radius:12px;overflow:hidden;background:#111318;touch-action:none}
.dqc-bg-editor-image{position:absolute;display:block;max-width:none;max-height:none;object-fit:fill;user-select:none;pointer-events:none}
.dqc-bg-editor-imagebox{position:absolute}
.dqc-bg-editor-box{position:absolute;border:1.5px solid #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.52);cursor:move;touch-action:none}
.dqc-bg-editor-handle{position:absolute;width:10px;height:10px;background:#fff;border:1px solid rgba(0,0,0,.45);border-radius:2px;touch-action:none}
.dqc-bg-editor-handle-nw{left:-5px;top:-5px;cursor:nwse-resize}
.dqc-bg-editor-handle-n{left:50%;top:-5px;margin-left:-5px;cursor:ns-resize}
.dqc-bg-editor-handle-ne{right:-5px;top:-5px;cursor:nesw-resize}
.dqc-bg-editor-handle-e{right:-5px;top:50%;margin-top:-5px;cursor:ew-resize}
.dqc-bg-editor-handle-se{right:-5px;bottom:-5px;cursor:nwse-resize}
.dqc-bg-editor-handle-s{left:50%;bottom:-5px;margin-left:-5px;cursor:ns-resize}
.dqc-bg-editor-handle-sw{left:-5px;bottom:-5px;cursor:nesw-resize}
.dqc-bg-editor-handle-w{left:-5px;top:50%;margin-top:-5px;cursor:ew-resize}
.dqc-bg-editor-preview{width:150px;flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dqc-bg-editor-preview-frame{position:relative;width:150px;height:210px;border-radius:12px;overflow:hidden;background:#111318;border:1px solid var(--dsw-alias-border-l2,#d8dce5)}
.dqc-bg-editor-preview-frame img{position:absolute;display:block;max-width:none;max-height:none;object-fit:fill}
.dqc-crop-shapes{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:2px 0 10px}
.dqc-crop-shapes .dqc-set-row-label{margin-right:4px}
.dqc-crop-preview-frame{position:relative;width:150px;height:150px;border-radius:12px;overflow:visible;background:transparent;border:0}
.dqc-crop-preview-frame img{position:absolute;display:block;max-width:none;max-height:none;object-fit:fill}
.dqc-bg-editor-hint{font-size:10px;line-height:1.4;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dqc-bg-editor-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1,#e9edf5)}
.dqc-bg-editor-spacer{flex:1}
@media (max-width: 700px){.dqc-bg-editor-layout{flex-direction:column}.dqc-bg-editor-stage{width:100%;height:260px}.dqc-bg-editor-preview{width:100%;flex-direction:row;justify-content:center}.dqc-bg-editor-preview-frame{width:110px;height:154px}}
@media (max-width: 400px){.dqc-tool-permission .dqc-tool-pill-label{display:none}.dqc-tool-model{max-width:112px}.dqc-tool-model .dqc-tool-pill-label{max-width:104px;font-size:10.5px}}
@keyframes dqc-msg-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
@keyframes dqc-toast-in{from{opacity:0;transform:translate(-50%,3px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes dqc-fade-in{from{opacity:0}to{opacity:1}}
@keyframes dqc-spin{to{transform:rotate(360deg)}}
@keyframes dqc-caret{50%{opacity:0}}
@keyframes dqc-bounce{0%,60%,100%{transform:translateY(0);opacity:.42}30%{transform:translateY(-3px);opacity:1}}
@keyframes dqc-pulse{0%,100%{box-shadow:0 0 0 2px color-mix(in srgb,var(--dqc-accent) 10%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--dqc-accent) 18%,transparent)}}
@media (prefers-reduced-motion:reduce){.dqc-layer *,.dqc-layer *::before,.dqc-layer *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}.dqc-body{scroll-behavior:auto}}
`

    // ---------------------------------------------------------------------
    // Icons
    // ---------------------------------------------------------------------

    function Icon({ name, size = 16, strokeWidth = 1.7, className }) {
      const common = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        className,
      }
      switch (name) {
        case 'minus':
          return h('svg', common, h('path', { d: 'M5 12h14' }))
        case 'plus':
          return h('svg', common, [h('path', { key: 'a', d: 'M12 5v14' }), h('path', { key: 'b', d: 'M5 12h14' })])
        case 'eye':
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
          h('path', { d: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z' }),
          h('circle', { cx: 12, cy: 12, r: 3 }),
        )
      case 'shield-check':
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
          h('path', { d: 'M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3Z' }),
          h('path', { d: 'M9 12l2.2 2.2L15.5 10' }),
        )
      case 'folder-pen':
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
          h('path', { d: 'M3.5 7.5A2 2 0 0 1 5.5 5.5h3.2l1.7 2h8.1a2 2 0 0 1 2 2v2.5' }),
          h('path', { d: 'M3.5 7.5v9a2 2 0 0 0 2 2h5' }),
          h('path', { d: 'M20.2 12.3a1.6 1.6 0 0 1 0 2.3l-4.6 4.6-3 .7.7-3 4.6-4.6a1.6 1.6 0 0 1 2.3 0Z' }),
        )
      case 'unlock':
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
          h('rect', { x: 4.5, y: 10.5, width: 15, height: 9.5, rx: 2 }),
          h('path', { d: 'M8 10.5V7.8a4 4 0 0 1 7.6-1.7' }),
          h('circle', { cx: 12, cy: 15, r: 1.2, fill: 'currentColor' }),
        )
      case 'shield':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M12 3l7 3v6c0 4.2-3 7-7 9-4-2-7-4.8-7-9V6l7-3Z' }),
            h('path', { key: 'b', d: 'm9.2 12 1.9 1.9 3.8-3.8' }),
          ])
        case 'folder':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M3.5 7.5A2 2 0 0 1 5.5 5.5h3.2l1.7 2h8.1a2 2 0 0 1 2 2v8.9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z' }),
          ])
        case 'chevron-right':
          return h('svg', common, h('path', { d: 'm9 5 7 7-7 7' }))
        case 'compose':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M12 20h9' }),
            h('path', { key: 'b', d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z' }),
          ])
        case 'history':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }),
            h('path', { key: 'b', d: 'M3 3v5h5' }),
            h('path', { key: 'c', d: 'M12 7v5l3 2' }),
          ])
        case 'clock':
          return h('svg', common, [
            h('circle', { key: 'a', cx: 12, cy: 12, r: 8.5 }),
            h('path', { key: 'b', d: 'M12 7.5V12l3.2 1.9' }),
          ])
        case 'sliders':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M3 8.5h18' }),
            h('path', { key: 'b', d: 'M3 15.5h18' }),
            h('circle', { key: 'c', cx: 9, cy: 8.5, r: 2.6, fill: 'var(--dqc-raised, #fff)' }),
            h('circle', { key: 'd', cx: 16, cy: 15.5, r: 2.6, fill: 'var(--dqc-raised, #fff)' }),
          ])
        case 'pin':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M9 4h6l-1 6 3 2v2H7v-2l3-2-1-6Z' }),
            h('path', { key: 'b', d: 'M12 14v7' }),
          ])
        case 'pin-filled':
          return h('svg', { ...common, fill: 'currentColor', stroke: 'currentColor', strokeWidth: 1 }, [
            h('path', { key: 'a', d: 'M8.8 3.5h6.4l-.8 6.2 3 2.3v2.5H6.6V12l3-2.3-.8-6.2Z' }),
            h('path', { key: 'b', d: 'M12 14.5v7', fill: 'none', strokeWidth: 1.8 }),
          ])
        case 'more':
          return h('svg', { ...common, fill: 'currentColor', stroke: 'none' }, [
            h('circle', { key: 'a', cx: 5, cy: 12, r: 1.35 }),
            h('circle', { key: 'b', cx: 12, cy: 12, r: 1.35 }),
            h('circle', { key: 'c', cx: 19, cy: 12, r: 1.35 }),
          ])
        case 'close':
          return h('svg', common, [h('path', { key: 'a', d: 'M6 6l12 12' }), h('path', { key: 'b', d: 'M18 6 6 18' })])
        case 'send':
          return h('svg', common, [h('path', { key: 'a', d: 'M12 19V5' }), h('path', { key: 'b', d: 'm6 11 6-6 6 6' })])
        case 'stop':
          return h('svg', { ...common, fill: 'currentColor', stroke: 'none' }, h('rect', { x: 7, y: 7, width: 10, height: 10, rx: 2 }))
        case 'copy':
          return h('svg', common, [
            h('rect', { key: 'a', x: 9, y: 9, width: 11, height: 11, rx: 2 }),
            h('path', { key: 'b', d: 'M5 15V6a2 2 0 0 1 2-2h9' }),
          ])
        case 'expand':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M14 4h6v6' }),
            h('path', { key: 'b', d: 'M20 4 13 11' }),
            h('path', { key: 'c', d: 'M10 20H4v-6' }),
            h('path', { key: 'd', d: 'M4 20 11 13' }),
          ])
        case 'back':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M10 4H4v6' }),
            h('path', { key: 'b', d: 'M4 4 11 11' }),
            h('path', { key: 'c', d: 'M14 20h6v-6' }),
            h('path', { key: 'd', d: 'm20 20-7-7' }),
          ])
        case 'sparkle':
          return h('svg', { ...common, fill: 'currentColor', stroke: 'none' }, [
            h('path', { key: 'a', d: 'M12 2.7c.4 3.4 2 5 5.4 5.4-3.4.4-5 2-5.4 5.4-.4-3.4-2-5-5.4-5.4 3.4-.4 5-2 5.4-5.4Z' }),
            h('path', { key: 'b', d: 'M18.2 14.2c.2 1.7 1 2.5 2.7 2.7-1.7.2-2.5 1-2.7 2.7-.2-1.7-1-2.5-2.7-2.7 1.7-.2 2.5-1 2.7-2.7Z' }),
          ])
        case 'trash':
          return h('svg', common, [
            h('path', { key: 'a', d: 'M4 7h16' }),
            h('path', { key: 'b', d: 'M9 7V5h6v2' }),
            h('path', { key: 'c', d: 'M6 7l1 13h10l1-13' }),
            h('path', { key: 'd', d: 'M10 11v5M14 11v5' }),
          ])
        case 'info':
          return h('svg', common, [
            h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }),
            h('path', { key: 'b', d: 'M12 11v5' }),
            h('path', { key: 'c', d: 'M12 8h.01' }),
          ])
        case 'chevron-down':
          return h('svg', common, h('path', { d: 'm6 9 6 6 6-6' }))
        case 'arrow-down':
          return h('svg', common, [h('path', { key: 'a', d: 'M12 5v14' }), h('path', { key: 'b', d: 'm6 13 6 6 6-6' })])
        case 'check':
          return h('svg', common, h('path', { d: 'm5 12 4 4L19 6' }))
        default:
          return h('svg', common, h('circle', { cx: 12, cy: 12, r: 8 }))
      }
    }

    function BrandMark({ size = 30, className }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 64 64',
          fill: 'none',
          'aria-hidden': 'true',
          className,
        },
        h(
          'defs',
          null,
          h(
            'linearGradient',
            { id: 'dqc-brand-gradient', x1: 7, y1: 5, x2: 58, y2: 61, gradientUnits: 'userSpaceOnUse' },
            h('stop', { stopColor: '#86A8FF' }),
            h('stop', { offset: '.5', stopColor: '#4D6BFE' }),
            h('stop', { offset: 1, stopColor: '#2D3FBE' }),
          ),
        ),
        h('rect', { width: 64, height: 64, rx: 17, fill: 'url(#dqc-brand-gradient)' }),
        h('path', {
          d: 'M17.5 24.7c0-4.2 3.4-7.6 7.6-7.6h13.8c4.2 0 7.6 3.4 7.6 7.6v8.6c0 4.2-3.4 7.6-7.6 7.6H30.2l-7.5 5.5c-1.2.9-2.9.1-2.9-1.4V24.7Z',
          fill: 'white',
          fillOpacity: '.97',
        }),
        h('path', {
          d: 'M40.1 18.5l1.5 3.7 3.7 1.5-3.7 1.5-1.5 3.7-1.5-3.7-3.7-1.5 3.7-1.5 1.5-3.7Z',
          fill: '#4D6BFE',
        }),
      )
    }

    // ---------------------------------------------------------------------
    // Observable store
    // ---------------------------------------------------------------------

    function createStore(initial) {
      const listeners = new Set()
      let value = initial
      return {
        getSnapshot() {
          return value
        },
        get() {
          return value
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        set(patch) {
          const next = typeof patch === 'function' ? patch(value) : patch
          if (!next) return
          const previous = value
          value = { ...value, ...next }
          for (const listener of [...listeners]) {
            try {
              listener()
            } catch (error) {
              console.error('[quick-chat] subscriber failed', error)
            }
          }
          return previous
        },
      }
    }

    function useStore(store) {
      return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
    }

    function useT(lang) {
      return useMemo(() => makeTranslator(lang), [lang])
    }

    // ---------------------------------------------------------------------
    // Session event folding
    // ---------------------------------------------------------------------

    function deriveTranscript(entries, snapshot, t) {
      const messages = []
      const toolCalls = new Map()
      const toolResults = new Set()
      const liveQuestions = new Map()
      const liveByAttempt = new Map()
      let currentLive = null

      const addToolCall = (callId, name, seq) => {
        if (!callId) return
        toolCalls.set(callId, { id: callId, name: name || '', seq: seq || 0 })
      }

      for (const entry of entries || []) {
        if (!entry) continue
        if (entry.type === 'transient') {
          const event = entry.event
          const data = event && event.data
          const chunk = data && data.chunk
          if (!chunk || !data.attemptId) continue
          let live = liveByAttempt.get(data.attemptId)
          if (!live) {
            live = { attemptId: data.attemptId, text: '', reasoning: '', seq: 0, tool: '' }
            liveByAttempt.set(data.attemptId, live)
          }
          live.seq = Math.max(live.seq, finite(event.seq, 0))
          currentLive = live
          if (chunk.type === 'text-delta' && typeof chunk.text === 'string') live.text += chunk.text
          else if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') live.reasoning += chunk.text
          else if (chunk.type === 'tool-call-delta') {
            if (typeof chunk.name === 'string' && chunk.name.length > 0) live.tool = chunk.name
          }
          continue
        }

        const event = entry.event
        if (!event || typeof event.type !== 'string') continue
        const data = event.data || {}
        switch (event.type) {
          case 'user/message': {
            if (!data.source || data.source.kind !== 'user') break
            const text = userTextOfContent(data.content)
            const attachments = attachmentsOfContent(data.content)
            if (text || attachments.length > 0) {
              messages.push({
                key: `u-${event.seq}`,
                role: 'user',
                text,
                attachments,
                time: finite(event.time, 0),
              })
            }
            break
          }
          case 'assistant/message': {
            const text = contentToText(data.message && data.message.content, t)
            if (text) {
              const previous = messages[messages.length - 1]
              if (previous && previous.role === 'assistant' && previous.text.trim() === text.trim()) break
              messages.push({
                key: `a-${event.seq}`,
                role: 'assistant',
                text,
                time: finite(event.time, 0),
              })
            }
            break
          }
          case 'tool/call': {
            addToolCall(data.callId, data.name, event.seq)
            const asked = askQuestionsFromToolCall(data)
            if (data.callId && asked) {
              liveQuestions.set(data.callId, { callId: data.callId, questions: asked, state: 'open' })
            }
            break
          }
          case 'tool/result': {
            const block = data.message && Array.isArray(data.message.content) ? data.message.content[0] : undefined
            const id = block && block.toolCallId ? block.toolCallId : data.toolCallId || data.callId
            if (id) {
              toolResults.add(id)
              liveQuestions.delete(id)
            }
            break
          }
          default:
            break
        }
      }

      const streamingText = currentLive && currentLive.text.trim() ? currentLive.text : ''
      const reasoning = currentLive && currentLive.reasoning.trim() ? currentLive.reasoning : ''
      const questions = [...liveQuestions.values()]

      const latestPendingTool = [...toolCalls.values()]
        .filter((call) => !toolResults.has(call.id))
        .sort((a, b) => a.seq - b.seq)
        .at(-1)

      let status = ''
      if (snapshot && snapshot.running) {
        if (latestPendingTool) status = t('usingTool', { name: toolLabel(latestPendingTool.name, t) })
        else if (!streamingText) status = t('thinking')
        else if (reasoning && !streamingText) status = t('thinking')
      }

      const hasTrailingUser = (text) => {
        for (let index = messages.length - 1; index >= 0; index -= 1) {
          const message = messages[index]
          if (message.role === 'user') return message.text === text
          if (message.role === 'assistant' && message.text.trim() !== '') return false
        }
        return false
      }

      const pendingSubmissions = snapshot && Array.isArray(snapshot.pendingSubmissions) ? snapshot.pendingSubmissions : []
      for (const pending of pendingSubmissions) {
        const text = typeof pending.text === 'string' ? pending.text : ''
        if (!text || hasTrailingUser(text)) continue
        messages.push({
          key: `pending-${pending.requestId || text}`,
          role: 'user',
          text,
          time: finite(pending.time, 0),
          state: 'sending',
        })
      }

      const queue = snapshot && Array.isArray(snapshot.queue) ? snapshot.queue : []
      for (const queued of queue) {
        const text = typeof queued.text === 'string' ? queued.text : queued.preview
        if (!text || hasTrailingUser(text)) continue
        messages.push({
          key: `queue-${queued.id || text}`,
          role: 'user',
          text,
          time: 0,
          state: queued.placement === 'queued' ? 'queued' : 'sending',
        })
      }

      let error = ''
      let errorKind = ''
      if (snapshot) {
        if (snapshot.removed) {
          error = t('sessionDeleted')
          errorKind = 'session'
        }
        if (snapshot.openState === 'error') {
          error = t('sessionError')
          errorKind = 'session'
        }
        if (snapshot.promptError) {
          error = formatFailure(snapshot.promptError.error) || t('sendError')
          errorKind = 'prompt'
        } else if (snapshot.lastAgentError && !snapshot.running) {
          error = formatFailure(snapshot.lastAgentError)
          errorKind = 'agent'
        }
      }

      return {
        messages,
        streamingText,
        reasoning,
        status,
        questions,
        error,
        errorKind,
        running: Boolean(snapshot && snapshot.running),
        openState: snapshot ? snapshot.openState : 'cold',
      }
    }

    // ---------------------------------------------------------------------
    // Controller
    // ---------------------------------------------------------------------

    class QuickChatController {
      constructor(ctx) {
        this.ctx = ctx
        this.prefs = loadPrefs()
        this.started = false
        this.disposers = []
        this.session = null
        this.binding = null
        this.eventUnsub = null
        this.sessionUnsub = null
        this.questionFace = null
        this.questionUnsub = null
        this.liveQuestionRequests = new Map()
        this.approvalRequests = new Map()
        this.handledApprovals = new Set()
        this.remoteUnsubs = []
        this.pendingRelayTimer = null
        this.delegatedPendingKeys = new Set()
        this.listUnsub = null
        this.localeUnsub = null
        this.ensurePromise = null
        this.quickWorkspacePromise = null
        this.attachToken = 0
        this.attaching = false
        this.rebuildFrame = null
        this.noticeTimer = null
        this.wasRunning = false
        this.pipWindow = null
        this.pipRoot = null
        this.pipHost = null
        this.pipKeyHandler = null
        this.pipRestore = true
        this.pipThemeObserver = null
        this.focusNonce = 0
        this.standaloneInfo = standaloneInfo()
        this.standalone = Boolean(this.standaloneInfo)
        this.nativeDesktop = !this.standalone && isNativeDesktopShell()
        this.standaloneTitle = standaloneTitle(this.standaloneInfo ? this.standaloneInfo.nonce : '')
        this.titleObserver = null

        const panelGeometry = normalizeGeometry(this.prefs.panel, defaultPanelGeometry())
        const bubbleGeometry = this.normalizeBubble(this.prefs.bubble)
        const history = Array.isArray(this.prefs.history)
          ? this.prefs.history.filter((id) => typeof id === 'string' && id.length > 0).slice(0, 12)
          : []
        const sessionId = typeof this.prefs.sessionId === 'string' && this.prefs.sessionId.length > 0 ? this.prefs.sessionId : null
        const langPref = normalizeLangPref(this.prefs.lang)

        // Sessions DSH archived (deleted in the sidebar). The tape stays on disk, so the
        // session list keeps reporting them until we ask the host for the archive set.
        this.archivedSessionIds = new Set()
        this.store = createStore({
          open: false,
          mode: 'inline',
          standalone: this.standalone,
          nativeDesktop: this.nativeDesktop,
          hiddenBubble: this.standalone || this.nativeDesktop ? true : this.prefs.hiddenBubble === true,
          geometry: panelGeometry,
          bubble: bubbleGeometry,
          sessionId,
          history,
          goneSessions: Array.isArray(this.prefs.goneSessions) ? this.prefs.goneSessions : [],
          skin: typeof this.prefs.skin === 'string' && this.prefs.skin.length > 0 ? this.prefs.skin : 'frost',
          colorMode: typeof this.prefs.colorMode === 'string' && ['system', 'light', 'dark'].includes(this.prefs.colorMode) ? this.prefs.colorMode : 'system',
          skinCustom: isRecord(this.prefs.skinCustom) ? this.prefs.skinCustom : {},
          title: '',
          subtitle: '',
          messages: [],
          hasOlder: false,
          loadingOlder: false,
        olderError: false,
          streamingText: '',
          questions: [],
          questionDrafts: {},
          questionStates: {},
          dismissedQuestions: {},
          approvals: [],
          status: '',
          running: false,
          busy: false,
          loading: false,
          ready: false,
          error: '',
          errorKind: '',
          draft: '',
          unread: false,
          focusOpen: false,
          settingsOpen: false,
          shotPending: null,
          shotSessionId: typeof this.prefs.shotSessionId === 'string' ? this.prefs.shotSessionId : '',
          shotBusy: false,
          historyOpen: false,
          menuOpen: false,
          notice: null,
          lang: resolveLanguage(ctx, langPref),
          langPref,
          pipSupported: isPipSupported(),
          focusNonce: 0,
          listTick: 0,
          hasSession: false,
          attachments: [],
          permission: 'workspace-write',
      permissionTouched: false,
          permissionMenuOpen: false,
          workspaceMenuOpen: false,
          lastCreateNote: '',
          lastCreateDetail: '',
          createDetailOpen: false,
          workspaceId: typeof this.prefs.workspaceId === 'string' ? this.prefs.workspaceId : '',
          workspaces: [],
          sessionWorkspaceId: '',
          modelMenuOpen: false,
          teamMode: false,
          modelCatalog: null,
          modelSelection: null,
          modelTouched: false,
          permissionTouched: false,
          touchedBySession: {},
        })
      }

      normalizeBubble(value) {
        const fallback = defaultBubbleGeometry()
        if (!isRecord(value)) return fallback
        const minY = minimumTop()
        return {
          x: clamp(finite(value.x, fallback.x), 6, Math.max(6, window.innerWidth - 62)),
          y: clamp(finite(value.y, fallback.y), minY, Math.max(minY, window.innerHeight - 62)),
        }
      }

      start() {
        if (this.started) return () => {}
        this.started = true
        try {
          this.listUnsub = this.ctx.sessions.list.subscribe(() => this.syncMeta())
        } catch (error) {
          console.warn('[quick-chat] session list subscription unavailable', error)
        }
        const locale = this.localeService()
        if (locale && typeof locale.subscribe === 'function') {
          try {
            this.localeUnsub = locale.subscribe(() => {
              if (this.store.get().langPref !== 'auto') return
              this.store.set({ lang: resolveLanguage(this.ctx, 'auto') })
              this.updatePipChrome()
            })
          } catch {
            /* locale updates are a progressive enhancement */
          }
        }
        const onKeyDown = (event) => this.handleGlobalKey(event)
        const onResize = () => this.handleResize()
        const onLanguage = (event) => this.setLanguagePref(event && event.detail, true)
        window.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('resize', onResize)
        window.addEventListener('dqc-language', onLanguage)
        this.disposers.push(() => window.removeEventListener('keydown', onKeyDown, true))
        this.disposers.push(() => window.removeEventListener('resize', onResize))
        this.disposers.push(() => window.removeEventListener('dqc-language', onLanguage))
        const inboxPoll = setInterval(() => { void this.drainQuestionInbox() }, 2000)
        const questionSwitchPoll = setInterval(() => { void this.checkQuestionSwitch() }, 1500)
        this.disposers.push(() => clearInterval(inboxPoll))
        const questionPoll = setInterval(() => {
          try {
            const state = this.store.get()
            if (this.binding && Array.isArray(state.questions) && state.questions.length > 0) this.rebuild()
          } catch {
            /* the panel may be tearing down */
          }
        }, 800)
        this.disposers.push(() => clearInterval(questionPoll))
        void this.loadModelCatalog()
        this.syncMeta()
        void this.syncLanguageFromHost()
        void this.ensureQuickWorkspace().catch(() => {})
        if (this.standalone) this.registerRemoteAnswerers()
        if (this.standalone) this.startPendingRelay()
        if (this.standalone) this.prepareStandalone()
        console.info('[quick-chat] ready · Alt+Q')
        return () => this.dispose()
      }

      prepareStandalone() {
        try {
          document.documentElement.dataset.dqcStandalone = '1'
          this.applyStandaloneTitle()
          this.titleObserver = new MutationObserver(() => this.applyStandaloneTitle())
          this.titleObserver.observe(document.head || document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
          })
        } catch {
          /* the window still works without the title guard */
        }
        this.store.set({ standalone: true, open: true, hiddenBubble: true })
        this.ensureSession().catch((error) => {
          this.store.set({ error: this.friendlyError(error, 'createError'), errorKind: 'session' })
        })
      }

      applyStandaloneTitle() {
        if (document.title !== this.standaloneTitle) document.title = this.standaloneTitle
      }

      setLanguagePref(pref, persist = true) {
        const next = normalizeLangPref(pref)
        const lang = resolveLanguage(this.ctx, next)
        this.store.set({ langPref: next, lang })
        if (persist) savePrefs({ lang: next })
        try {
          document.documentElement.lang = isZh(lang) ? 'zh-CN' : 'en'
        } catch {
          /* noop */
        }
        if (this.standalone) {
          const nonce = this.standaloneInfo ? this.standaloneInfo.nonce : ''
          const base = isZh(lang) ? '桌面悬浮球' : 'Desktop Floating Ball'
          this.standaloneTitle = nonce ? `${base} · DSH ${nonce}` : `${base} · DSH`
          this.applyStandaloneTitle()
        }
        this.updatePipChrome()
      }

      async syncLanguageFromHost() {
        try {
          const response = await fetch('/dsh-quick-chat-appearance', { cache: 'no-store' })
          if (!response.ok) return
          const body = await response.json().catch(() => null)
          if (body && (body.language === 'auto' || body.language === 'zh' || body.language === 'en')) {
            this.setLanguagePref(body.language, true)
          }
        } catch {
          /* an older Host has no language field */
        }
      }

      tr(zh, en) {
        return trText(this.store.get().lang, zh, en)
      }

      localeService() {
        try {
          if (this.ctx && typeof this.ctx.get === 'function') return this.ctx.get('locale')
          return this.ctx ? this.ctx.locale : undefined
        } catch {
          return undefined
        }
      }

      remoteService() {
        try {
          if (this.ctx && this.ctx.remote) return this.ctx.remote
          if (this.ctx && typeof this.ctx.get === 'function') return this.ctx.get('remote')
        } catch {
          /* remote is optional */
        }
        return undefined
      }

      async loadModelCatalog() {
        if (this.modelCatalogLoading) return
        this.modelCatalogLoading = true
        try {
          let catalog = null
          try {
            const response = await fetch('/dsh-quick-chat-appearance/models', { cache: 'no-store' })
            if (response.ok) {
              const body = await response.json()
              catalog = body && body.value !== undefined ? body.value : body
            }
          } catch (error) {
            console.warn('[quick-chat] host model catalog unavailable', error)
          }
          if (!catalog || !Array.isArray(catalog.groups)) {
            try {
              const remote = this.remoteService()
              const response =
                remote && remote.session && typeof remote.session.modelCatalog === 'function'
                  ? await remote.session.modelCatalog()
                  : this.ctx.sessions && typeof this.ctx.sessions.modelCatalog === 'function'
                    ? await this.ctx.sessions.modelCatalog()
                    : null
              if (response && response.ok !== false) catalog = response.value !== undefined ? response.value : response
            } catch (error) {
              console.warn('[quick-chat] remote model catalog unavailable', error)
            }
          }
          if (!catalog || !Array.isArray(catalog.groups)) return
          const current = this.store.get().modelSelection || catalog.default || null
          this.store.set({ modelCatalog: catalog, modelSelection: current })
        } catch (error) {
          console.warn('[quick-chat] model catalog unavailable', error)
        } finally {
          this.modelCatalogLoading = false
        }
      }

      async applySessionPreferences() {
        const state = this.store.get()
        const session = this.session
        if (!session) return
        try {
          // 权限默认跟随会话本身；只有在这个面板里手动选过才下发 /permission
          if (state.permissionTouched && state.permission) {
            const result = await session.command(`/permission ${state.permission}`)
            if (!result || result.ok === false || result.value?.matched === false) {
              throw new Error(this.tr('权限设置未生效', 'Permission settings were not applied'))
            }
          }
          if (state.modelSelection && state.modelTouched) {
            const result = await this.requestSelectModel(session.sessionId, state.modelSelection)
            if (!result || result.ok === false) {
              throw new Error(result?.error?.message || this.tr('模型设置未生效', 'Model settings were not applied'))
            }
          }
          if (this.session !== session) throw new Error(this.tr('会话已切换，请重新发送', 'Session changed; please send again'))
          this.preferencesPendingSession = null
        } catch (error) {
          const message = this.tr('会话设置失败，消息尚未发送：', 'Session settings failed; message not sent: ') + formatFailure(error)
          this.store.set({ error: message, errorKind: 'preferences' })
          this.notify(message)
          throw error
        }
      }

      async tryPermission(session, name) {
        if (!session) return false
        try {
          const result = await session.command(`/permission ${name}`)
          if (!result || result.ok === false) return false
          if (result.value && result.value.matched === false) return false
          return true
        } catch {
          return false
        }
      }

      async setPermission(permission) {
        const previous = this.store.get().permission
        this.markTouched(this.store.get().sessionId, 'permission')
        this.store.set({ permission, permissionMenuOpen: false, permissionTouched: true })
        const session = this.session
        if (!session) return
        try {
          const result = await session.command(`/permission ${permission}`)
          if (!result || result.ok === false || (result.value && result.value.matched === false)) {
            this.store.set({ permission: previous })
            this.notify(this.tr('权限切换失败', 'Permission switch failed'))
          }
        } catch {
          this.store.set({ permission: previous })
          this.notify(this.tr('权限切换失败', 'Permission switch failed'))
        }
      }

      async requestSelectModel(sessionId, selection) {
        try {
          const response = await fetch('/dsh-quick-chat-appearance/select-model', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, ...selection }),
          })
          const body = await response.json().catch(() => null)
          if (response.ok && body && body.ok !== false) return body
          if (response.status !== 404 && response.status !== 503) return body || { ok: false, error: { message: `HTTP ${response.status}` } }
        } catch {
          /* fall back to the typed client remote */
        }
        const remote = this.remoteService()
        if (remote && remote.session && typeof remote.session.selectModel === 'function') {
          return remote.session.selectModel({ sessionId, ...selection })
        }
        if (this.ctx.sessions && typeof this.ctx.sessions.selectModel === 'function') {
          return this.ctx.sessions.selectModel({ sessionId, ...selection })
        }
        throw new Error('selectModel is unavailable')
      }

      async selectModel(provider, model, reasoningEffort) {
        const next = {
          provider,
          model,
          ...(typeof reasoningEffort === 'string' && reasoningEffort.length > 0 ? { reasoningEffort } : {}),
        }
        const previous = this.store.get().modelSelection
        this.markTouched(this.store.get().sessionId, 'model')
        this.store.set({ modelSelection: next, modelTouched: true, modelMenuOpen: false })
        let session = this.session
        if (!session) {
          try {
            session = await this.ensureSession()
          } catch {
            this.store.set({ modelSelection: previous })
            return
          }
        }
        try {
          const result = await this.requestSelectModel(session.sessionId, next)
          if (result && result.ok === false) {
            this.store.set({ modelSelection: previous })
            const detail = result.error && result.error.message ? `: ${result.error.message}` : ''
            this.notify(this.tr('模型切换失败', 'Model switch failed') + detail)
          } else {
            this.notify(this.tr('已切换模型：', 'Model changed: ') + this.modelLabel())
          }
        } catch (error) {
          this.store.set({ modelSelection: previous })
          this.notify(this.tr('模型切换失败：', 'Model switch failed: ') + (error instanceof Error ? error.message : String(error)))
        }
      }

      async selectReasoning(reasoningEffort) {
        const selection = this.store.get().modelSelection
        if (!selection) return
        this.thinkingRestore = reasoningEffort
        await this.selectModel(selection.provider, selection.model, reasoningEffort)
      }

      async toggleThinking() {
        const selection = this.store.get().modelSelection
        if (!selection) return
        if (selection.reasoningEffort === 'off') {
          await this.selectModel(selection.provider, selection.model, this.thinkingRestore || 'max')
        } else {
          this.thinkingRestore = selection.reasoningEffort || 'max'
          await this.selectModel(selection.provider, selection.model, 'off')
        }
      }

      toggleToolMenu(name) {
        const state = this.store.get()
        if (name === 'permission') {
          this.store.set({ permissionMenuOpen: !state.permissionMenuOpen, modelMenuOpen: false, menuOpen: false })
        } else {
          this.store.set({ modelMenuOpen: !state.modelMenuOpen, permissionMenuOpen: false, menuOpen: false })
          if (!state.modelMenuOpen) void this.loadModelCatalog()
        }
      }

      modelEntry() {
        const state = this.store.get()
        const selection = state.modelSelection
        if (!selection || !state.modelCatalog) return null
        for (const group of state.modelCatalog.groups || []) {
          for (const model of group.models || []) {
            if (model.id === selection.model) return { group, model }
          }
        }
        return null
      }

      modelLabel() {
        const selection = this.store.get().modelSelection
        const entry = this.modelEntry()
        const synced = this.store.get().sessionModel
        return (entry && (entry.model.name || entry.model.id)) || (selection && selection.model) || synced || 'DeepSeek-V4.1-Flash'
      }

      reasoningOptions() {
        const entry = this.modelEntry()
        const efforts = entry && entry.model.reasoning && Array.isArray(entry.model.reasoning.efforts)
          ? entry.model.reasoning.efforts
          : null
        if (efforts && efforts.length > 0) {
          return efforts.map((effort) =>
            typeof effort === 'string'
              ? { id: effort, label: effort[0].toUpperCase() + effort.slice(1) }
              : { id: effort.id, label: effort.name || effort.label || effort.id },
          )
        }
        return ['minimal', 'low', 'medium', 'high', 'max'].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }))
      }

      reasoningLabel() {
        if (!this.store.get().modelTouched) return this.tr('跟随', 'Auto')
        const selection = this.store.get().modelSelection
        if (!selection || !selection.reasoningEffort) return 'Max'
        if (selection.reasoningEffort === 'off') return this.tr('关闭', 'Off')
        const option = this.reasoningOptions().find((item) => item.id === selection.reasoningEffort)
        return option ? option.label : selection.reasoningEffort
      }

      handleGlobalKey(event) {
        if (event.defaultPrevented || event.isComposing) return
        const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
        if (this.standalone) {
          if (event.key === 'Escape') {
            const state = this.store.get()
            if (state.historyOpen || state.menuOpen) {
              event.preventDefault()
              this.closeMenus()
              return
            }
            if (state.settingsOpen || state.focusOpen) {
              event.preventDefault()
              this.store.set({ settingsOpen: false, focusOpen: false })
              return
            }
            if (this.pipWindow) {
              event.preventDefault()
              this.closePip(true)
            }
          }
          return
        }
        if (event.altKey && !event.ctrlKey && !event.metaKey && (key === 'q' || event.code === 'KeyQ')) {
          event.preventDefault()
          event.stopPropagation()
          this.toggle()
          return
        }
        if (event.key === 'Escape') {
          const state = this.store.get()
          if (state.historyOpen || state.menuOpen) {
            event.preventDefault()
            this.store.set({ historyOpen: false, menuOpen: false })
            return
          }
          if (state.settingsOpen || state.focusOpen) {
            event.preventDefault()
            this.store.set({ settingsOpen: false, focusOpen: false })
            return
          }
          if (this.pipWindow) {
            event.preventDefault()
            this.closePip(true)
            return
          }
          if (state.open) {
            event.preventDefault()
            this.close()
          }
        }
      }

      handleResize() {
        const state = this.store.get()
        const geometry = normalizeGeometry(state.geometry, defaultPanelGeometry())
        const bubble = this.normalizeBubble(state.bubble)
        this.store.set({ geometry, bubble })
        this.persist()
      }

      toggle() {
        if (this.store.get().open) this.close()
        else this.open()
      }

      open() {
        const state = this.store.get()
        if (!state.open) {
          this.store.set({ open: true, unread: false, historyOpen: false, menuOpen: false, notice: null })
          this.focusInput()
        } else {
          this.focusInput()
        }
        this.ensureSession().catch((error) => {
          this.store.set({ error: this.friendlyError(error, 'createError'), errorKind: 'session' })
        })
      }

      async openDesktopWindow() {
        if (this.standalone || !this.nativeDesktop) {
          this.open()
          return
        }
        try {
          const response = await fetch('/dsh-quick-chat-appearance/open', { method: 'POST' })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          this.store.set({
            open: false,
            historyOpen: false,
            menuOpen: false,
            permissionMenuOpen: false,
            modelMenuOpen: false,
          teamMode: false,
          })
        } catch {
          this.open()
        }
      }

      close() {
        if (this.standalone) {
          this.closeWindow()
          return
        }
        if (this.pipWindow) this.closePip(false)
        this.store.set({ open: false, historyOpen: false, menuOpen: false, notice: null })
        this.persist()
      }

      closeWindow() {
        if (isWebViewHost()) {
          try {
            window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-close' }))
            return
          } catch {
            /* fall through to window.close */
          }
        }
        try {
          window.close()
        } catch {
          /* Edge/Chrome may refuse script-close for a window it did not open. */
        }
        setTimeout(() => {
          try {
            if (!window.closed) this.notify(this.t('useWindowClose'))
          } catch {
            /* the page is already gone */
          }
        }, 280)
      }

      setWindowPinned(pinned) {
        if (!isWebViewHost()) return
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-pin', pinned: Boolean(pinned) }))
        } catch {
          /* noop */
        }
      }

      minimizeWindow() {
        if (!isWebViewHost()) return
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-minimize' }))
        } catch {
          /* noop */
        }
      }

      beginChatWindowResize(edge) {
        if (!isWebViewHost()) return
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-resize-start', edge }))
        } catch {
          /* noop */
        }
      }

      moveChatWindowResize(edge, dx, dy) {
        if (!isWebViewHost()) return
        try {
          window.chrome.webview.postMessage(
            JSON.stringify({ type: 'dqc-resize-move', edge, dx: Number(dx), dy: Number(dy) }),
          )
        } catch {
          /* noop */
        }
      }

      finishChatWindowResize() {
        if (!isWebViewHost()) return
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-resize-end' }))
        } catch {
          /* noop */
        }
      }

      focusInput() {
        const focusNonce = this.focusNonce + 1
        this.focusNonce = focusNonce
        this.store.set({ focusNonce })
      }

      setDraft(draft) {
        this.store.set({ draft, error: '', errorKind: '' })
      }

      toggleMenu(name) {
        const state = this.store.get()
        if (name === 'history') {
          const opening = !state.historyOpen
          this.store.set({ historyOpen: opening, menuOpen: false, permissionMenuOpen: false, modelMenuOpen: false })
          if (opening) {
            this.refreshArchivedSessions()
            try {
              if (this.ctx.sessions && typeof this.ctx.sessions.refresh === 'function') {
                Promise.resolve(this.ctx.sessions.refresh()).then(() => this.store.set({ archivedStamp: Date.now() }))
              }
            } catch {
              /* keep the stale list rather than an empty one */
            }
          }
        } else {
          this.store.set({ menuOpen: !state.menuOpen, historyOpen: false, permissionMenuOpen: false, modelMenuOpen: false })
        }
      }

      closeMenus() {
        this.store.set({ historyOpen: false, menuOpen: false, permissionMenuOpen: false, modelMenuOpen: false })
      }

      async retry() {
        const state = this.store.get()
        this.store.set({ error: '', errorKind: '', loading: true })
        try {
          if (state.sessionId && this.sessionExists(state.sessionId)) {
            await this.attach(state.sessionId)
          } else {
            this.store.set({ sessionId: null, hasSession: false })
            await this.ensureSession()
          }
        } catch (error) {
          this.store.set({ error: this.friendlyError(error, 'sessionError'), errorKind: 'session' })
        } finally {
          this.store.set({ loading: false })
        }
      }

      setGeometry(patch) {
        const state = this.store.get()
        const next = normalizeGeometry({ ...state.geometry, ...patch }, state.geometry)
        this.store.set({ geometry: next })
      }

      setBubble(patch) {
        const state = this.store.get()
        const next = this.normalizeBubble({ ...state.bubble, ...patch })
        this.store.set({ bubble: next })
      }

      persist() {
        const state = this.store.get()
        savePrefs({
          panel: state.geometry,
          bubble: state.bubble,
          hiddenBubble: state.hiddenBubble,
          sessionId: state.sessionId,
          history: state.history,
          goneSessions: state.goneSessions,
          skin: state.skin,
          colorMode: state.colorMode,
          colorModePinned: state.colorModePinned === true,
          shotSessionId: state.shotSessionId,
          skinCustom: state.skinCustom,
          workspaceId: state.workspaceId,
        })
      }

      rememberSession(sessionId) {
        if (typeof sessionId !== 'string' || sessionId.length === 0) return
        const history = [sessionId, ...this.store.get().history.filter((id) => id !== sessionId)].slice(0, 12)
        this.store.set({ history })
        this.persist()
      }

      sessionRow(sessionId) {
        try {
          const snapshot = this.ctx.sessions.list.getSnapshot()
          if (snapshot && snapshot.byId) return snapshot.byId[sessionId]
        } catch {
          /* the list may still be warming up */
        }
        return undefined
      }

      sessionExists(sessionId) {
        if (!sessionId) return false
        if (this.sessionRow(sessionId)) return true
        try {
          return Boolean(this.ctx.sessions.binding(sessionId))
        } catch {
          return false
        }
      }

      // All sessions visible in the DSH session list, newest first.
      setColorMode(mode) {
        const next = ['system', 'light', 'dark'].includes(mode) ? mode : 'system'
        this.store.set({ colorMode: next, colorModePinned: true })
        this.persist()
      }

      openFocus() {
        this.store.set({ focusOpen: true, menuOpen: false, historyOpen: false })
      }

      closeFocus() {
        this.store.set({ focusOpen: false })
      }

      toggleFocus() {
        if (this.store.get().focusOpen) this.closeFocus()
        else this.openFocus()
      }

      openSettings() {
        this.store.set({ settingsOpen: true, menuOpen: false, historyOpen: false })
      }

      closeSettings() {
        this.store.set({ settingsOpen: false })
      }

      setSkin(skinId) {
        const next = typeof skinId === 'string' && skinId.length > 0 ? skinId : 'frost'
        this.store.set({ skin: next })
        this.persist()
        // A chat background would paint over the skin, so choosing a skin clears it.
        void this.clearChatBackground()
      }

      async clearChatBackground() {
        try {
          const response = await fetch('/dsh-quick-chat-appearance', { cache: 'no-store' })
          if (!response.ok) return
          const current = await response.json().catch(() => null)
          if (!current || (current.chatBackgroundType !== 'color' && current.chatBackgroundType !== 'image')) return
          await fetch('/dsh-quick-chat-appearance', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ chatBackgroundType: 'none' }),
          })
        } catch {
          /* an older Host has no appearance API; the skin still applies */
        }
      }

      setSkinColor(key, value) {
        if (key !== 'bg' && key !== 'accent' && key !== 'grain') return
        const current = this.store.get().skinCustom || {}
        const next = { ...current, [key]: String(value || '') }
        this.store.set({ skin: 'custom', skinCustom: next })
        this.persist()
      }

      isArchivedSession(sessionId) {
        if (!sessionId || this.archivedSessionIds.size === 0) return false
        const bare = String(sessionId).replace(/^session-/, '')
        return this.archivedSessionIds.has(sessionId) || this.archivedSessionIds.has(bare) || this.archivedSessionIds.has('session-' + bare)
      }

      async refreshArchivedSessions() {
        try {
          const response = await fetch('/dsh-quick-chat-appearance/archived-sessions', { cache: 'no-store' })
          if (!response.ok) return
          const payload = await response.json()
          const ids = payload && Array.isArray(payload.ids) ? payload.ids : []
          const bare = new Set()
          for (const id of ids) {
            const text = String(id)
            bare.add(text)
            bare.add(text.replace(/^session-/, ''))
          }
          this.archivedSessionIds = bare
          this.store.set({ archivedStamp: Date.now() })
        } catch {
          /* the host route only exists after a DSH restart; keep the unfiltered list */
        }
      }

      listSessions(limit = 24) {
        try {
          const snapshot = this.ctx.sessions.list.getSnapshot()
          if (!snapshot || !snapshot.byId) return []
          const current = this.store.get().sessionId
          const gone = new Set(this.store.get().goneSessions || [])
          return Object.entries(snapshot.byId)
            .map(([id, summary]) => ({ id, summary }))
            .filter(
              (row) =>
                row &&
                row.summary &&
                (!row.summary.blank || row.id === current) &&
                !gone.has(row.id) &&
                !this.isArchivedSession(row.id) &&
                row.summary.deleted !== true &&
                !row.summary.deletedAt,
            )
            .sort((a, b) => (Number(b.summary.updatedAt) || 0) - (Number(a.summary.updatedAt) || 0))
            .slice(0, limit)
        } catch {
          return []
        }
      }

      workspaceService() {
        try {
          if (this.ctx && typeof this.ctx.get === 'function') return this.ctx.get('workspaces')
          return this.ctx ? this.ctx.workspaces : undefined
        } catch {
          return undefined
        }
      }

      listWorkspaces() {
        try {
          const service = this.workspaceService()
          const snapshot =
            service && service.list && typeof service.list.getSnapshot === 'function'
              ? service.list.getSnapshot()
              : null
          const items = snapshot && Array.isArray(snapshot.items) ? snapshot.items : []
          return items
            .map((item) => ({
              id: String((item && (item.workspaceId || item.id)) || ''),
              title: String((item && item.title) || ''),
              path: String((item && item.path) || ''),
            }))
            .filter((item) => item.id)
        } catch {
          return []
        }
      }

      refreshWorkspaces() {
        const workspaces = this.listWorkspaces()
        const known = workspaces.some((item) => item.id === this.store.get().workspaceId)
        this.store.set({ workspaces, workspaceId: known ? this.store.get().workspaceId : '' })
        return workspaces
      }

      workspaceName(id) {
        const state = this.store.get()
        const hit = state.workspaces.find((item) => item.id === id)
        const raw =
          hit && (hit.title || hit.path)
            ? String(hit.title || String(hit.path).replace(/[\\/]+$/, '').split(/[\\/]/).pop() || '')
            : ''
        if (!raw) return ''
        return raw.length > 12 ? raw.slice(0, 12) + '…' : raw
      }

      workspaceLabel() {
        const state = this.store.get()
        const wanted = state.workspaceId
        const name = this.workspaceLabelText()
        const differs = Boolean(wanted) !== Boolean(state.sessionWorkspaceId) || (wanted && wanted !== state.sessionWorkspaceId)
        return differs && name !== this.tr('未选择', 'None') ? '→' + name : name
      }

      workspaceLabelText() {
        const state = this.store.get()
        const wanted = state.workspaceId
        const hit = state.workspaces.find((item) => item.id === wanted)
        const raw = hit && (hit.title || hit.path)
          ? String(hit.title || String(hit.path).replace(/[\\/]+$/, '').split(/[\\/]/).pop() || '')
          : ''
        if (!raw) return this.tr('未选择', 'None')
        return raw.length > 4 ? raw.slice(0, 4) + '…' : raw
      }

      workspaceLocked() {
        const state = this.store.get()
        const messages = Array.isArray(state.messages) ? state.messages : []
        if (messages.length > 0) return true
        if (state.running === true) return true
        const attachments = Array.isArray(state.attachments) ? state.attachments : []
        return attachments.length > 0
      }

      async toggleWorkspaceMenu() {
        const open = this.store.get().workspaceMenuOpen
        if (open) {
          this.store.set({ workspaceMenuOpen: false })
          return
        }
        await this.waitForWorkspacesReady()
        this.refreshWorkspaces()
        this.store.set({ workspaceMenuOpen: true })
      }

      toggleCreateDetail() {
        this.store.set({ createDetailOpen: !this.store.get().createDetailOpen })
      }

      pickWorkspace(id) {
        const next = typeof id === 'string' && id ? id : ''
        this.store.set({ workspaceId: next, workspaceMenuOpen: false })
        this.persist()
      }

      waitForWorkspacesReady(timeoutMs = 2200) {
        try {
          const service = this.workspaceService()
          if (!service || !service.list || typeof service.list.getSnapshot !== 'function') return Promise.resolve(false)
          const current = service.list.getSnapshot()
          if (!current || current.phase === 'ready') return Promise.resolve(true)
          return new Promise((resolve) => {
            let settled = false
            let unsubscribe = null
            const finish = (value) => {
              if (settled) return
              settled = true
              if (typeof unsubscribe === 'function') unsubscribe()
              clearTimeout(timer)
              resolve(value)
            }
            const timer = setTimeout(() => finish(false), timeoutMs)
            if (typeof service.list.subscribe === 'function') {
              unsubscribe = service.list.subscribe(() => {
                const snapshot = service.list.getSnapshot()
                if (snapshot && snapshot.phase === 'ready') finish(true)
              })
            } else {
              finish(false)
            }
          })
        } catch {
          return Promise.resolve(false)
        }
      }

      quickWorkspaceLeaf(path) {
        const clean = String(path || '').replace(/[\\/]+$/, '')
        return clean.split(/[\\/]/).pop() || ''
      }

      quickWorkspaceParent(path) {
        const clean = String(path || '').replace(/[\\/]+$/, '')
        const index = Math.max(clean.lastIndexOf('\\'), clean.lastIndexOf('/'))
        return index > 0 ? clean.slice(0, index) : clean
      }

      /**
       * Keep quick-chat sessions under the dedicated ChatWindow Workspace.
       * Create the directory and register the Workspace when it does not exist.
       */
      ensureQuickWorkspace() {
        if (!this.quickWorkspacePromise) {
          this.quickWorkspacePromise = this.resolveQuickWorkspace()
            .then((workspaceId) => {
              if (!workspaceId) this.quickWorkspacePromise = null
              return workspaceId
            })
            .catch((error) => {
              this.quickWorkspacePromise = null
              console.warn('[quick-chat] could not prepare ChatWindow workspace', error)
              return null
            })
        }
        return this.quickWorkspacePromise
      }

      async resolveQuickWorkspace() {
        await this.waitForWorkspacesReady()
        const service = this.workspaceService()
        const workspaceSnapshot = service && service.list && typeof service.list.getSnapshot === 'function' ? service.list.getSnapshot() : null
        const items = workspaceSnapshot && Array.isArray(workspaceSnapshot.items) ? workspaceSnapshot.items : []
        if (items.length === 0) return null
        const existing = items.find(
          (item) =>
            String(item && item.title ? item.title : '').trim().toLowerCase() === 'chatwindow' ||
            this.quickWorkspaceLeaf(item && item.path).toLowerCase() === 'chatwindow',
        )
        if (existing) return existing.workspaceId || existing.id || null

        const sessionSnapshot = this.ctx.sessions.list.getSnapshot()
        const current = sessionSnapshot && sessionSnapshot.current ? sessionSnapshot.byId[sessionSnapshot.current] : undefined
        const currentWorkspace = current && current.cwd ? items.find((item) => item.path === current.cwd) : undefined
        const legacyQuick = items.find((item) => String(item && item.title ? item.title : '').trim() === '快捷对话')
        let basePath = legacyQuick && legacyQuick.path
          ? this.quickWorkspaceParent(legacyQuick.path)
          : currentWorkspace && currentWorkspace.path
            ? currentWorkspace.path
            : items[0] && items[0].path
              ? items[0].path
              : ''
        if (!basePath) return null
        basePath = String(basePath).replace(/[\\/]+$/, '')

        const directory = this.ctx.remote && this.ctx.remote.directoryPicker
        let targetPath = ''
        if (directory && typeof directory.list === 'function') {
          try {
            const listed = await directory.list(basePath)
            const value = listed && listed.ok !== false ? listed.value : null
            const entries = value && Array.isArray(value.entries) ? value.entries : []
            const found = entries.find((entry) => String(entry && entry.name ? entry.name : '').toLowerCase() === 'chatwindow')
            if (found && found.path) targetPath = String(found.path)
          } catch {
            /* fall through to create */
          }
        }
        if (!targetPath && directory && typeof directory.createDirectory === 'function') {
          try {
            const made = await directory.createDirectory(basePath, 'ChatWindow')
            if (made && made.ok !== false) {
              targetPath = typeof made.value === 'string' ? made.value : ''
            }
          } catch {
            /* fall through to the joined path */
          }
        }
        if (!targetPath) {
          const separator = basePath.includes('\\') ? '\\' : '/'
          targetPath = `${basePath}${separator}ChatWindow`
        }

        const workspaceRemote = this.ctx.remote && this.ctx.remote.workspace
        if (!workspaceRemote || typeof workspaceRemote.create !== 'function') return null
        const result = await workspaceRemote.create({ path: targetPath })
        if (!result || result.ok === false) {
          console.warn('[quick-chat] ChatWindow workspace registration failed', result && result.error)
          return null
        }
        return result.value && result.value.workspace ? result.value.workspace.workspaceId : null
      }

      async createQuickSession() {
        const note = (text) => {
          try {
            this.store.set({ lastCreateNote: String(text).slice(0, 200) })
          } catch {
            /* noop */
          }
        }
        const hostCreate = async (payload) => {
          const response = await fetch('/dsh-quick-chat-new-session', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          })
          const result = await response.json().catch(() => null)
          if (!result || !result.ok || !result.sessionId) {
            throw new Error((result && result.reason) || 'host create failed')
          }
          return result.sessionId
        }

        const all = this.listWorkspaces()
        const idOf = (item) => (item && (item.workspaceId || item.id)) || ''
        const pathOf = (item) => (item && (item.path || (item.workspace && item.workspace.path))) || ''

        const preferred = this.store.get().workspaceId
        if (preferred) {
          const hit = all.find((item) => idOf(item) === preferred)
          const attempted = []
          try {
            const created = await hostCreate({ workspaceId: preferred })
            note('')
            this.notify(this.tr('已在所选工作区新建会话', 'New session in that workspace'))
            return created
          } catch (error) {
            attempted.push('ws:' + String((error && error.message) || error).slice(0, 60))
          }
          const cwd = pathOf(hit)
          if (cwd) {
            try {
              const created = await hostCreate({ cwd })
              note('')
              this.notify(this.tr('已在该目录新建会话', 'New session in that folder'))
              return created
            } catch (error) {
              attempted.push('cwd:' + String((error && error.message) || error).slice(0, 60))
            }
          }
          note(this.tr('所选工作区没建成，已改为未分组', 'Could not use that workspace, created ungrouped'))
          this.store.set({ lastCreateDetail: attempted.join(' | ').slice(0, 400) })
          console.warn('[quick-chat] create session failed', attempted)
          this.notify(this.tr('所选工作区没建成，已改为未分组', 'Could not use that workspace, created ungrouped'))
        }
        try {
          const ensured = await this.ensureQuickWorkspace()
          const fresh = ensured ? this.listWorkspaces() : all
          const pool = fresh.length > 0 ? fresh : all
          const hit = pool.find((item) => idOf(item) === ensured)
          const cwd = pathOf(hit)
          if (cwd) {
            try {
              return await hostCreate({ cwd })
            } catch (error) {
              console.warn('[quick-chat] ensured workspace create failed', error)
            }
          }
        } catch (error) {
          console.warn('[quick-chat] ChatWindow session create failed', error)
        }
        return this.ctx.sessions.create()
      }

      waitForListReady() {
        try {
          const snapshot = this.ctx.sessions.list.getSnapshot()
          if (snapshot && snapshot.phase === 'ready') return Promise.resolve(true)
        } catch {
          return Promise.resolve(false)
        }
        return new Promise((resolve) => {
          let settled = false
          let unsubscribe = null
          const finish = (value) => {
            if (settled) return
            settled = true
            if (typeof unsubscribe === 'function') unsubscribe()
            clearTimeout(timer)
            resolve(value)
          }
          const timer = setTimeout(() => finish(false), 2500)
          try {
            unsubscribe = this.ctx.sessions.list.subscribe(() => {
              const snapshot = this.ctx.sessions.list.getSnapshot()
              if (snapshot && snapshot.phase === 'ready') finish(true)
            })
          } catch {
            finish(false)
          }
        })
      }

      syncMeta() {
        const state = this.store.get()
        const sessionId = state.sessionId
        const row = sessionId ? this.sessionRow(sessionId) : undefined
        const title = row && !row.blank ? cleanTitle(row.title) || cleanTitle(row.displayTitle) : ''
        const patch = { listTick: (state.listTick || 0) + 1 }
        if (title !== state.title) patch.title = title
        if (sessionId && row) patch.hasSession = true
        this.store.set(patch)

        if (!sessionId || !this.session || this.attaching) return
        try {
          const binding = this.ctx.sessions.binding(sessionId)
          if (binding && binding !== this.binding) this.attach(sessionId).catch(() => {})
        } catch {
          /* reconnect in progress */
        }
      }

      async ensureSession() {
        if (this.ensurePromise) return this.ensurePromise
        if (this.session) return this.session
        this.ensurePromise = (async () => {
          const currentId = this.store.get().sessionId
          if (currentId) {
            let exists = this.sessionExists(currentId)
            if (!exists) {
              const ready = await this.waitForListReady()
              exists = ready && this.sessionExists(currentId)
            }
            if (exists) {
              await this.attach(currentId)
              return this.session
            }
            this.store.set({ sessionId: null, hasSession: false })
          }

          this.store.set({ loading: true, error: '', errorKind: '' })
          const created = await this.createQuickSession()
          this.rememberSession(created)
          this.store.set({ sessionId: created, title: '', messages: [], streamingText: '', running: false, error: '', hasSession: true })
          await this.attach(created)
          this.preferencesPendingSession = created
          await this.applySessionPreferences()
          return this.session
        })()
          .catch((error) => {
            this.store.set({ error: this.friendlyError(error, 'createError'), errorKind: 'session', loading: false })
            throw error
          })
          .finally(() => {
            this.ensurePromise = null
            this.store.set({ loading: false })
          })
        return this.ensurePromise
      }

      permissionFromRow(row) {
        const sandbox = String((row && (row.sandbox || row.sandboxMode)) || '')
        const approval = String((row && (row.approval || row.approvalPolicy || row.approvalMode)) || '')
        if (sandbox === 'read-only') return 'read-only'
        if (sandbox === 'danger-full-access' || approval === 'never') return 'danger-full-access'
        if (sandbox === 'workspace-write') {
          if (approval === 'auto' || approval === 'auto-review' || row.autoReview === true) return 'auto'
          return 'workspace-write'
        }
        if (!sandbox && approval === 'ask') return 'auto'
        return ''
      }

      readFace(name) {
        try {
          const projections = this.session && this.session.projections
          if (!projections || typeof projections.faceOf !== 'function') return null
          const face = projections.faceOf(name)
          return face && typeof face.getSnapshot === 'function' ? face.getSnapshot() : null
        } catch {
          return null
        }
      }

      normalizePermissionValue(value) {
        const raw = String(value || '')
        if (raw === 'read-only' || raw === 'workspace-write' || raw === 'danger-full-access' || raw === 'auto') return raw
        if (raw === 'auto-review' || raw === 'ask') return 'auto'
        if (raw === 'never') return 'danger-full-access'
        return ''
      }

      modelTouchedFor(sessionId) {
        if (!sessionId) return false
        return this.store.get().touchedBySession && this.store.get().touchedBySession[sessionId]
          ? this.store.get().touchedBySession[sessionId].model === true
          : false
      }

      permissionTouchedFor(sessionId) {
        if (!sessionId) return false
        return this.store.get().touchedBySession && this.store.get().touchedBySession[sessionId]
          ? this.store.get().touchedBySession[sessionId].permission === true
          : false
      }

      markTouched(sessionId, field) {
        if (!sessionId) return
        const map = this.store.get().touchedBySession || {}
        const next = { ...map, [sessionId]: { ...(map[sessionId] || {}), [field]: true } }
        this.store.set({ touchedBySession: next })
      }

      syncSessionMeta(sessionId) {
        try {
          const row = this.sessionRow(sessionId) || {}
          const patch = {}

          // 真源：会话自己的投影（切换历史会话时必须按新会话重读）
          const permissionSel = this.readFace('permissions')
          const permissionValue = permissionSel && permissionSel.currentValue ? String(permissionSel.currentValue) : ''
          const normalized = this.normalizePermissionValue(permissionValue)
          const preset = normalized || this.permissionFromRow(row)
          patch.permission = preset || ''
          patch.permissionTouched = this.permissionTouchedFor(sessionId)

          const modelSel = this.readFace('modelSelection')
          const activeSel = (modelSel && (modelSel.next || modelSel.lastUsed)) || null
          const rowModel = row.model || row.modelId || (this.session && this.session.model)
          const rowProvider = row.provider || row.providerId || (this.session && this.session.provider)
          if (activeSel && activeSel.model) {
            patch.sessionModel = activeSel.model
            patch.modelSelection = {
              provider: activeSel.provider,
              model: activeSel.model,
              ...(activeSel.reasoningEffort ? { reasoningEffort: activeSel.reasoningEffort } : {}),
            }
            patch.modelTouched = this.modelTouchedFor(sessionId)
          } else if (typeof rowModel === 'string' && rowModel) {
            const effort = row.reasoningEffort || row.reasoning
            patch.sessionModel = rowModel
            patch.modelSelection = {
              provider: typeof rowProvider === 'string' ? rowProvider : (this.store.get().modelSelection || {}).provider,
              model: rowModel,
              ...(typeof effort === 'string' && effort ? { reasoningEffort: effort } : {}),
            }
            patch.modelTouched = this.modelTouchedFor(sessionId)
          }
          const touchedModel = this.modelTouchedFor(sessionId)
          const touchedPermission = this.permissionTouchedFor(sessionId)
          patch.modelTouched = touchedModel
          patch.permissionTouched = touchedPermission
          const workspaces = this.listWorkspaces()
          if (workspaces.length > 0 && this.store.get().workspaces.length !== workspaces.length) {
            patch.workspaces = workspaces
          }
          let workspaceId = row.workspaceId || (this.session && this.session.workspaceId) || ''
          if (!workspaceId) {
            const cwd = String(row.cwd || (this.session && this.session.cwd) || '').replace(/[\\/]+$/, '').toLowerCase()
            if (cwd) {
              const hit = workspaces.find((item) => String(item.path || '').replace(/[\\/]+$/, '').toLowerCase() === cwd)
              if (hit) workspaceId = hit.id
            }
          }
          if (typeof workspaceId === 'string' && workspaceId) patch.sessionWorkspaceId = workspaceId
          if (Object.keys(patch).length > 0) this.store.set(patch)
        } catch (error) {
          console.warn('[quick-chat] session meta sync skipped', error)
        }
      }

      reportActive(panelOpen) {
    try {
      void fetch('/dsh-quick-chat-active', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-dq-token': __dqToken },
        body: JSON.stringify({ sessionId: this.sessionId || '', panelOpen: panelOpen !== false }),
      }).catch(() => {})
    } catch (error) {
      /* 上报失败不影响面板 */
    }
  }

  async attach(sessionId) {
    this.sessionId = sessionId
    this.reportActive(true)
        if (!sessionId) throw new Error('missing session id')
        this.attaching = true
        this.cleanupSession()
        const token = ++this.attachToken
        try {
          // `binding(id)` only borrows an already-retained session. A standalone
          // window has nothing open yet, so retain it first (this is also what
          // makes the quick session live without the main window).
          let reference = null
          if (typeof this.ctx.sessions.retain === 'function') {
            try {
              reference = this.ctx.sessions.retain(sessionId, { source: 'quick-chat' })
              await reference.ready
            } catch (error) {
              console.warn('[quick-chat] session retain failed', error)
              try {
                if (reference) reference.release()
              } catch {
                /* noop */
              }
              reference = null
            }
          }
          let binding = null
          try {
            binding = this.ctx.sessions.binding(sessionId)
          } catch {
            binding = null
          }
          if (!binding) {
            if (typeof this.ctx.sessions.refresh === 'function') {
              await this.ctx.sessions.refresh().catch(() => {})
            }
            binding = this.ctx.sessions.binding(sessionId)
          }
          if (!binding) {
            try {
              if (reference) reference.release()
            } catch {
              /* noop */
            }
            throw new Error('Session is not addressable')
          }
          if (token !== this.attachToken) {
            try {
              if (reference) reference.release()
            } catch {
              /* noop */
            }
            return
          }
          this.reference = reference
          this.binding = binding
          this.session = binding.session
          this.syncSessionMeta(sessionId)
          this.store.set({ loading: true, ready: false, error: '', errorKind: '' })
          this.eventUnsub = binding.eventSource.subscribe(() => this.scheduleRebuild())
          this.sessionUnsub = binding.session.subscribe(() => this.scheduleRebuild())
          try {
            const projections = binding.session && binding.session.projections
            this.faceUnsubs = this.faceUnsubs || []
            for (const name of ['modelSelection', 'permissions']) {
              try {
                const face = projections.faceOf(name)
                if (face && typeof face.subscribe === 'function') {
                  this.faceUnsubs.push(face.subscribe(() => this.syncSessionMeta(sessionId)))
                }
              } catch {
                /* projection missing on old sessions */
              }
            }
            this.questionFace = projections && typeof projections.faceOf === 'function' ? projections.faceOf('userQuestions') : null
            if (this.questionFace && typeof this.questionFace.subscribe === 'function') {
              this.questionUnsub = this.questionFace.subscribe(() => this.scheduleRebuild())
            }
          } catch (error) {
            console.warn('[quick-chat] userQuestions projection unavailable', error)
            this.questionFace = null
            this.questionUnsub = null
          }
          this.rebuild()
          if (typeof binding.session.open === 'function') {
            try {
              await binding.session.open()
            } catch (error) {
              console.warn('[quick-chat] session.open failed, trying stage fallback', error)
              try {
                this.ctx.sessions.open(sessionId)
              } catch {
                /* the panel will show the session error below */
              }
            }
          }
          if (token !== this.attachToken) return
          if (!this.questionFace) {
            try {
              const projections = binding.session && binding.session.projections
              this.questionFace = projections && typeof projections.faceOf === 'function' ? projections.faceOf('userQuestions') : null
              if (this.questionFace && typeof this.questionFace.subscribe === 'function') {
                this.questionUnsub = this.questionFace.subscribe(() => this.scheduleRebuild())
              }
            } catch (error) {
              console.warn('[quick-chat] userQuestions projection unavailable after open', error)
            }
          }
          this.store.set({ loading: false, ready: true, hasSession: true })
          this.rebuild()
        } catch (error) {
          if (token === this.attachToken) {
            this.store.set({
              loading: false,
              ready: false,
              error: this.friendlyError(error, 'sessionError'),
              errorKind: 'session',
            })
          }
          throw error
        } finally {
          if (token === this.attachToken) this.attaching = false
        }
      }

      cleanupSession() {
        this.attachToken += 1
        if (this.rebuildFrame !== null) {
          cancelAnimationFrame(this.rebuildFrame)
          this.rebuildFrame = null
        }
        if (typeof this.eventUnsub === 'function') this.eventUnsub()
        if (typeof this.sessionUnsub === 'function') this.sessionUnsub()
        if (typeof this.questionUnsub === 'function') this.questionUnsub()
        if (Array.isArray(this.faceUnsubs)) {
          for (const off of this.faceUnsubs) {
            try {
              if (typeof off === 'function') off()
            } catch {
              /* noop */
            }
          }
        }
        this.faceUnsubs = []
        this.eventUnsub = null
        this.sessionUnsub = null
        this.questionFace = null
        this.questionUnsub = null
        for (const entry of this.liveQuestionRequests.values()) {
          try {
            const error = new Error('ASK_CANCELLED')
            error.code = 'ASK_CANCELLED'
            entry.reject(error)
          } catch {
            /* noop */
          }
        }
        this.liveQuestionRequests.clear()
        for (const entry of this.approvalRequests.values()) {
          try {
            entry.finish('cancelled')
          } catch {
            /* noop */
          }
        }
        this.approvalRequests.clear()
        this.store.set({ approvals: [] })
        if (this.reference && typeof this.reference.release === 'function') {
          try {
            this.reference.release()
          } catch {
            /* noop */
          }
        }
        this.reference = null
        this.session = null
        this.binding = null
      }

      scheduleRebuild() {
        if (this.rebuildFrame !== null) return
        this.rebuildFrame = requestAnimationFrame(() => {
          this.rebuildFrame = null
          this.rebuild()
        })
      }

      async loadOlder() {
        const session = this.session
        if (!session || typeof session.loadOlder !== 'function') return false
        if (this.olderLoading) return false
        if (!session.hasMore) return false
        this.olderLoading = true
        this.store.set({ loadingOlder: true, olderError: false })
        let timer = null
        try {
          const timeout = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('older page timed out')), 12000)
          })
          await Promise.race([session.loadOlder(), timeout])
          if (timer) clearTimeout(timer)
          this.rebuild()
          return true
        } catch (error) {
          if (timer) clearTimeout(timer)
          console.warn('[quick-chat] load older failed', error)
          this.store.set({ olderError: true })
          setTimeout(() => {
            if (this.store.get().olderError) this.store.set({ olderError: false })
          }, 5000)
          return false
        } finally {
          this.olderLoading = false
          this.store.set({ loadingOlder: false })
        }
      }

      rebuild() {
        if (!this.binding || !this.session) return
        let entries = []
        let snapshot = null
        try {
          const windowSnapshot = this.binding.eventSource.getSnapshot()
          entries = windowSnapshot && Array.isArray(windowSnapshot.entries) ? windowSnapshot.entries : []
          snapshot = this.session.getSnapshot()
        } catch (error) {
          console.warn('[quick-chat] could not read session state', error)
          return
        }
        const state = this.store.get()
        const t = makeTranslator(state.lang)
        const derived = deriveTranscript(entries, snapshot, t)
        let activeQuestions = []
        const settledQuestionIds = new Set()
        const activeQuestionCallIds = new Set()
        let haveQuestionFace = false
        try {
          const faceSnapshot = this.questionFace && typeof this.questionFace.getSnapshot === 'function' ? this.questionFace.getSnapshot() : null
          haveQuestionFace = Boolean(faceSnapshot && typeof faceSnapshot === 'object')
          if (faceSnapshot && Array.isArray(faceSnapshot.active)) {
            activeQuestions = faceSnapshot.active
          } else if (faceSnapshot && faceSnapshot.questions && Array.isArray(faceSnapshot.questions.active)) {
            activeQuestions = faceSnapshot.questions.active
          }
          const settled = faceSnapshot && Array.isArray(faceSnapshot.settled)
            ? faceSnapshot.settled
            : faceSnapshot && faceSnapshot.questions && Array.isArray(faceSnapshot.questions.settled)
              ? faceSnapshot.questions.settled
              : []
          for (const batch of activeQuestions) {
            if (batch && typeof batch.callId === 'string') activeQuestionCallIds.add(batch.callId)
          }
          for (const row of settled) {
            if (row && typeof row.callId === 'string') settledQuestionIds.add(row.callId)
          }
        } catch (error) {
          console.warn('[quick-chat] could not read userQuestions projection', error)
        }
        const mergedQuestions = new Map()
        for (const batch of derived.questions || []) {
          if (batch && batch.callId) mergedQuestions.set(batch.callId, batch)
        }
        for (const batch of activeQuestions) {
          if (!batch || !batch.callId) continue
          const normalized = normalizeQuestionItems(batch.questions)
          if (normalized.length > 0) {
            mergedQuestions.set(batch.callId, {
              callId: batch.callId,
              questions: normalized,
              state: batch.state === 'continued' ? 'continued' : 'open',
            })
          }
        }
        for (const [key, entry] of [...this.liveQuestionRequests]) {
          if (!entry || !Array.isArray(entry.questions) || entry.questions.length === 0 || !entry.sessionId) {
            this.liveQuestionRequests.delete(key)
            continue
          }
          // 我们接管了所有会话：别的会话里的 live 提问要留着，
          // 删掉它会让原请求永远悬着（DSH 只能干等到超时）。
          if (entry.sessionId && entry.sessionId !== state.sessionId) continue
          const ids = new Set(entry.questions.map((question) => question.id).filter(Boolean))
          const match = [...mergedQuestions.values()].find(
            (batch) =>
              batch &&
              Array.isArray(batch.questions) &&
              batch.questions.some((question) => question && ids.has(question.id)),
          )
          const callId = match && match.callId ? match.callId : key
          if (callId !== key) {
            this.liveQuestionRequests.delete(key)
            entry.callId = callId
            this.liveQuestionRequests.set(callId, entry)
          }
          mergedQuestions.set(callId, { callId, questions: entry.questions, state: 'open' })
        }
        const dismissed = state.dismissedQuestions && typeof state.dismissedQuestions === 'object' ? state.dismissedQuestions : {}
        const dismissedQuestions = {}
        for (const callId of mergedQuestions.keys()) {
          if (dismissed[callId]) dismissedQuestions[callId] = true
        }
        activeQuestions = [...mergedQuestions.values()].filter((batch) => {
          if (!batch || dismissedQuestions[batch.callId]) return false
          // Asked through this panel and still waiting for an answer: always show it.
          if (this.liveQuestionRequests.has(batch.callId)) return true
          // Without the projection we cannot tell open from settled; keep the old behaviour.
          if (!haveQuestionFace) return !settledQuestionIds.has(batch.callId)
          // With the projection, only its live batches are really waiting.
          return activeQuestionCallIds.has(batch.callId)
        })
        const questionDrafts = {}
        const questionStates = {}
        for (const batch of activeQuestions) {
          if (!batch || !batch.callId) continue
          const previousDrafts = state.questionDrafts && state.questionDrafts[batch.callId] ? state.questionDrafts[batch.callId] : {}
          const drafts = {}
          for (const question of batch.questions || []) {
            if (!question || typeof question.id !== 'string') continue
            const previous = previousDrafts[question.id]
            drafts[question.id] = previous
              ? { selected: [...previous.selected], custom: previous.custom }
              : { selected: [], custom: '' }
          }
          questionDrafts[batch.callId] = drafts
          if (batch.state === 'continued') {
            questionStates[batch.callId] = { status: 'continued' }
          } else if (this.liveQuestionRequests.has(batch.callId)) {
            questionStates[batch.callId] = { status: 'open' }
          } else if (state.questionStates && state.questionStates[batch.callId]) {
            const previous = state.questionStates[batch.callId]
            questionStates[batch.callId] =
              previous.status === 'error' || previous.status === 'submitted' || previous.status === 'blocked'
                ? previous
                : { status: 'blocked', error: trText(state.lang, '这个提问正在 DSH 主窗口等待回答；请在主窗口完成。') }
          } else {
            questionStates[batch.callId] = {
              status: 'blocked',
              error: trText(state.lang, '这个提问正在 DSH 主窗口等待回答；请在主窗口完成。'),
            }
          }
        }
        const row = this.sessionRow(state.sessionId)
        const title = row && !row.blank ? cleanTitle(row.title) || cleanTitle(row.displayTitle) : ''
        const running = derived.running
        const unread = state.unread || (this.wasRunning && !running && !state.open)
        this.wasRunning = running
        this.store.set({
          hasOlder: Boolean(this.session && this.session.hasMore),
          messages: derived.messages,
          streamingText: derived.streamingText,
          questions: activeQuestions,
          questionDrafts,
          questionStates,
          dismissedQuestions,
          status: derived.status,
          running,
          error: derived.error || state.error,
          errorKind: derived.error ? derived.errorKind : state.errorKind,
          title,
          unread,
        })
      }

      attachmentKind(file) {
        if (/^image\/(?:png|jpe?g|webp|gif)$/i.test(file.type || '')) return 'image'
        if (/\.(?:png|jpe?g|webp|gif)$/i.test(file.name || '')) return 'image'
        return 'file'
      }

      imageMediaType(file) {
        if (/^image\/(?:png|jpe?g|webp|gif)$/i.test(file.type || '')) {
          return String(file.type).toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type
        }
        const ext = String(file.name || '').toLowerCase().split('.').pop()
        if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
        if (ext === 'webp') return 'image/webp'
        if (ext === 'gif') return 'image/gif'
        return 'image/png'
      }

      addFiles(fileList) {
        const files = Array.from(fileList || []).filter((file) => file && file.size >= 0)
        if (files.length === 0) return
        const state = this.store.get()
        const room = Math.max(0, 50 - state.attachments.length)
        if (room === 0) {
          this.notify(this.tr('最多添加 50 个附件', 'You can add at most 50 attachments'))
          return
        }
        const next = files.slice(0, room).map((file) => {
          const kind = this.attachmentKind(file)
          return {
            id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            kind,
            file,
            name: file.name || (kind === 'image' ? 'image' : 'file'),
            size: file.size,
            previewUrl: kind === 'image' ? URL.createObjectURL(file) : '',
            status: 'ready',
            progress: 0,
          }
        })
        this.store.set({ attachments: [...state.attachments, ...next] })
      }

      removeAttachment(id) {
        const state = this.store.get()
        if (typeof state.shotAttachmentId === 'string' && state.shotAttachmentId === id) {
          const shotFile = this.store.get().shotFile || ''
          const suffix = shotFile ? `?file=${encodeURIComponent(shotFile)}` : ''
          void fetch(`/dsh-quick-chat-appearance/shot-done${suffix}`, { method: 'POST' }).catch(() => {})
          this.store.set({ shotFile: '', shotAttachmentId: '' })
        }
        const target = state.attachments.find((attachment) => attachment.id === id)
        if (target && target.previewUrl) {
          try {
            URL.revokeObjectURL(target.previewUrl)
          } catch {
            /* noop */
          }
        }
        this.store.set({ attachments: state.attachments.filter((attachment) => attachment.id !== id) })
      }

      updateAttachment(id, patch) {
        const state = this.store.get()
        this.store.set({
          attachments: state.attachments.map((attachment) =>
            attachment.id === id ? { ...attachment, ...patch } : attachment,
          ),
        })
      }

      clearAttachments() {
        const state = this.store.get()
        for (const attachment of state.attachments) {
          if (attachment.previewUrl) {
            try {
              URL.revokeObjectURL(attachment.previewUrl)
            } catch {
              /* noop */
            }
          }
        }
        this.store.set({ attachments: [] })
      }

      readFileBase64(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => {
            const value = typeof reader.result === 'string' ? reader.result : ''
            resolve(value.slice(value.indexOf(',') + 1))
          }
          reader.onerror = () => reject(reader.error || new Error(this.tr('读取文件失败', 'Could not read the file')))
          reader.readAsDataURL(file)
        })
      }

      async uploadAttachment(attachment, sessionId) {
        if (!this.ctx.fileUpload || typeof this.ctx.fileUpload.upload !== 'function') {
          throw new Error(this.tr('当前环境没有文件上传服务', 'File upload is unavailable in this environment'))
        }
        this.updateAttachment(attachment.id, { status: 'uploading', progress: 0 })
        const result = await this.ctx.fileUpload.upload(
          sessionId,
          attachment.file,
          attachment.name,
          undefined,
          (progress) => {
            const total = progress && typeof progress.total === 'number' && progress.total > 0 ? progress.total : 0
            this.updateAttachment(attachment.id, {
              status: 'uploading',
              progress: total > 0 ? Math.min(100, Math.round((progress.loaded / total) * 100)) : 0,
            })
          },
        )
        if (!result || result.ok === false) {
          const message = result && result.error ? result.error.message : this.tr('上传失败', 'Upload failed')
          this.updateAttachment(attachment.id, { status: 'error', error: message })
          throw new Error(message)
        }
        this.updateAttachment(attachment.id, { status: 'ready', progress: 100 })
        return result.value.receiptId
      }

      async buildPromptContent(session, attachments) {
        const content = []
        for (const attachment of attachments) {
          if (attachment.kind === 'image') {
            const data = await this.readFileBase64(attachment.file)
            content.push({
              type: 'image',
              data,
              mediaType: this.imageMediaType(attachment.file),
              ...(attachment.name ? { name: attachment.name } : {}),
            })
          } else {
            const receiptId = await this.uploadAttachment(attachment, session.sessionId)
            content.push({ type: 'file', receiptId })
          }
        }
        return content
      }

      async toggleTeamMode() {
        const next = !this.store.get().teamMode
        const stash = this.store.get().draft
        this.store.set({ teamMode: next, modelMenuOpen: false })
        try {
          this.store.set({ draft: '/team ' + (next ? 'on' : 'off') })
          await this.send()
        } finally {
          if (!this.store.get().draft) this.store.set({ draft: stash })
        }
      }

      // shotRetry 仅供「翻译会话发送失败」的一次性兜底内部使用，
      // 调用方一律不传（默认 false），保证同一轮发送最多重试一次。
      async send(shotRetry = false) {
        const state = this.store.get()
        const text = state.draft.trim()
        const attachments = Array.isArray(state.attachments) ? state.attachments.slice() : []
        if ((!text && attachments.length === 0) || state.busy) return
        let session = this.session
        if (!session) {
          try {
            session = await this.ensureSession()
          } catch {
            return
          }
        }
        // Wait for new-session settings before submitting, including a retry after failure.
        try {
          if (this.ensurePromise) await this.ensurePromise
          if (this.preferencesPendingSession === session.sessionId) await this.applySessionPreferences()
          if (this.session !== session) return
        } catch { return }
        if (this.store.get().busy) return
        // 本次发送的目标是不是「翻译专用会话」：只有它失败才需要归档兜底
        // 两侧都去掉 session- 前缀比较，避免宿主/投影给的 id 前缀不一致判不出来
        const bareShot = String(this.store.get().shotSessionId || '').replace(/^session-/, '')
        const isShotSession = Boolean(bareShot) && bareShot === String(session.sessionId || '').replace(/^session-/, '')
        this.store.set({ busy: true, error: '', errorKind: '' })
        let handle = null
        try {
          const content = await this.buildPromptContent(session, attachments)
          if (text) content.push({ type: 'text', text })
          if (typeof session.beginSubmission === 'function') {
            handle = session.beginSubmission({
              mode: 'queue',
              text,
              attachments: [],
            })
          }
          const result = await session.prompt(content, 'queue', undefined, handle ? handle.requestId : undefined)
          if (result && result.ok === false) {
            if (handle && typeof handle.abandon === 'function') handle.abandon()
            if (!shotRetry && isShotSession) {
              this.store.set({ busy: false })
              const ready = await this.retryShotSendOnce(session.sessionId)
              if (ready) return this.send(true)
            }
            this.store.set({ busy: false, error: formatFailure(result.error) || this.t('sendError'), errorKind: 'send' })
            return
          }
          this.rememberSession(session.sessionId)
          const current = this.store.get()
          this.store.set({
            busy: false,
            draft: current.draft === state.draft ? '' : current.draft,
          })
          this.clearAttachments()
          this.scheduleRebuild()
        } catch (error) {
          if (handle && typeof handle.abandon === 'function') {
            try {
              handle.abandon()
            } catch {
              /* noop */
            }
          }
          this.store.set({ busy: false, error: this.friendlyError(error, 'sendError'), errorKind: 'send' })
          if (!shotRetry && isShotSession) {
            const ready = await this.retryShotSendOnce(session.sessionId)
            if (ready) return this.send(true)
          }
        }
      }

      // 翻译会话「发不出去」时的一次性兜底：清掉 shotSessionId（本地 + 宿主 prefs），
      // 新建一条翻译会话并 attach；随后由调用方以 send(true) 重发一次。
      // 重试入口只有一个，且 send(true) 内部不再进入本函数，所以不会无限循环。
      async retryShotSendOnce(failedSessionId) {
        this.debugShot('sendShotRetry', { failedSessionId })
        this.store.set({ shotSessionId: '' })
        this.persist()
        savePrefs({ shotSessionId: '' })
        try {
          return await this.ensureShotSession()
        } catch (error) {
          this.debugShot('sendShotRetryFail', { error: String((error && error.message) || error) })
          return false
        }
      }

      questionBatch(callId) {
        const state = this.store.get()
        return (Array.isArray(state.questions) ? state.questions : []).find((batch) => batch && batch.callId === callId)
      }

      setQuestionDraft(callId, questionId, patch) {
        const state = this.store.get()
        const drafts = state.questionDrafts && typeof state.questionDrafts === 'object' ? state.questionDrafts : {}
        const batchDrafts = drafts[callId] && typeof drafts[callId] === 'object' ? drafts[callId] : {}
        const current = batchDrafts[questionId] || { selected: [], custom: '' }
        this.store.set({
          questionDrafts: {
            ...drafts,
            [callId]: {
              ...batchDrafts,
              [questionId]: { ...current, ...patch },
            },
          },
        })
      }

      setQuestionSelection(callId, questionId, label) {
        const batch = this.questionBatch(callId)
        if (!batch) return
        const question = (batch.questions || []).find((item) => item && item.id === questionId)
        if (!question) return
        const drafts = this.store.get().questionDrafts || {}
        const batchDrafts = drafts[callId] || {}
        const draft = batchDrafts[questionId] || { selected: [], custom: '' }
        let selected
        if (question.multiSelect) {
          selected = draft.selected.includes(label)
            ? draft.selected.filter((item) => item !== label)
            : [...draft.selected, label]
        } else {
          selected = draft.selected[0] === label ? [] : [label]
        }
        const nextDrafts = {
          ...batchDrafts,
          [questionId]: { ...draft, selected },
        }
        this.store.set({ questionDrafts: { ...drafts, [callId]: nextDrafts } })
        if (batch.questions.length === 1 && !question.multiSelect && selected.length > 0) {
          void this.submitQuestionBatch(callId, false, nextDrafts)
        }
      }

      setQuestionCustom(callId, questionId, custom) {
        this.setQuestionDraft(callId, questionId, { custom })
      }

      dismissQuestion(callId) {
        if (!callId) return
        const current = this.store.get()
        const dismissed = current.dismissedQuestions || {}
        this.store.set({
          dismissedQuestions: { ...dismissed, [callId]: true },
          questions: (Array.isArray(current.questions) ? current.questions : []).filter((batch) => batch.callId !== callId),
        })
      }

      startPendingRelay() {
        if (this.pendingRelayTimer !== null) return
        this.pendingRelayTimer = setInterval(() => this.relayOfficialPending(), 300)
      }

      relayOfficialPending() {
        const uiSession = this.ctx && this.ctx.uiSession
        if (!uiSession || !Array.isArray(uiSession.pendingDomains)) return
        const currentSessionId = this.store.get().sessionId
        for (const domain of uiSession.pendingDomains) {
          if (!domain || !(domain.values instanceof Map)) continue
          for (const [key, entry] of domain.values) {
            if (!entry || typeof entry.delegate !== 'function') continue
            if (this.delegatedPendingKeys.has(key)) continue
            const sessionId = entry.interaction && entry.interaction.sessionId
            if (currentSessionId && sessionId && sessionId !== currentSessionId) continue
            this.delegatedPendingKeys.add(key)
            try {
              const result = entry.delegate()
              if (result && typeof result.catch === 'function') result.catch(() => {})
            } catch {
              /* the next reply will be presented by our own answerer */
            }
          }
        }
      }

      registerRemoteAnswerers() {
        const remote = this.ctx && this.ctx.remote
        if (!remote || typeof remote.$on !== 'function') {
          console.warn('[quick-chat] remote event answerers are unavailable')
          return
        }
        const controller = this
        try {
          const offApproval = remote.$on('approval/request', function (request, next) {
            return controller.onApprovalRequest(this, request, next)
          })
          if (typeof offApproval === 'function') this.remoteUnsubs.push(offApproval)
        } catch (error) {
          console.warn('[quick-chat] approval answerer registration failed', error)
        }
        try {
          const root = this.ctx && this.ctx.root
          if (root && root !== this.ctx && typeof root.on === 'function') {
            const offRootApproval = root.on('approval/request', function (request, next) {
              return controller.onApprovalRequest(this, request, next)
            })
            if (typeof offRootApproval === 'function') this.remoteUnsubs.push(offRootApproval)
            this.debugShot('approvalRootOn', { ok: true })
          } else {
            this.debugShot('approvalRootOn', { ok: false, reason: 'no-root' })
          }
        } catch (error) {
          this.debugShot('approvalRootOn', { ok: false, message: String((error && error.message) || error) })
        }
        try {
          const offQuestion = remote.$on('user-questions/request', function (request, next) {
            return controller.onQuestionRequest(this, request, next)
          })
          if (typeof offQuestion === 'function') this.remoteUnsubs.push(offQuestion)
        } catch (error) {
          console.warn('[quick-chat] question answerer registration failed', error)
        }
      }

      remoteSessionOf(owner, request) {
        try {
          if (this.ctx.sessions && typeof this.ctx.sessions.scopeOf === 'function') {
            const sessionId = this.ctx.sessions.scopeOf(owner)
            if (typeof sessionId === 'string' && sessionId) return sessionId
          }
        } catch {
          /* try the request payload below */
        }
        const agent = request && request.agent
        if (agent && agent.session && typeof agent.session.id === 'string') return agent.session.id
        if (agent && typeof agent.sessionId === 'string') return agent.sessionId
        return null
      }

      async bubbleApproval(id, request) {
        try {
          try {
            const keys = Object.keys(request || {})
            const shape = keys
              .map(function (k) {
                const v = request[k]
                const t = Array.isArray(v) ? 'array(' + v.length + ')' : v === null ? 'null' : typeof v
                return k + '=' + t
              })
              .join(', ')
            const preview = {}
            keys.forEach(function (k) {
              const v = request[k]
              if (typeof v === 'string') preview[k] = v.slice(0, 60)
            })
            this.debugShot('approvalReq', { shape: shape, preview: preview })
          } catch (error) {
            this.debugShot('approvalReqFail', { message: String(error && error.message) })
          }
          const title = typeof request.title === 'string' && request.title ? request.title : ''
          const detail =
            typeof request.displayReason === 'string' && request.displayReason
              ? request.displayReason
              : typeof request.reason === 'string'
                ? request.reason
                : ''
          const response = await fetch('/dsh-quick-chat-appearance/approval-notify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, title, detail }),
          })
          if (!response.ok) return ''
          const signal = request && request.signal
          while (!(signal && signal.aborted)) {
            await new Promise((resolve) => setTimeout(resolve, 1200))
            try {
              const answerResponse = await fetch(`/dsh-quick-chat-appearance/approval-answer?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
              if (!answerResponse.ok) continue
              const payload = await answerResponse.json()
              if (payload && payload.decision) return payload.decision
            } catch {
              /* host restarting */
            }
          }
        } catch {
          /* no host: fall back to the in-panel card */
        }
        return ''
      }

      onApprovalRequest(owner, request, next) {
        const sessionId = this.remoteSessionOf(owner, request)
        const currentSessionId = this.store.get().sessionId
        const id = typeof request.callId === 'string' && request.callId ? request.callId : `approval-${Date.now()}-${Math.random().toString(16).slice(2)}`
        if (this.approvalRequests.has(id) || this.handledApprovals.has(id)) return undefined
        this.handledApprovals.add(id)
        const bubble = this.bubbleApproval(id, request)
        if (!currentSessionId || !sessionId || sessionId !== currentSessionId) {
          return bubble.then((decision) => {
            if (decision === 'allowed-once' || decision === 'rejected') {
              return decision
            }
            return next()
          })
        }
        return new Promise((resolve) => {
          const entry = { id, resolve, signal: request.signal, settled: false }
          const finish = (outcome) => {
            if (entry.settled) return
            entry.settled = true
            try {
              fetch('/dsh-quick-chat-appearance/approval-dismiss', { method: 'POST' }).catch(() => {})
            } catch {
              /* noop */
            }
            if (entry.timer) clearInterval(entry.timer)
            this.approvalRequests.delete(id)
            const state = this.store.get()
            this.store.set({ approvals: (Array.isArray(state.approvals) ? state.approvals : []).filter((item) => item.id !== id) })
            resolve(outcome)
          }
          entry.finish = finish
          this.approvalRequests.set(id, entry)
          // 原生气泡（球上那颗）回答走宿主路由；这里轮询它，避免只有面板卡片才算数
          try {
            let polls = 0
            entry.timer = setInterval(() => {
              polls += 1
              if (entry.settled) {
                if (entry.timer) clearInterval(entry.timer)
                return
              }
              fetch('/dsh-quick-chat-appearance/approval-answer?id=' + encodeURIComponent(id), { cache: 'no-store' })
                .then((response) => (response.ok ? response.json() : null))
                .then((data) => {
                  const answer = data && typeof (data.outcome || data.decision) === 'string' ? (data.outcome || data.decision) : ''
                  if (answer === 'allowed-once' || answer === 'rejected') finish(answer)
                })
                .catch(() => {})
            }, 400)
            if (entry.timer && typeof entry.timer.unref === 'function') entry.timer.unref()
          } catch (error) {
            this.debugShot('approvalPollFail', { message: String((error && error.message) || error) })
          }
          if (request.signal && typeof request.signal.addEventListener === 'function') {
            request.signal.addEventListener(
              'abort',
              () => finish('cancelled'),
              { once: true },
            )
          }
          const state = this.store.get()
          const reason =
            typeof request.displayReason === 'string'
              ? request.displayReason
              : typeof request.reason === 'string'
                ? request.reason
                : ''
          const nextApprovals = [
            ...(Array.isArray(state.approvals) ? state.approvals : []),
            {
              id,
              toolName: typeof request.toolName === 'string' ? request.toolName : '',
              callId: typeof request.callId === 'string' ? request.callId : '',
              reason,
            },
          ]
          this.store.set({ approvals: nextApprovals })
        })
      }

      decideApproval(id, outcome) {
        const entry = this.approvalRequests.get(id)
        if (!entry || typeof entry.finish !== 'function') return
        entry.finish(outcome === 'allowed-once' ? 'allowed-once' : 'rejected')
      }

      onQuestionRequest(owner, request, next) {
        const sessionId = this.remoteSessionOf(owner, request)
        const questions = normalizeQuestionItems(request && request.questions)
        if (questions.length === 0) return next()
        const questionIds = questions.map((question) => question.id).filter(Boolean)
        const existingBatch = (this.store.get().questions || []).find(
          (batch) =>
            batch &&
            Array.isArray(batch.questions) &&
            batch.questions.some((question) => question && questionIds.includes(question.id)),
        )
        const requestCallId =
          (request && request.wait && typeof request.wait.callId === 'string' ? request.wait.callId : '') ||
          (request && typeof request.callId === 'string' ? request.callId : '')
        const callId =
          requestCallId ||
          (existingBatch && existingBatch.callId) ||
          `live-question-${String(sessionId)}-${questionIds.join('-') || Date.now()}`
        return new Promise((resolve, reject) => {
          const entry = { callId, sessionId, questions, resolve, reject, next, signal: request.signal, settled: false }
          this.liveQuestionRequests.set(callId, entry)
          this.scheduleRebuild()
          this.publishQuestionBubble(callId, questions)
          if (request.signal && typeof request.signal.addEventListener === 'function') {
            request.signal.addEventListener(
              'abort',
              () => {
                if (this.liveQuestionRequests.get(callId) !== entry) return
                entry.settled = true
                this.liveQuestionRequests.delete(callId)
                this.scheduleRebuild()
                const error = new Error('ASK_CANCELLED')
                error.code = 'ASK_CANCELLED'
                reject(error)
              },
              { once: true },
            )
          }
        })
      }

      focusMainWindow() {
        try {
          if (window.chrome && window.chrome.webview) {
            window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-focus-main' }))
            return
          }
        } catch {
          /* noop */
        }
        this.openDesktopWindow()
      }

      setQuestionState(callId, status, error = '') {
        const current = this.store.get().questionStates || {}
        this.store.set({
          questionStates: {
            ...current,
            [callId]: { status, error },
          },
        })
      }


      // 面板可能因为导航/重载丢掉 publishQuestionBubble 的轮询闭包；
      // 这里在 start() 里再挂一条常驻通道，把球上提交的答案捞回来。
      async checkQuestionSwitch() {
        try {
          const res = await fetch('/dsh-quick-chat-question-switch', { cache: 'no-store' })
          const state = this.store.get()
          if (res.status === 204) {
            if (state.questionReturnSession) {
              const prev = state.questionReturnSession
              this.store.set({ questionReturnSession: null })
              await this.attach(prev)
              this.flashSwitchNotice('已切回原会话')
            }
            return
          }
          const data = await res.json()
          const sid = data && data.sessionId ? String(data.sessionId) : ''
          if (!sid || sid === state.sessionId || state.questionReturnSession) return
          this.store.set({ questionReturnSession: state.sessionId })
          await this.attach(sid)
          if (state.open) this.flashSwitchNotice('有新提问，已切到该会话')
        } catch {
          /* noop */
        }
      }

      flashSwitchNotice(text) {
        const id = 'qswitch-' + Date.now()
        this.store.set({ notice: { id, text } })
        setTimeout(() => {
          const now = this.store.get()
          if (now.notice && String(now.notice.id).startsWith('qswitch-')) this.store.set({ notice: null })
        }, 2600)
      }

      async drainQuestionInbox() {
        if (this.inboxBusy) return
        this.inboxBusy = true
        try {
          const response = await fetch('/dsh-quick-chat-appearance/question-inbox', { cache: 'no-store' })
          if (!response.ok) return
          const payload = await response.json()
          const pending = payload && payload.pending
          if (!pending || typeof pending.id !== "string") return
          const consume = () => fetch("/dsh-quick-chat-appearance/question-consume", { method: "POST" }).catch(() => {})
          if (pending.defer || pending.dismiss) { await consume(); return }
          const drafts = {}
          let filled = 0
          for (const [qid, entry] of Object.entries(pending.answers || {})) {
            const selected = Array.isArray(entry && entry.selected) ? entry.selected : []
            const custom = typeof (entry && entry.custom) === "string" ? entry.custom : ""
            if (selected.length === 0 && !custom.trim()) continue
            drafts[qid] = { selected, custom }
            filled += 1
          }
          if (filled === 0) { await consume(); return }
          if (this.liveQuestionRequests.has(pending.id)) {
            await this.submitQuestionBatch(pending.id, false, drafts)
            await consume()
            return
          }
          if (this.standalone) return
          const sessionId = this.store.get().sessionId
          const userQuestions = this.ctx.remote && this.ctx.remote.userQuestions
          if (!sessionId || !userQuestions || typeof userQuestions.answer !== "function") return
          const answers = Object.entries(drafts).map(([qid, draft]) => ({
            id: qid,
            selected: draft.selected,
            ...(draft.custom.trim() ? { custom: draft.custom.trim() } : {}),
          }))
          const result = await userQuestions.answer(sessionId, pending.id, { answers })
          if (result && result.ok === false) throw new Error("answer failed")
          if (result && result.value === false) {
            // DSH 只接受 continued 的提问：先抢一次前台声明，让原窗口放手，DSH 会转交
            try {
              const uc = userQuestions
              if (uc && typeof uc.attachWait === "function") {
                const controller = new AbortController()
                const claim = uc.attachWait(sessionId, pending.id, controller.signal)
                const iterator = claim && typeof claim[Symbol.asyncIterator] === "function" ? claim[Symbol.asyncIterator]() : null
                if (iterator) {
                  const opening = await iterator.next()
                  if (!(opening && opening.done)) {
                    setTimeout(() => {
                      try {
                        if (typeof claim.dispose === "function") claim.dispose()
                        else controller.abort()
                      } catch {
                        /* already gone */
                      }
                    }, 5000)
                  }
                }
              }
            } catch {
              /* 抢不到就重试 */
            }
            let delegated = false
            for (let attempt = 0; attempt < 3; attempt += 1) {
              await new Promise((resolve) => setTimeout(resolve, 1000))
              try {
                const retry = await userQuestions.answer(sessionId, pending.id, { answers })
                if (retry && retry.ok !== false && retry.value !== false) {
                  delegated = true
                  break
                }
              } catch {
                /* 下次再试 */
              }
            }
            if (!delegated) {
              this.notify(this.tr ? this.tr("璇峰埌涓荤獥鍙ｇ瓟", "Answer in the main window") : "Answer in the main window")
              this.dismissQuestion(pending.id)
            }
          }
          await consume()
        } catch {
          /* host may be restarting */
        } finally {
          this.inboxBusy = false
        }
      }
      async publishQuestionBubble(id, questions) {
        if (!Array.isArray(questions) || questions.length === 0 || questions.length > 4) return
        const payloadQuestions = questions
          .filter((question) => question && typeof question.id === 'string')
          .map((question) => ({
            id: question.id,
            header: question.header || '',
            question: question.question || '',
            multi: question.multiSelect === true,
            options: (Array.isArray(question.options) ? question.options : []).map((option) => ({
              label: option.label || '',
              description: option.description || '',
            })),
          }))
        if (payloadQuestions.length !== questions.length) return
        try {
          const response = await fetch('/dsh-quick-chat-appearance/question-notify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, questions: payloadQuestions, sessionId: (this.store && this.store.get && this.store.get().sessionId) || '' }),
          })
          if (!response.ok) return
          const deadline = Date.now() + 10 * 60 * 1000
          let seenActive = false
          while (Date.now() < deadline) {
            // 气泡 id 可能是投影的 composite id（live-question-…），不在 liveQuestionRequests 里；
            // 不能因为这个就退出轮询，否则球上答完没人提交。
            // 主窗口里答掉/跳过时，DSH 会把这条从 active 里摘掉；
            // 那时把球上的气泡也收掉，否则两边状态不一致。
            try {
              const face = this.questionFace && typeof this.questionFace.getSnapshot === 'function' ? this.questionFace.getSnapshot() : null
              const activeList = face && Array.isArray(face.active) ? face.active : null
              if (activeList) {
                const stillActive = activeList.some((batch) => batch && batch.callId === id)
                if (stillActive) {
                  seenActive = true
                } else if (seenActive) {
                  fetch('/dsh-quick-chat-appearance/question-dismiss', { method: 'POST' }).catch(() => {})
                  return
                }
              }
            } catch {
              /* projection may be unavailable */
            }
            await new Promise((resolve) => setTimeout(resolve, 1000))
            try {
              const answerResponse = await fetch(`/dsh-quick-chat-appearance/question-answer?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
              if (!answerResponse.ok) continue
              const payload = await answerResponse.json()
              const answer = payload && payload.answer
              if (!answer) continue
              if (answer.defer || answer.dismiss) return
              const drafts = {}
              let filled = 0
              for (const question of questions) {
                const entry = answer.answers && answer.answers[question.id]
                if (!entry) continue
                const selected = Array.isArray(entry.selected) ? entry.selected : []
                const custom = typeof entry.custom === 'string' ? entry.custom : ''
                if (selected.length === 0 && !custom.trim()) continue
                drafts[question.id] = { selected, custom }
                filled += 1
              }
              if (filled === 0) continue
              if (await this.submitQuestionBatch(id, false, drafts)) return
              continue
            } catch {
              /* host restarting */
            }
          }
        } catch {
          /* no host: the in-panel card still works */
        }
      }

      async submitQuestionBatch(callId, skip = false, draftsOverride = null) {
        try {
          fetch('/dsh-quick-chat-appearance/question-dismiss', { method: 'POST' }).catch(() => {})
        } catch {
          /* noop */
        }
        const state = this.store.get()
        // 球上提交的是 live 请求（callId 来自 onQuestionRequest），它在 DSH 的
        // projection 里不一定有对应批次；先认 live，再退回 projection。
        let liveFirst = this.liveQuestionRequests.get(callId)
        if (!liveFirst) {
          for (const [, entry] of this.liveQuestionRequests) {
            if (entry && entry.callId === callId) {
              liveFirst = entry
              break
            }
          }
        }
        const batch = liveFirst
          ? { callId, questions: liveFirst.questions || [] }
          : this.questionBatch(callId)
        if (!batch || !callId) return
        const currentStatus = state.questionStates && state.questionStates[callId] ? state.questionStates[callId].status : 'open'
        if (currentStatus === 'submitting' || currentStatus === 'submitted' || batch.state === 'continued') return true
        // 提问可能来自别的会话，优先用它自己的 sessionId
        const sessionId = (liveFirst && liveFirst.sessionId) || batch.sessionId || state.sessionId
        if (!sessionId) return
        const drafts = draftsOverride || (state.questionDrafts && state.questionDrafts[callId]) || {}
        const answers = (batch.questions || [])
          .filter((question) => question && typeof question.id === 'string')
          .map((question) => {
            if (skip) return { id: question.id, selected: [] }
            const draft = drafts[question.id] || { selected: [], custom: '' }
            const draftSelected = Array.isArray(draft.selected) ? draft.selected : []
            const draftCustom = typeof draft.custom === 'string' ? draft.custom : ''
            return {
              id: question.id,
              selected: draftSelected,
              ...(draftCustom.trim() ? { custom: draftCustom.trim() } : {}),
            }
          })
        let live = this.liveQuestionRequests.get(callId)
        if (!live) {
          const ids = new Set((batch.questions || []).map((question) => question.id).filter(Boolean))
          for (const [key, entry] of this.liveQuestionRequests) {
            if (entry.questions.some((question) => question && ids.has(question.id))) {
              live = entry
              this.liveQuestionRequests.delete(key)
              break
            }
          }
        }
        if (live) {
          this.liveQuestionRequests.delete(callId)
          live.settled = true
          this.setQuestionState(callId, 'submitted')
          live.resolve({ answers })
          this.scheduleRebuild()
          this.dismissQuestion(callId)
          return true
        }
        const userQuestions = this.ctx.remote && this.ctx.remote.userQuestions
        if (!userQuestions || typeof userQuestions.answer !== 'function') {
          this.setQuestionState(callId, 'error', this.tr('当前客户端没有问答服务', 'This client has no question service'))
          return
        }
        this.setQuestionState(callId, 'submitting')
        try {
          const result = await userQuestions.answer(sessionId, callId, { answers })
          if (result && result.ok === false) throw new Error(formatFailure(result.error) || this.tr('回答失败', 'Answer failed'))
          if (result && result.value === false) {
            // DSH 只接受 continued 的提问。抢一次前台声明（attachWait），
            // 主窗口的声明随之结束，DSH 会把提问转交；下一轮轮询再 answer 就能成功。
            if (!this.questionClaims) this.questionClaims = new Map()
            if (!this.questionClaims.has(callId)) {
              try {
                const uc = this.ctx.remote && this.ctx.remote.userQuestions
                if (uc && typeof uc.attachWait === 'function') {
                  const controller = new AbortController()
                  const claim = uc.attachWait(sessionId, callId, controller.signal)
                  // attachWait 返回的是 async iterable（官方 UI 用 [Symbol.asyncIterator]() 取 first）
                  const iterator = claim && typeof claim[Symbol.asyncIterator] === 'function' ? claim[Symbol.asyncIterator]() : null
                  if (iterator) {
                    const opening = await iterator.next()
                    if (!(opening && opening.done)) {
                      this.questionClaims.set(callId, claim)
                      setTimeout(() => {
                        try {
                          if (typeof claim.dispose === 'function') claim.dispose()
                          else controller.abort()
                        } catch {
                          /* already gone */
                        }
                        this.questionClaims.delete(callId)
                      }, 5000)
                    }
                  }
                }
              } catch {
                /* 抢不到就继续等 */
              }
            }
            return false
          }
          this.setQuestionState(callId, 'submitted')
          this.scheduleRebuild()
          return true
        } catch (error) {
          this.setQuestionState(callId, 'error', this.friendlyError(error, 'sendError'))
        }
      }

      async stop() {
        const session = this.session
        if (!session) return
        try {
          const result = await session.cancel()
          if (result && result.ok === false) this.store.set({ error: formatFailure(result.error) || this.t('stopError'), errorKind: 'stop' })
          this.scheduleRebuild()
        } catch (error) {
          this.store.set({ error: this.friendlyError(error, 'stopError'), errorKind: 'stop' })
        }
      }

      async createInWorkspace(id) {
        const next = typeof id === 'string' ? id : ''
        this.store.set({ workspaceId: next, workspaceMenuOpen: false })
        this.persist()
        await this.newChat()
      }

      async newChat() {
        const state = this.store.get()
        if (state.busy || state.loading) return
        this.store.set({ sessionWorkspaceId: '', workspaceMenuOpen: false })
        this.clearAttachments()
        this.store.set({
          busy: true,
          error: '',
          errorKind: '',
          historyOpen: false,
          menuOpen: false,
          sessionId: null,
          hasSession: false,
          attachments: [],
          messages: [],
          streamingText: '',
          questions: [],
          questionDrafts: {},
          questionStates: {},
          dismissedQuestions: {},
          approvals: [],
          status: '',
          title: '',
          running: false,
          draft: '',
          loading: true,
        })
        this.cleanupSession()
        try {
          const created = await this.createQuickSession()
          this.rememberSession(created)
          this.store.set({ sessionId: created, hasSession: true })
          await this.attach(created)
          this.focusInput()
        } catch (error) {
          this.store.set({ error: this.friendlyError(error, 'createError'), errorKind: 'session' })
        } finally {
          this.store.set({ busy: false, loading: false })
        }
      }

      async selectHistory(sessionId) {
        if (typeof sessionId !== 'string' || sessionId.length === 0) return
        if (sessionId === this.store.get().sessionId) {
          this.store.set({ historyOpen: false, menuOpen: false })
          return
        }
        this.store.set({ historyOpen: false, menuOpen: false, sessionId, title: '', messages: [], streamingText: '', questions: [], questionDrafts: {}, questionStates: {}, dismissedQuestions: {}, approvals: [], error: '', errorKind: '', loading: true })
        this.rememberSession(sessionId)
        try {
          await this.attach(sessionId)
          this.focusInput()
        } catch (error) {
          const gone = [sessionId, ...(this.store.get().goneSessions || []).filter((id) => id !== sessionId)].slice(0, 60)
          this.store.set({
            sessionId: '',
            history: this.store.get().history.filter((id) => id !== sessionId),
            goneSessions: gone,
            error: this.friendlyError(error, 'sessionError'),
            errorKind: 'session',
            loading: false,
          })
          this.persist()
          this.notify(this.t('sessionGone'))
        }
      }

      openFull() {
        const sessionId = this.store.get().sessionId
        if (!sessionId) {
          this.notify(this.t('noSession'))
          return
        }
        try {
          this.ctx.sessions.open(sessionId)
          this.close()
        } catch (error) {
          this.notify(this.friendlyError(error, 'openFailed'))
        }
      }

      hideBubble() {
        this.store.set({ hiddenBubble: true, menuOpen: false })
        this.persist()
        this.notify(this.t('hideBubbleDone'))
      }

      showBubble() {
        this.store.set({ hiddenBubble: false, menuOpen: false })
        this.persist()
        this.notify(this.t('showBubbleDone'))
      }

      notify(text) {
        if (!text) return
        const id = Date.now() + Math.random()
        this.store.set({ notice: { id, text } })
        if (this.noticeTimer !== null) clearTimeout(this.noticeTimer)
        this.noticeTimer = setTimeout(() => {
          this.noticeTimer = null
          const state = this.store.get()
          if (state.notice && state.notice.id === id) this.store.set({ notice: null })
        }, 3200)
      }

      t(key, values) {
        return makeTranslator(this.store.get().lang)(key, values)
      }

      friendlyError(error, fallbackKey) {
        const message = formatFailure(error)
        return message || this.t(fallbackKey)
      }

      // ---- desktop picture-in-picture -----------------------------------



        debugShot(stage, payload) {
          try {
            const prev = JSON.parse(localStorage.getItem('dsh-quick-chat-debug') || '{}')
            localStorage.setItem(
              'dsh-quick-chat-debug',
              JSON.stringify({ ...prev, [stage]: { at: Date.now(), ...payload } }),
            )
          } catch {
            /* ignore */
          }
        }

        async fetchHostShot() {
          try {
            const response = await fetch(PREFS_ROUTE, { cache: 'no-store' })
            if (!response.ok) return null
            const data = await response.json()
            if (!data || typeof data !== 'object') return null
            return {
              shotSessionId: typeof data.shotSessionId === 'string' ? data.shotSessionId : '',
            }
          } catch {
            return null
          }
        }

        async attachWithRetry(sessionId, tries = 3) {
          let lastError = null
          for (let i = 0; i < tries; i += 1) {
            try {
              if (typeof this.ctx.sessions.refresh === 'function') {
                await this.ctx.sessions.refresh().catch(() => {})
              }
              await this.attach(sessionId)
              return true
            } catch (error) {
              lastError = error
              await new Promise((resolve) => setTimeout(resolve, 350))
            }
          }
          this.debugShot('attachFail', { sessionId, error: String((lastError && lastError.message) || lastError) })
          return false
        }

        // 判断一条会话是否「已被用户归档」。
        // 归档在 DSH 里是工作区级状态（workspace.json 的 global.archivedSessionIds），
        // 会话投影行上通常根本没有 archived 字段；但只要行上带了明确的归档标志
        // （archived === true / archivedAt / archived_at / state|status === 'archived'），
        // 就优先采用行级标志，绝不用模糊的 state 字符串去猜。
        archivedEvidence(sessionId) {
          if (!sessionId) return null
          const row = this.sessionRow(sessionId) || {}
          if (row.archived === true) return { field: 'archived', value: true }
          if (row.archivedAt !== undefined && row.archivedAt !== null && row.archivedAt !== false && row.archivedAt !== '') {
            return { field: 'archivedAt', value: row.archivedAt }
          }
          if (row.archived_at !== undefined && row.archived_at !== null && row.archived_at !== false && row.archived_at !== '') {
            return { field: 'archived_at', value: row.archived_at }
          }
          if (row.state === 'archived') return { field: 'state', value: row.state }
          if (row.status === 'archived') return { field: 'status', value: row.status }
          // 退回宿主归档集：与侧栏「已归档」同一份数据，来自 /archived-sessions
          if (this.isArchivedSession(sessionId)) {
            const bare = String(sessionId).replace(/^session-/, '')
            const hit = ['session-' + bare, bare].find((id) => this.archivedSessionIds.has(id)) || bare
            return { field: 'archivedSessionIds', value: hit }
          }
          return null
        }

        async ensureShotSession() {
          const hostShot = await this.fetchHostShot()
          const stored = (hostShot && hostShot.shotSessionId) || this.store.get().shotSessionId
          if (stored) {
            this.debugShot('ensureStart', { stored, exists: this.sessionExists(stored) })
            if (!this.sessionExists(stored)) {
              try {
                await this.waitForSessions(1200)
              } catch {
                /* noop */
              }
            }
            const attached = await this.attachWithRetry(stored, 2)
            // 归档会话的绑定仍在，attach 也能成功，但它只读、消息发不出去；
            // 因此只有在 attach 成功、准备「复用」这一刻才检查归档。
            let archived = null
            if (attached) {
              try {
                await this.refreshArchivedSessions()
              } catch {
                /* 宿主路由缺失时退回行级标志 */
              }
              try {
                archived = this.archivedEvidence(stored)
              } catch {
                archived = null
              }
            }
            if (attached && !archived) {
              this.store.set({ sessionId: stored, hasSession: true, shotSessionId: stored })
              this.rememberSession(stored)
              this.persist()
              this.debugShot('ensureReuse', { stored })
              this.notify(this.tr('翻译会话：复用已有', 'Translation session: reused'))
              return true
            }
            if (archived) {
              // 记下判据字段与取值，方便用户实测时核对
              this.debugShot('ensureArchived', {
                stored,
                field: archived.field,
                value: String(archived.value),
                rowKeys: Object.keys(this.sessionRow(stored) || {}).join(','),
              })
            }
            this.debugShot('ensureStale', { stored })
            this.store.set({ shotSessionId: '' })
            this.persist()
            savePrefs({ shotSessionId: '' })
          }
          const created = await this.createQuickSession()
          if (!created) return false
          const ok = await this.attachWithRetry(created)
          if (!ok) {
            this.notify(this.tr('翻译会话：切换失败，请重试', 'Translation session: switch failed'))
            return false
          }
          this.store.set({ sessionId: created, hasSession: true, shotSessionId: created })
          this.rememberSession(created)
          this.persist()
          savePrefs({ shotSessionId: created })
          this.debugShot('ensureCreated', { created })
          this.notify(this.tr('翻译会话：新建了一条', 'Translation session: created'))
          return true
        }

        async refreshShot() {
          let pending = null
          try {
            const response = await fetch('/dsh-quick-chat-appearance/shot-pending', { cache: 'no-store' })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const payload = await response.json()
            pending = payload && payload.pending ? payload.pending : null
          } catch {
            pending = null
          }
          const current = this.store.get().shotPending
          if (!pending) {
            if (current) this.store.set({ shotPending: null })
            return
          }
          if (current && current.file === pending.file) return
          this.store.set({ shotPending: pending })
          await this.attachShot(pending)
        }

        async attachShot(pending) {
          if (!pending || !pending.file || this.store.get().shotBusy) return
          this.store.set({ shotBusy: true })
          try {
            if (pending.mode !== 'ask') {
              try {
                await this.ensureShotSession()
              } catch {
                /* fall back to the current session */
              }
            }
            const response = await fetch(
              `/dsh-quick-chat-appearance/shot-image?file=${encodeURIComponent(pending.file)}`,
              { cache: 'no-store' },
            )
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const blob = await response.blob()
            const stamp = String(pending.file).replace(/^shot-/, '').replace(/\.png$/, '')
            const file = new File([blob], `截图-${stamp}.png`, { type: 'image/png' })
            this.addFiles([file])
            try {
              await fetch(`/dsh-quick-chat-appearance/shot-done?keep=1`, { method: 'POST' })
            } catch {
              /* the marker may already be gone */
            }
            const added = this.store.get().attachments || []
            const newest = added.length > 0 ? added[added.length - 1] : null
            this.store.set({
              shotPending: null,
              shotFile: pending.file,
              shotAttachmentId: newest && newest.id ? newest.id : '',
            })
            if (pending.mode !== 'ask') {
              const prompt = this.tr(
                '把这张截图里的文字翻译成中文；如果原文就是中文就翻译成英文。只输出译文，保留原有换行与列表结构；图里没有文字就描述截图内容。',
                'Translate the text in this screenshot into English; if it is already English, translate it into Chinese. Output the translation only and keep the original line breaks and list structure. If there is no text, describe what the screenshot shows.',
              )
              if (!this.store.get().draft) this.store.set({ draft: prompt })
            }
          } catch (error) {
            this.notify(this.friendlyError(error, 'sendError'))
          } finally {
            this.store.set({ shotBusy: false })
          }
        }

      async togglePin() {
        if (this.pipWindow) {
          this.closePip(true)
          return
        }
        if (!isPipSupported()) {
          this.notify(this.t('pipUnsupported'))
          return
        }
        const state = this.store.get()
        const width = Math.round(clamp(state.geometry.w, 360, 520))
        const height = Math.round(clamp(state.geometry.h, 480, 780))
        try {
          const pip = await documentPictureInPicture.requestWindow({ width, height })
          try {
            this.mountPip(pip)
          } catch (error) {
            try {
              pip.close()
            } catch {
              /* noop */
            }
            throw error
          }
        } catch (error) {
          console.warn('[quick-chat] document picture-in-picture failed', error)
          this.notify(this.t('pipFailed'))
        }
      }

      mountPip(pip) {
        if (!pip || !pip.document) return
        this.cleanupPip()
        this.pipWindow = pip
        this.pipRestore = true
        const doc = pip.document
        doc.documentElement.lang = isZh(this.store.get().lang) ? 'zh-CN' : 'en'
        doc.title = this.t('appName')
        const style = doc.createElement('style')
        style.setAttribute('data-dqc-style', '')
        style.textContent = CSS + GLASS_CSS + MAIN_BTN_CSS
        doc.head.append(style)
        const host = doc.createElement('div')
        host.className = 'dqc-pip-host'
        host.setAttribute('data-dqc-pip', '')
        this.copyThemeTo(host)
        doc.body.append(host)
        doc.body.style.margin = '0'
        doc.body.style.overflow = 'hidden'
        doc.body.style.background = 'var(--dqc-bg)'
        this.pipHost = host
        this.pipRoot = __dqReactDOM.createRoot(host)
        this.pipRoot.render(h(PipWindow, { controller: this }))
        this.store.set({ mode: 'pip', open: true, historyOpen: false, menuOpen: false })
        this.pipKeyHandler = (event) => {
          if (event.key === 'Escape') {
            const state = this.store.get()
            if (state.historyOpen || state.menuOpen) {
              event.preventDefault()
              this.closeMenus()
              return
            }
            event.preventDefault()
            this.closePip(true)
            return
          }
          const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
          if (event.altKey && (key === 'q' || event.code === 'KeyQ')) {
            event.preventDefault()
            this.closePip(true)
          }
        }
        doc.addEventListener('keydown', this.pipKeyHandler, true)
        pip.addEventListener('pagehide', () => this.handlePipClosed(), { once: true })
        try {
          this.pipThemeObserver = new MutationObserver(() => {
            if (this.pipHost) this.copyThemeTo(this.pipHost)
          })
          this.pipThemeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme', 'style', 'class'] })
        } catch {
          this.pipThemeObserver = null
        }
      }

      copyThemeTo(host) {
        if (!host) return
        try {
          const source = getComputedStyle(document.body)
          const vars = [
            '--dsw-alias-brand-primary',
            '--dsw-static-deepseek-600',
            '--dsw-alias-bg-layer-1',
            '--dsw-alias-bg-base',
            '--dsw-alias-bg-layer-2',
            '--dsw-alias-bg-overlay',
            '--dsw-alias-label-primary',
            '--dsw-alias-label-secondary',
            '--dsw-alias-label-tertiary',
            '--dsw-alias-border-l1',
            '--dsw-alias-border-l2',
            '--dsw-alias-state-error-primary',
            '--dsh-content-font-size',
          ]
          for (const name of vars) {
            const value = source.getPropertyValue(name).trim()
            if (value) host.style.setProperty(name, value)
          }
          host.style.fontFamily = source.fontFamily
          host.style.fontSize = source.fontSize
          const dark = document.body.hasAttribute('data-ds-dark-theme')
          host.dataset.theme = dark ? 'dark' : 'light'
          host.style.colorScheme = dark ? 'dark' : 'light'
          if (this.pipWindow && this.pipWindow.document) {
            this.pipWindow.document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
            this.pipWindow.document.body.style.background = source.getPropertyValue('--dsw-alias-bg-layer-1').trim() || ''
          }
        } catch {
          /* inherit the fallbacks in CSS */
        }
      }

      updatePipChrome() {
        if (!this.pipWindow) return
        try {
          this.pipWindow.document.documentElement.lang = isZh(this.store.get().lang) ? 'zh-CN' : 'en'
          this.pipWindow.document.title = this.t('appName')
        } catch {
          /* noop */
        }
      }

      closePip(restore) {
        this.pipRestore = restore !== false
        if (!this.pipWindow) return
        try {
          this.pipWindow.close()
        } catch {
          this.handlePipClosed()
        }
      }

      handlePipClosed() {
        if (!this.pipWindow) return
        const restore = this.pipRestore
        this.cleanupPip()
        this.store.set({ mode: 'inline', open: restore, historyOpen: false, menuOpen: false })
        if (restore) this.focusInput()
      }

      cleanupPip() {
        if (this.pipKeyHandler && this.pipWindow && this.pipWindow.document) {
          try {
            this.pipWindow.document.removeEventListener('keydown', this.pipKeyHandler, true)
          } catch {
            /* noop */
          }
        }
        this.pipKeyHandler = null
        if (this.pipThemeObserver) {
          try {
            this.pipThemeObserver.disconnect()
          } catch {
            /* noop */
          }
        }
        this.pipThemeObserver = null
        if (this.pipRoot) {
          try {
            this.pipRoot.unmount()
          } catch {
            /* noop */
          }
        }
        this.pipRoot = null
        if (this.pipHost) {
          try {
            this.pipHost.remove()
          } catch {
            /* noop */
          }
        }
        this.pipHost = null
        this.pipWindow = null
      }

      dispose() {
        this.cleanupSession()
        const pip = this.pipWindow
        this.cleanupPip()
        if (pip) {
          try {
            pip.close()
          } catch {
            /* noop */
          }
        }
        if (typeof this.listUnsub === 'function') this.listUnsub()
        if (this.pendingRelayTimer !== null) {
          clearInterval(this.pendingRelayTimer)
          this.pendingRelayTimer = null
        }
        for (const off of this.remoteUnsubs) {
          try {
            if (typeof off === 'function') off()
          } catch {
            /* noop */
          }
        }
        this.remoteUnsubs = []
        if (typeof this.localeUnsub === 'function') this.localeUnsub()
        this.listUnsub = null
        this.localeUnsub = null
        for (const dispose of this.disposers) {
          try {
            dispose()
          } catch {
            /* noop */
          }
        }
        this.disposers = []
        if (this.noticeTimer !== null) {
          clearTimeout(this.noticeTimer)
          this.noticeTimer = null
        }
        if (this.titleObserver) {
          try {
            this.titleObserver.disconnect()
          } catch {
            /* noop */
          }
          this.titleObserver = null
        }
        try {
          delete document.documentElement.dataset.dqcStandalone
        } catch {
          /* noop */
        }
        this.started = false
      }
    }

    // ---------------------------------------------------------------------
    // Markdown (small, dependency-free renderer)
    // ---------------------------------------------------------------------

    function renderInline(text, prefix) {
      const input = String(text || '')
      const pattern = /(\*\*[^*]+\*\*|`[^`\n]+`|\[[^\]]+\]\((?:https?:\/\/|mailto:)[^)\s]+\))/g
      const nodes = []
      let last = 0
      let match
      let index = 0
      while ((match = pattern.exec(input)) !== null) {
        if (match.index > last) nodes.push(input.slice(last, match.index))
        const token = match[0]
        const key = `${prefix}-i-${index++}`
        if (token.startsWith('**') && token.endsWith('**')) {
          nodes.push(h('strong', { key }, token.slice(2, -2)))
        } else if (token.startsWith('`') && token.endsWith('`')) {
          nodes.push(h('code', { key, className: 'dqc-inline' }, token.slice(1, -1)))
        } else {
          const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
          if (link) {
            nodes.push(
              h(
                'a',
                {
                  key,
                  href: link[2],
                  target: '_blank',
                  rel: 'noreferrer noopener',
                },
                link[1],
              ),
            )
          } else {
            nodes.push(token)
          }
        }
        last = match.index + token.length
      }
      if (last < input.length) nodes.push(input.slice(last))
      return nodes
    }

    function splitTableRow(line) {
      const value = String(line || '').trim().replace(/^\|/, '').replace(/\|$/, '')
      return value.split('|').map((cell) => cell.trim())
    }

    function isTableSeparator(line) {
      if (!line || !line.includes('|')) return false
      const cells = splitTableRow(line)
      return cells.length > 0 && cells.every((cell) => /^:?-{1,}:?$/.test(cell.replace(/\s+/g, '')))
    }

    function parseTable(lines, start) {
      const headerLine = lines[start]
      if (!headerLine || !headerLine.includes('|')) return null
      const separatorLine = lines[start + 1]
      if (!isTableSeparator(separatorLine)) return null
      const header = splitTableRow(headerLine)
      const separators = splitTableRow(separatorLine)
      if (header.length === 0 || separators.length !== header.length) return null
      const align = separators.map((cell) => {
        const value = cell.replace(/\s+/g, '')
        if (value.startsWith(':') && value.endsWith(':')) return 'center'
        if (value.endsWith(':')) return 'right'
        return 'left'
      })
      const rows = []
      let end = start + 2
      while (end < lines.length && lines[end] && lines[end].trim() !== '' && lines[end].includes('|')) {
        const cells = splitTableRow(lines[end])
        if (isTableSeparator(lines[end])) break
        rows.push(header.map((_, cellIndex) => cells[cellIndex] || ''))
        end += 1
      }
      return { header, align, rows, end }
    }

    function renderProse(text, prefix) {
      const lines = String(text || '').split(/\r?\n/)
      const nodes = []
      let paragraph = []
      let list = null
      let index = 0

      const flushParagraph = () => {
        if (paragraph.length === 0) return
        const value = paragraph.join('\n')
        paragraph = []
        nodes.push(h('p', { key: `${prefix}-p-${index++}` }, renderInline(value, `${prefix}-p-${index}`)))
      }

      const flushList = () => {
        if (!list) return
        const items = list.items.map((item, itemIndex) =>
          h('li', { key: `${prefix}-li-${index}-${itemIndex}` }, renderInline(item, `${prefix}-li-${itemIndex}`)),
        )
        nodes.push(h(list.type, { key: `${prefix}-list-${index++}` }, items))
        list = null
      }

      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const rawLine = lines[lineIndex]
        const line = rawLine.replace(/\s+$/, '')
        if (line.trim() === '') {
          flushParagraph()
          flushList()
          continue
        }
        const table = parseTable(lines, lineIndex)
        if (table) {
          flushParagraph()
          flushList()
          const key = `${prefix}-table-${index++}`
          nodes.push(
            h(
              'div',
              { key, className: 'dqc-table-wrap' },
              h(
                'table',
                { className: 'dqc-md-table' },
                h(
                  'thead',
                  null,
                  h(
                    'tr',
                    null,
                    table.header.map((cell, cellIndex) =>
                      h(
                        'th',
                        { key: `${key}-h-${cellIndex}`, style: { textAlign: table.align[cellIndex] } },
                        renderInline(cell, `${key}-h-${cellIndex}`),
                      ),
                    ),
                  ),
                ),
                table.rows.length > 0
                  ? h(
                      'tbody',
                      null,
                      table.rows.map((cells, rowIndex) =>
                        h(
                          'tr',
                          { key: `${key}-r-${rowIndex}` },
                          cells.map((cell, cellIndex) =>
                            h(
                              'td',
                              { key: `${key}-r-${rowIndex}-c-${cellIndex}`, style: { textAlign: table.align[cellIndex] } },
                              renderInline(cell, `${key}-r-${rowIndex}-c-${cellIndex}`),
                            ),
                          ),
                        ),
                      ),
                    )
                  : null,
              ),
            ),
          )
          lineIndex = table.end - 1
          continue
        }
        const heading = /^(#{1,4})\s+(.+)$/.exec(line)
        if (heading) {
          flushParagraph()
          flushList()
          const level = Math.min(4, heading[1].length)
          nodes.push(
            h(
              `h${level}`,
              { key: `${prefix}-h-${index++}` },
              renderInline(heading[2], `${prefix}-h-${index}`),
            ),
          )
          continue
        }
        const unordered = /^\s*[-*+]\s+(.+)$/.exec(line)
        const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line)
        if (unordered || ordered) {
          flushParagraph()
          const type = unordered ? 'ul' : 'ol'
          if (!list || list.type !== type) {
            flushList()
            list = { type, items: [] }
          }
          list.items.push(unordered ? unordered[1] : ordered[1])
          continue
        }
        if (/^\s*>\s?/.test(line)) {
          flushParagraph()
          flushList()
          nodes.push(
            h(
              'blockquote',
              { key: `${prefix}-q-${index++}` },
              h('p', null, renderInline(line.replace(/^\s*>\s?/, ''), `${prefix}-q`)),
            ),
          )
          continue
        }
        flushList()
        paragraph.push(line)
      }
      flushParagraph()
      flushList()
      return nodes
    }

    function CodeBlock({ code, lang, t }) {
      const [copied, setCopied] = useState(false)
      const timerRef = useRef(null)
      useEffect(
        () => () => {
          if (timerRef.current) clearTimeout(timerRef.current)
        },
        [],
      )
      const onCopy = async () => {
        const ok = await copyText(code)
        if (!ok) return
        setCopied(true)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setCopied(false), 1500)
      }
      return h(
        'div',
        { className: 'dqc-code' },
        h(
          'div',
          { className: 'dqc-code-head' },
          h('span', { className: 'dqc-code-lang' }, lang || 'code'),
          h(
            'button',
            {
              type: 'button',
              className: 'dqc-code-copy',
              onClick: onCopy,
              'aria-label': copied ? t('copied') : t('copy'),
            },
            h(Icon, { name: copied ? 'check' : 'copy', size: 12 }),
            copied ? t('copied') : t('copy'),
          ),
        ),
        h('pre', null, h('code', null, code)),
      )
    }

    function Markdown({ text, t }) {
      const value = String(text || '')
      const segments = []
      const pattern = /```([^\n`]*)\n?([\s\S]*?)```/g
      let last = 0
      let match
      let index = 0
      while ((match = pattern.exec(value)) !== null) {
        if (match.index > last) {
          segments.push(
            h('div', { key: `prose-${index++}` }, renderProse(value.slice(last, match.index), `p-${index}`)),
          )
        }
        segments.push(
          h(CodeBlock, {
            key: `code-${index++}`,
            code: match[2].replace(/\n$/, ''),
            lang: match[1].trim(),
            t,
          }),
        )
        last = match.index + match[0].length
      }
      const rest = value.slice(last)
      if (rest) {
        const open = rest.indexOf('```')
        if (open >= 0) {
          const before = rest.slice(0, open)
          if (before) {
            segments.push(h('div', { key: `prose-${index++}` }, renderProse(before, `partial-${index}`)))
          }
          const after = rest.slice(open + 3)
          const newline = after.indexOf('\n')
          const lang = newline >= 0 ? after.slice(0, newline).trim() : ''
          const code = newline >= 0 ? after.slice(newline + 1) : after
          segments.push(h(CodeBlock, { key: `code-${index++}`, code, lang, t }))
        } else {
          segments.push(h('div', { key: `prose-${index++}` }, renderProse(rest, `tail-${index}`)))
        }
      }
      if (segments.length === 0) return h('div', { className: 'dqc-md' })
      return h('div', { className: 'dqc-md' }, segments)
    }

    // ---------------------------------------------------------------------
    // Message presentation
    // ---------------------------------------------------------------------

    function MessageAttachments({ attachments, controller, t }) {
      const imagesKey = attachments
        .filter((item) => item.kind === 'image' && item.attachment && typeof item.attachment.attachmentId === 'string')
        .map((item) => item.attachment.attachmentId)
        .join('|')
      const [urls, setUrls] = useState({})
      useEffect(() => {
        const created = []
        let cancelled = false
        const run = async () => {
          const next = {}
          for (const item of attachments) {
            if (item.kind !== 'image' || !item.attachment) continue
            const id = item.attachment.attachmentId
            const session = controller.session
            if (typeof id !== 'string' || !session || typeof session.readAttachment !== 'function') continue
            try {
              let result = await session.readAttachment(item.attachment)
              if (!result || result.ok === false) {
                result = await session.readAttachment(id)
              }
              if (!result || result.ok === false) continue
              const raw = result.value && (result.value.data || result.value.bytes || result.value)
              let bytes = raw
              if (typeof raw === 'string') {
                try {
                  const binary = atob(raw)
                  const buf = new Uint8Array(binary.length)
                  for (let i = 0; i < binary.length; i += 1) buf[i] = binary.charCodeAt(i)
                  bytes = buf
                } catch {
                  bytes = null
                }
              }
              const mediaType =
                result.value && result.value.attachment && result.value.attachment.mediaType
                  ? result.value.attachment.mediaType
                  : item.attachment.mediaType || 'image/png'
              if (!bytes) continue
              const blob = new Blob([bytes], { type: mediaType })
              const url = URL.createObjectURL(blob)
              created.push(url)
              next[id] = url
            } catch {
              /* leave a placeholder for unreadable images */
            }
          }
          if (!cancelled) setUrls(next)
        }
        void run()
        return () => {
          cancelled = true
          for (const url of created) {
            try {
              URL.revokeObjectURL(url)
            } catch {
              /* noop */
            }
          }
        }
      }, [imagesKey, controller])
      if (!Array.isArray(attachments) || attachments.length === 0) return null
      return h(
        'div',
        { className: 'dqc-msg-attachments' },
        attachments.map((item, index) => {
          const attachment = item.attachment || {}
          const name = typeof attachment.name === 'string' && attachment.name ? attachment.name : ''
          const bytes = typeof attachment.bytes === 'number' ? attachment.bytes : 0
          const ext = name ? String(name).split('.').pop().slice(0, 4).toUpperCase() : ''
          if (item.kind === 'image') {
            const url = attachment.attachmentId ? urls[attachment.attachmentId] : ''
            return h(
              'div',
              { key: `image-${index}`, className: 'dqc-msg-image' },
              url ? h('img', { src: url, alt: name || t('imageAttachment'), draggable: false }) : h('span', null, t('imageAttachment')),
            )
          }
          return h(
            'div',
            { key: `file-${index}`, className: 'dqc-msg-file', title: name },
            h('span', { className: 'dqc-msg-file-ext' }, ext || t('fileAttachment')),
            h(
              'span',
              { className: 'dqc-msg-file-info' },
              h('span', { className: 'dqc-msg-file-name' }, name || t('fileAttachment')),
              h(
                'span',
                { className: 'dqc-msg-file-meta' },
                bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`,
              ),
            ),
          )
        }),
      )
    }

    function MessageView({ message, controller, t, appearance, assistantName }) {
      const [copied, setCopied] = useState(false)
      const timerRef = useRef(null)
      useEffect(
        () => () => {
          if (timerRef.current) clearTimeout(timerRef.current)
        },
        [],
      )
      const onCopy = async () => {
        const ok = await copyText(message.text)
        if (!ok) return
        setCopied(true)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setCopied(false), 1400)
      }

      if (message.role === 'user') {
        return h(
          'div',
          { className: 'dqc-msg', 'data-role': 'user', 'data-dqc-msg': 'user' },
          h(
            'div',
            { className: 'dqc-user-bubble' },
            message.attachments && message.attachments.length > 0
              ? h(MessageAttachments, { attachments: message.attachments, controller, t })
              : null,
            message.text ? h('div', { className: 'dqc-user-text' }, message.text) : null,
            message.state
              ? h(
                  'div',
                  { className: 'dqc-user-meta', 'data-state': message.state },
                  h(Icon, { name: message.state === 'queued' ? 'history' : 'sparkle', size: 9 }),
                  message.state === 'queued' ? t('queued') : t('sendingLabel'),
                )
              : null,
          ),
        )
      }

      return h(
        'div',
        { className: 'dqc-msg', 'data-role': 'assistant', 'data-dqc-msg': 'assistant' },
        h(PetAvatar, { appearance }),
        h(
          'div',
          { className: 'dqc-ai-body' },
          h(
            'div',
            { className: 'dqc-ai-name' },
            assistantName || t('assistant'),
            message.time
              ? h('span', { className: 'dqc-msg-time' }, new Date(message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
              : null,
          ),
          h(Markdown, { text: message.text, t }),
          h(
            'div',
            { className: 'dqc-msg-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-mini-btn',
                onClick: onCopy,
                'aria-label': copied ? t('copied') : t('copy'),
              },
              h(Icon, { name: copied ? 'check' : 'copy', size: 12 }),
              copied ? t('copied') : t('copy'),
            ),
          ),
        ),
      )
    }

    function StreamingView({ text, controller, t, appearance, assistantName }) {
      return h(
        'div',
        { className: 'dqc-msg', 'data-role': 'assistant', 'data-dqc-msg': 'streaming' },
        h(PetAvatar, { appearance }),
        h(
          'div',
          { className: 'dqc-ai-body' },
          h('div', { className: 'dqc-ai-name' }, assistantName || t('assistant')),
          h(Markdown, { text, t }),
          h('span', { className: 'dqc-cursor', 'aria-hidden': 'true' }),
        ),
      )
    }

    function SystemRow({ text, controller, t, canRetry }) {
      return h(
        'div',
        { className: 'dqc-msg', 'data-role': 'system' },
        h(
          'div',
          { className: 'dqc-system-row', role: 'alert' },
          h(Icon, { name: 'info', size: 13 }),
          h('span', null, text),
          canRetry
            ? h(
                'button',
                { type: 'button', className: 'dqc-retry', onClick: () => controller.retry() },
                t('retry'),
              )
            : null,
        ),
      )
    }

    function EmptyState() {
      // 极简：空会话不显示欢迎语、大图标和推荐问题，只保留输入框。
      return null
    }

    function LoadingState({ t }) {
      return h(
        'div',
        { className: 'dqc-loading', 'data-dqc-loading': '' },
        h('span', { className: 'dqc-mini-spinner' }),
        h('span', null, t('loading')),
      )
    }

    function ErrorState({ text, controller, t, canRetry }) {
      return h(
        'div',
        { className: 'dqc-empty', 'data-dqc-error': '' },
        h('p', { className: 'dqc-empty-body', style: { marginBottom: 14, color: 'var(--dqc-danger)' } }, text),
        canRetry
          ? h(
              'button',
              { type: 'button', className: 'dqc-chip', onClick: () => controller.retry() },
              t('retry'),
            )
          : null,
      )
    }

    // ---------------------------------------------------------------------
    // Composer
    // ---------------------------------------------------------------------

    const PERMISSION_OPTIONS = [
      { id: 'auto', labelKey: 'autoReview', icon: 'shield-check' },
      { id: 'read-only', labelKey: 'readOnly', icon: 'eye' },
      { id: 'workspace-write', labelKey: 'workspaceWrite', icon: 'folder-pen' },
      { id: 'danger-full-access', labelKey: 'fullAccess', icon: 'unlock' },
    ]

    const PERM_ICON = {
      auto: ['M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3Z', 'M9 12l2.2 2.2L15.5 10'],
      'read-only': ['M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z', 'M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6Z'],
      'workspace-write': ['M3.8 7.4a1.8 1.8 0 0 1 1.8-1.8h3l1.6 1.9h7.9a1.8 1.8 0 0 1 1.8 1.8v1.2', 'M3.8 7.4v9.2a1.8 1.8 0 0 0 1.8 1.8h4.6', 'M20.1 12.6a1.5 1.5 0 0 1 0 2.1l-4.3 4.3-2.8.6.6-2.8 4.3-4.3a1.5 1.5 0 0 1 2.2 0Z'],
      'danger-full-access': ['M5 11h14v9H5z', 'M8.4 11V8.2a3.6 3.6 0 0 1 6.9-1.5', 'M12 14.2v3'],
    }

    function PermIcon({ id, size = 14 }) {
      const paths = PERM_ICON[id] || PERM_ICON['workspace-write']
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        },
        paths.map((d, i) => h('path', { key: i, d })),
      )
    }

    function PermissionMenu({ controller, state, t }) {
      return h(
        'div',
        { className: 'dqc-tool-menu dqc-tool-menu-left', role: 'menu', 'data-dqc-tool-menu': 'permission' },
        h('div', { className: 'dqc-tool-title' }, t('permission')),
        PERMISSION_OPTIONS.map((option) =>
          h(
            'button',
            {
              key: option.id,
              type: 'button',
              className: 'dqc-tool-option',
              'data-active': state.permission === option.id ? 'true' : 'false',
              onClick: () => controller.setPermission(option.id),
            },
            h(Icon, { name: option.icon || 'shield', size: 14 }),
            h('span', { className: 'dqc-tool-option-label' }, t(option.labelKey)),
            state.permission === option.id ? h(Icon, { name: 'check', size: 14 }) : null,
          ),
        ),
      )
    }

    function ModelMenu({ controller, state, t }) {
      const groups = state.modelCatalog && Array.isArray(state.modelCatalog.groups) ? state.modelCatalog.groups : []
      const modelCount = groups.reduce((count, group) => count + (Array.isArray(group.models) ? group.models.length : 0), 0)
      const selection = state.modelSelection
      const reasoning = controller.reasoningOptions()
      const thinkingOff = Boolean(selection && selection.reasoningEffort === 'off')
      const rows = []
      for (const group of groups) {
        const models = Array.isArray(group.models) ? group.models : []
        if (models.length === 0) continue
        rows.push(h('div', { key: `g-${group.id}`, className: 'dqc-tool-group' }, group.name || group.id))
        for (const model of models) {
          rows.push(
            h(
              'button',
              {
                key: `m-${group.id}-${model.id}`,
                type: 'button',
                className: 'dqc-tool-option',
                'data-active': selection && selection.provider === group.id && selection.model === model.id ? 'true' : 'false',
                onClick: () =>
                  controller.selectModel(
                    group.id,
                    model.id,
                    selection && selection.provider === group.id && selection.model === model.id ? selection.reasoningEffort : model.reasoning && model.reasoning.defaultEffort,
                  ),
              },
              h(
                'span',
                { className: 'dqc-tool-option-label' },
                h('span', null, model.name || model.id),
                model.description && /^\d+$/.test(String(model.description))
                  ? h('span', { className: 'dqc-tool-badge' }, String(model.description))
                  : null,
              ),
              selection && selection.provider === group.id && selection.model === model.id ? h(Icon, { name: 'check', size: 14 }) : null,
            ),
          )
        }
      }
      if (rows.length === 0) {
        rows.push(
          h(
            'div',
            { className: 'dqc-tool-empty' },
            controller.modelLabel(),
          ),
        )
      }
      return h(
        'div',
        { className: 'dqc-tool-menu dqc-tool-menu-right', role: 'menu', 'data-dqc-tool-menu': 'model' },
        h('div', { className: 'dqc-tool-title' }, t('model')),
        h('div', { className: 'dqc-tool-scroll' }, rows),
        modelCount <= 1 ? h('div', { className: 'dqc-tool-hint' }, t('onlyOneModel')) : null,
        h('div', { className: 'dqc-tool-divider' }),
        h('div', { className: 'dqc-tool-row-title' }, t('reasoning')),
        h(
          'div',
          { className: 'dqc-tool-chips' },
          reasoning.map((option) =>
            h(
              'button',
              {
                key: option.id,
                type: 'button',
                className: 'dqc-tool-chip',
                'data-active': selection && selection.reasoningEffort === option.id ? 'true' : 'false',
                onClick: () => controller.selectReasoning(option.id),
              },
              option.label,
            ),
          ),
        ),
        h('div', { className: 'dqc-tool-divider' }),
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-tool-toggle',
            'data-active': state.teamMode ? 'true' : 'false',
            onClick: () => controller.toggleTeamMode(),
          },
          h('span', { className: 'dqc-tool-option-label' }, t('teamMode')),
          h('span', { className: 'dqc-tool-switch', 'aria-hidden': 'true' }),
        ),
      )
    }

    function ApprovalDock({ approvals, controller, lang }) {
      const items = Array.isArray(approvals) ? approvals : []
      if (items.length === 0) return null
      const L = (zh, en) => trText(lang, zh, en)
      return h(
        'div',
        { className: 'dqc-question-dock dqc-approval-dock' },
        items.map((item) =>
          h(
            'div',
            { key: item.id, className: 'dqc-question-card dqc-approval-card' },
            h(
              'div',
              { className: 'dqc-question-head' },
              h('span', null, L('等待审批', 'Waiting for approval')),
              item.toolName ? h('span', { className: 'dqc-question-count' }, item.toolName) : null,
            ),
            h('div', { className: 'dqc-approval-reason' }, item.reason || L('此操作需要你的授权。', 'This action needs your authorization.')),
            h(
              'div',
              { className: 'dqc-question-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-question-skip',
                  onClick: () => controller.decideApproval(item.id, 'rejected'),
                },
                L('拒绝', 'Reject'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-question-submit',
                  onClick: () => controller.decideApproval(item.id, 'allowed-once'),
                },
                L('允许一次', 'Allow once'),
              ),
            ),
          ),
        ),
      )
    }

    function QuestionBatch({ batch, drafts, status, controller, t, lang }) {
      const questions = Array.isArray(batch.questions) ? batch.questions : []
      const state = status || { status: 'open', error: '' }
      const draftValues = drafts || {}
      const L = (zh, en) => trText(lang, zh, en)
      const readOnly = state.status === 'continued' || state.status === 'submitted' || state.status === 'blocked' || !batch.callId
      const submitting = state.status === 'submitting'
      const locked = readOnly || submitting
      return h(
        'div',
        { className: 'dqc-question-card', 'data-readonly': readOnly ? 'true' : 'false' },
        h(
          'div',
          { className: 'dqc-question-head' },
          h(
            'span',
            null,
            state.status === 'submitted'
              ? L('回答已提交，等待助手继续', 'Answer submitted; waiting for the assistant')
              : state.status === 'blocked'
                ? L('请在 DSH 主窗口回答', 'Answer in the DSH main window')
                : state.status === 'continued'
                  ? L('助手提问（已回答）', 'Assistant question (answered)')
                  : L('助手需要你确认', 'The assistant needs your confirmation'),
          ),
          h(
            'div',
            { className: 'dqc-question-head-right' },
            readOnly ? null : h('span', { className: 'dqc-question-count' }, isZh(lang) ? `${questions.length} 个问题` : `${questions.length} question${questions.length === 1 ? '' : 's'}`),
            state.status === 'open'
              ? null
              : h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-question-close',
                    title: L('关闭', 'Close'),
                    'aria-label': L('关闭提问卡片', 'Close question card'),
                    onClick: () => void controller.submitQuestionBatch(batch.callId, true),
                  },
                  h(Icon, { name: 'close', size: 12 }),
                ),
          ),
        ),
        h(
          'div',
          { className: 'dqc-question-list' },
          questions.map((question, questionIndex) => {
            const draft = draftValues[question.id] || { selected: [], custom: '' }
            return h(
              'div',
              { key: question.id || questionIndex, className: 'dqc-question-item' },
              question.header ? h('div', { className: 'dqc-question-label' }, question.header) : null,
              h('div', { className: 'dqc-question-title' }, question.question),
              question.detail ? h('div', { className: 'dqc-question-detail' }, h(Markdown, { text: question.detail, t })) : null,
              Array.isArray(question.options) && question.options.length > 0
                ? h(
                    'div',
                    { className: 'dqc-question-options' },
                    question.options.map((option, optionIndex) =>
                      h(
                        'button',
                        {
                          key: `${option.label}-${optionIndex}`,
                          type: 'button',
                          className: 'dqc-question-option',
                          'data-active': draft.selected.includes(option.label) ? 'true' : 'false',
                          disabled: locked,
                          onClick: () => controller.setQuestionSelection(batch.callId, question.id, option.label),
                        },
                        h('span', { className: 'dqc-question-option-label' }, option.label),
                        option.description
                          ? h('span', { className: 'dqc-question-option-desc' }, option.description)
                          : null,
                      ),
                    ),
                  )
                : null,
              readOnly
                ? null
                : h('input', {
                    className: 'dqc-question-input',
                    type: 'text',
                    value: draft.custom,
                    disabled: submitting,
                    placeholder: L('输入你的答案（可选）', 'Type your answer (optional)'),
                    onChange: (event) => controller.setQuestionCustom(batch.callId, question.id, event.target.value),
                  }),
            )
          }),
        ),
        state.error ? h('div', { className: 'dqc-question-error' }, state.error) : null,
        readOnly
          ? state.status === 'blocked'
            ? h(
                'div',
                { className: 'dqc-question-actions' },
                h(
                  'button',
                  { type: 'button', className: 'dqc-question-submit', onClick: () => controller.focusMainWindow() },
                  L('去主窗口回答', 'Answer in main window'),
                ),
              )
            : null
          : h(
              'div',
              { className: 'dqc-question-actions' },
              questions.length === 1 && !questions[0].multiSelect
                ? h('span', { className: 'dqc-question-hint' }, L('点选项即提交', 'Clicking an option submits'))
                : null,
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-question-skip',
                  disabled: submitting,
                  onClick: () => void controller.submitQuestionBatch(batch.callId, true),
                },
                L('跳过', 'Skip'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-question-submit',
                  disabled: submitting,
                  onClick: () => void controller.submitQuestionBatch(batch.callId, false),
                },
                submitting ? L('提交中…', 'Submitting…') : L('提交回答', 'Submit answer'),
              ),
            ),
      )
    }

    function QuestionDock({ questions, drafts, states, controller, t, lang }) {
      const batches = Array.isArray(questions) ? questions.filter((batch) => batch && Array.isArray(batch.questions)) : []
      if (batches.length === 0) return null
      return h(
        'div',
        { className: 'dqc-question-dock' },
        batches.map((batch) =>
          h(QuestionBatch, {
            key: batch.callId || batch.questions[0]?.id,
            batch,
            drafts: drafts && drafts[batch.callId],
            status: states && states[batch.callId],
            controller,
            t,
            lang,
          }),
        ),
      )
    }

    function Composer({ controller, state, t, inputRef, pip, standalone, assistantName }) {
      const [focused, setFocused] = useState(false)
      const textareaRef = inputRef
      const fileInputRef = useRef(null)
      const disabled = state.loading || !state.sessionId
      const attachments = Array.isArray(state.attachments) ? state.attachments : []
      const canSend = (state.draft.trim().length > 0 || attachments.length > 0) && !disabled && !state.busy
      const placeholder = state.loading ? t('loading') : t('placeholderNamed', { name: assistantName || t('assistant') })

      useEffect(() => {
        const element = textareaRef.current
        if (!element) return
        element.style.height = '0px'
        const next = Math.min(124, Math.max(24, element.scrollHeight))
        element.style.height = `${next}px`
      }, [state.draft, state.open, textareaRef])

      const onKeyDown = (event) => {
        if (event.key !== 'Enter' || event.shiftKey) return
        if (event.nativeEvent && event.nativeEvent.isComposing) return
        if (event.isComposing) return
        event.preventDefault()
        if (canSend) controller.send()
      }

      const permissionOption = PERMISSION_OPTIONS.find((option) => option.id === state.permission)
      // 是什么就写什么：会话里同步到的权限写实际值
      const permissionLabel = t(permissionOption ? permissionOption.labelKey : 'fullAccess')
      const permissionIcon = permissionOption && permissionOption.icon ? permissionOption.icon : 'shield'

      return h(
        'div',
        { className: 'dqc-compose-wrap' },
        h(
          'div',
          {
            className: 'dqc-composer',
            'data-focus': focused ? 'true' : 'false',
            'data-disabled': disabled ? 'true' : 'false',
          },
          attachments.length > 0
            ? h(
                'div',
                { className: 'dqc-attachments' },
                attachments.map((attachment) =>
                  h(
                    'div',
                    {
                      key: attachment.id,
                      className: 'dqc-attachment',
                      'data-kind': attachment.kind,
                      'data-status': attachment.status || 'ready',
                      title: attachment.name,
                    },
                    attachment.kind === 'image' && attachment.previewUrl
                      ? h('img', { className: 'dqc-attachment-thumb', src: attachment.previewUrl, alt: '' })
                      : h(
                          'span',
                          { className: 'dqc-attachment-ext' },
                          String(attachment.name || 'file').split('.').pop().slice(0, 4).toUpperCase(),
                        ),
                    h(
                      'span',
                      { className: 'dqc-attachment-info' },
                      h('span', { className: 'dqc-attachment-name' }, attachment.name),
                      h(
                        'span',
                        { className: 'dqc-attachment-note' },
                        attachment.status === 'uploading'
                          ? `${t('uploadingAttachment')}${attachment.progress ? ` ${attachment.progress}%` : '…'}`
                          : attachment.status === 'error'
                            ? attachment.error || t('sendError')
                            : attachment.size >= 1024 * 1024
                              ? `${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${Math.max(1, Math.round(attachment.size / 1024))} KB`,
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dqc-attachment-remove',
                        title: t('removeAttachment'),
                        'aria-label': t('removeAttachment'),
                        disabled: state.busy,
                        onClick: () => controller.removeAttachment(attachment.id),
                      },
                      h(Icon, { name: 'close', size: 10 }),
                    ),
                  ),
                ),
              )
            : null,
          h('textarea', {
            ref: textareaRef,
            className: 'dqc-textarea',
            value: state.draft,
            rows: 1,
            placeholder,
            'aria-label': placeholder,
            'data-dqc-input': '',
            disabled,
            onChange: (event) => controller.setDraft(event.target.value),
            onPaste: (event) => {
              const clipboard = event.clipboardData
              if (!clipboard) return
              const files = []
              for (const item of Array.from(clipboard.items || [])) {
                if (!item || item.kind !== 'file') continue
                const file = item.getAsFile()
                if (file && file.size > 0) files.push(file)
              }
              if (files.length === 0) {
                for (const file of Array.from(clipboard.files || [])) {
                  if (file && file.size > 0) files.push(file)
                }
              }
              if (files.length > 0) {
                event.preventDefault()
                controller.addFiles(files)
              }
            },
            onFocus: () => setFocused(true),
            onBlur: () => setFocused(false),
            onKeyDown,
            spellCheck: false,
          }),
          h(
            'div',
            { className: 'dqc-compose-bar' },
            h(
              'div',
              { className: 'dqc-compose-left' },
              state.workspaceMenuOpen
                ? h(
                    'div',
                    { className: 'dqc-ws-menu', role: 'menu' },
                    h(
                      'div',
                      {
                        className: 'dqc-ws-title',
                        title: '双击查看上次失败的原因',
                        onDblClick: () => controller.toggleCreateDetail(),
                      },
                      '新建对话 · 选择工作区',
                    ),
                    h(
                      'div',
                      { className: 'dqc-ws-hint dqc-ws-current' },
                      '当前工作区：' + (controller.workspaceName(state.sessionWorkspaceId) || '未选择'),
                    ),
                    state.lastCreateNote
                      ? h('div', { className: 'dqc-ws-hint dqc-ws-note' }, String(state.lastCreateNote).slice(0, 80))
                      : null,
                    h('div', { className: 'dqc-ws-hint dqc-ws-foot' }, '点一项，就在其中新建对话'),
                    state.createDetailOpen && state.lastCreateDetail
                      ? h('div', { className: 'dqc-ws-hint dqc-ws-raw' }, String(state.lastCreateDetail).slice(0, 300))
                      : null,

                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dqc-ws-item',
                        'data-active': state.workspaceId ? 'false' : 'true',
                        'data-hint': '直接新建',
                        disabled: false,
                        onClick: () => controller.createInWorkspace(''),
                      },
                      h('span', null, t('workspaceDefault')),
                      h('span', { className: 'dqc-ws-item-path' }, '不额外指定工作区'),
                    ),
                    state.workspaces.map((item) =>
                      h(
                        'button',
                        {
                          key: item.id,
                          type: 'button',
                          className: 'dqc-ws-item',
                          'data-active': item.id === state.workspaceId ? 'true' : 'false',
                          'data-current': item.id === state.sessionWorkspaceId ? 'true' : 'false',
                          disabled: false,
                          onClick: () => controller.createInWorkspace(item.id),
                        },
                        h('span', null, item.title || item.path || item.id),
                        h('span', { className: 'dqc-ws-item-path' }, item.path || ''),
                      ),
                    ),
                  )
                : null,
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-tool-pill dqc-tool-plus',
                  title: t('attach'),
                  'aria-label': t('attach'),
                  disabled: state.busy,
                  onClick: () => fileInputRef.current && fileInputRef.current.click(),
                },
                h(Icon, { name: 'plus', size: 15 }),
              ),
              h('input', {
                ref: fileInputRef,
                type: 'file',
                multiple: true,
                style: { display: 'none' },
                onChange: (event) => {
                  controller.addFiles(event.target.files)
                  event.target.value = ''
                },
              }),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-tool-pill dqc-tool-permission',
                  'data-active': state.permissionMenuOpen ? 'true' : 'false',
                  onClick: () => controller.toggleToolMenu('permission'),
                },
                h(Icon, { name: permissionIcon, size: 14 }),
                h('span', { className: 'dqc-tool-pill-label' }, permissionLabel),
                h(Icon, { name: 'chevron-down', size: 11 }),
              ),
            ),
            h(
              'div',
              { className: 'dqc-compose-right' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-tool-pill dqc-tool-model',
                  'data-active': state.modelMenuOpen ? 'true' : 'false',
                  onClick: () => controller.toggleToolMenu('model'),
                },
                h('span', { className: 'dqc-tool-pill-label' }, controller.modelLabel()),
              ),
              state.modelTouched
                ? h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-tool-pill dqc-tool-reasoning',
                  'data-active': state.modelMenuOpen ? 'true' : 'false',
                  onClick: () => controller.toggleToolMenu('model'),
                },
                h('span', { className: 'dqc-tool-pill-label' }, controller.reasoningLabel()),
                h(Icon, { name: 'chevron-down', size: 11 }),
              )
                : null,
              h(
                'div',
                { className: 'dqc-compose-actions' },
                state.running
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dqc-stop',
                        onClick: () => controller.stop(),
                        title: t('stop'),
                        'aria-label': t('stop'),
                        'data-dqc-stop': '',
                      },
                      h(Icon, { name: 'stop', size: 15 }),
                    )
                  : null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-send',
                    onClick: () => controller.send(),
                    disabled: !canSend,
                    title: t('send'),
                    'aria-label': t('send'),
                    'data-dqc-send': '',
                  },
                  h(Icon, { name: 'send', size: 16, strokeWidth: 1.9 }),
                ),
              ),
            ),
          ),
        ),
        state.permissionMenuOpen ? h(PermissionMenu, { controller, state, t }) : null,
        state.modelMenuOpen ? h(ModelMenu, { controller, state, t }) : null,
      )
    }

    // ---------------------------------------------------------------------
    // Menus
    // ---------------------------------------------------------------------

    function HistoryMenu({ controller, state, t, menuRef, dark }) {
      const rows = []
      const seen = new Set()
      // Every session the DSH session list knows about, newest first — not just the
      // ones this panel happened to see.
      for (const row of controller.listSessions()) {
        if (seen.has(row.id)) continue
        seen.add(row.id)
        rows.push(row)
      }
      for (const id of state.history) {
        if (seen.has(id)) continue
        if (!controller.sessionExists(id)) continue
        if (controller.isArchivedSession(id)) continue
        const summary = controller.sessionRow(id)
        if (!summary) continue
        if (summary.blank && id !== state.sessionId) continue
        seen.add(id)
        rows.push({ id, summary })
      }
      if (state.sessionId && !rows.some((row) => row.id === state.sessionId)) {
        const summary = controller.sessionRow(state.sessionId)
        if (summary) rows.unshift({ id: state.sessionId, summary })
      }
      return h(
        'div',
        { className: 'dqc-menu', role: 'menu', ref: menuRef, 'data-dqc-menu': 'history', 'data-dqc-dark': dark ? 'true' : 'false' },
        h(
          'div',
          { className: 'dqc-menu-title' },
          h(
            'button',
            {
              type: 'button',
              className: 'dqc-menu-back',
              title: t('back'),
              'aria-label': t('back'),
              onClick: () => controller.toggleMenu('more'),
            },
            '‹',
          ),
          h('span', { className: 'dqc-menu-title-text' }, t('history')),
        ),
        rows.length === 0
          ? h(
              'div',
              { className: 'dqc-empty-menu' },
              h('div', null, t('noHistory')),
              h('div', null, t('historyEmptyHint')),
            )
          : h(
              'div',
              { className: 'dqc-menu-list' },
              rows.map(({ id, summary }) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-history-item',
                    key: id,
                    'data-current': id === state.sessionId ? 'true' : 'false',
                    onClick: () => controller.selectHistory(id),
                  },
                  h('span', { className: 'dqc-history-icon' }, h(Icon, { name: 'history', size: 12 })),
                  h(
                    'span',
                    { className: 'dqc-history-text' },
                    h(
                      'span',
                      { className: 'dqc-history-title' },
                      cleanTitle(summary.title) || cleanTitle(summary.displayTitle) || t('newChatTitle'),
                    ),
                    h('span', { className: 'dqc-history-time' }, relativeTime(summary.updatedAt, state.lang, t)),
                  ),
                ),
              ),
            ),
      )
    }

    // User-visible changes only: one line per change, newest version first.
    const CHANGELOG = [
      {
        version: '1.1.3',
        date: '2026-12-16',
        items: [
          { zh: '适配 DSH 0.3.0：修复入口认证、问答/审批桥接与面板当前会话联动', en: 'DSH 0.3.0 compatibility: fixed entry authentication, question/approval bridges and panel session tracking for the new DSH' },
        ],
      },
      {
        version: '1.1.1',
        date: '2026-12-09',
        items: [
          { zh: '审批可以在球上直接答：主窗口卡片照旧，两边谁先点算谁', en: 'Answer approvals on the ball: the main-window card still appears, whichever is clicked first wins' },
          { zh: '审批卡片带工具名、工作目录与完整命令，不用点开就能看清', en: 'Approval cards show tool, working directory and the full command up front' },
          { zh: '球上审批等待 120 秒，不再 20 秒就回落主窗口', en: 'The ball waits 120s for an approval instead of falling back after 20s' },
          { zh: '并发审批排队上球，不会再被后一个覆盖', en: 'Concurrent approvals queue up instead of overwriting each other' },
        ],
      },
      {
        version: '1.1.1',
        date: '2026-11-28',
        items: [
          { zh: '「更多」里可以检查更新；有新版时能复制一段升级指令交给 agent', en: 'Check for updates from the More menu; when there is a newer release you can copy an upgrade prompt for your agent' },
          { zh: '只升不降：本地比线上新时只提示，不给升级按钮', en: 'Never downgrades: when the local build is newer it only says so' },
        ],
      },
      {
        version: '1.0.1',
        date: '2026-11-24',
        items: [
          { zh: '关于页只保留一句话介绍、版本号与原作者署名', en: 'About now holds a one-line intro, the version and the original author credit' },
          { zh: '新增「更新日志」，改动集中在这里查', en: 'New "Changelog" view — all changes live here' },
        ],
      },
      {
        version: '1.0.0',
        date: '2026-11-22',
        items: [
          { zh: '鲸尾图标，跟随系统深浅色自动切换', en: 'Whale-tail icon that follows the system light/dark mode' },
          { zh: '点一下展开对话、再点一下收起', en: 'Click the ball to open the chat, click again to close' },
          { zh: '贴边时藏一半到屏幕外，鼠标移上去能拉回来', en: 'Snaps to the edge half off-screen and comes back when you drag it' },
          { zh: '8 套主题皮肤（玻璃/暖砂/粗砂/雾面/青竹/亚麻/樱/午夜），支持自定义底色与强调色', en: '8 theme skins (Glass, Sand, Grit, Haze, Mint, Linen, Sakura, Midnight) plus custom base and accent colours' },
          { zh: '布纹与颗粒是真实 CSS 纹理，不是图片', en: 'Weave and grain are real CSS textures, not images' },
          { zh: '颜色模式三档：跟随系统 / 浅色 / 深色', en: 'Colour mode: follow system / light / dark' },
          { zh: '会话下拉可切换全部会话，已归档的自动隐藏', en: 'Session menu lists every session; archived ones are hidden' },
          { zh: '权限默认跟随「自动审查」插件，装了就用它', en: 'Permissions default to Auto review when that plugin is installed' },
          { zh: '余额改成悬停气泡卡片', en: 'Balance shown as a card on hover' },
          { zh: '面板尺寸对齐 412×608，窗口默认不置顶', en: 'Panel sized 412×608, window no longer always-on-top' },
          { zh: '贴边位置按屏幕比例记住，换显示器不跑丢', en: 'Edge position is stored as a screen ratio, so it survives monitor changes' },
        ],
      },
    ]

    function SkinBox({ controller, state, t, extra }) {
      return h(
          'div',
          { className: 'dqc-skin-box' },
          h('div', { className: 'dqc-skin-title' }, t('theme')),
          h(
            'div',
            { className: 'dqc-skin-row' },
            SKINS.map((skin) =>
              h(
                'button',
                {
                  type: 'button',
                  key: skin.id,
                  className: 'dqc-skin-dot',
                  'data-active': state.skin === skin.id ? 'true' : 'false',
                  title: skinLabel(skin, state.lang),
                  'aria-label': skinLabel(skin, state.lang),
                  style: { background: skin.swatch },
                  onClick: () => controller.setSkin(skin.id),
                },
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-skin-dot dqc-skin-dot-custom',
                'data-active': state.skin === 'custom' ? 'true' : 'false',
                title: t('themeCustom'),
                'aria-label': t('themeCustom'),
                onClick: () => controller.setSkin('custom'),
              },
              '+',
            ),
          ),
          h(
            'div',
            { className: 'dqc-skin-row dqc-colormode-row' },
            h('span', { className: 'dqc-skin-colormode-label' }, t('colorMode')),
            [
              ['system', t('colorModeSystem')],
              ['light', t('colorModeLight')],
              ['dark', t('colorModeDark')],
            ].map(([value, label]) =>
              h(
                'button',
                {
                  type: 'button',
                  key: value,
                  className: 'dqc-skin-grain-btn',
                  'data-active': (state.colorMode || 'system') === value ? 'true' : 'false',
                  onClick: () => controller.setColorMode(value),
                },
                label,
              ),
            ),
          ),
          state.skin === 'custom'
            ? [
                h(
                'div',
                { className: 'dqc-skin-colors', key: 'colors' },
                h(
                  'label',
                  null,
                  t('themeBg'),
                  h('input', {
                    type: 'color',
                    className: 'dqc-skin-color',
                    value: (state.skinCustom && state.skinCustom.bg) || DEFAULT_SKIN.bg,
                    onInput: (event) => controller.setSkinColor('bg', event.target.value),
                  }),
                ),
                h(
                  'label',
                  null,
                  t('themeAccent'),
                  h('input', {
                    type: 'color',
                    className: 'dqc-skin-color',
                    value: (state.skinCustom && state.skinCustom.accent) || DEFAULT_SKIN.accent,
                    onInput: (event) => controller.setSkinColor('accent', event.target.value),
                  }),
                ),
              ),
              h(
                'div',
                { className: 'dqc-skin-colors', key: 'grain' },
                h(
                  'label',
                  null,
                  t('themeGrain'),
                  h(
                    'span',
                    { className: 'dqc-skin-grain' },
                    [
                      ['.08', t('grainLow')],
                      ['.26', t('grainMid')],
                      ['.46', t('grainHigh')],
                    ].map(([value, label]) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: value,
                          className: 'dqc-skin-grain-btn',
                          'data-active': String((state.skinCustom && state.skinCustom.grain) || '.18') === value ? 'true' : 'false',
                          onClick: () => controller.setSkinColor('grain', value),
                        },
                        label,
                      ),
                    ),
                  ),
                ),
              ),
              ]
            : null,
          extra || null,
        )
    }

    function MoreMenu({ controller, state, t, menuRef, standalone, dark }) {
      // Collapse state lives here: this component owns the about block, so a useState in
      // Panel would be out of scope and crash the whole panel on open.
      const [aboutOpen, setAboutOpen] = useState(false)
      const [changelogOpen, setChangelogOpen] = useState(false)
      const [update, setUpdate] = useState(null)
      const [updateCopied, setUpdateCopied] = useState(false)
      const [openHint, setOpenHint] = useState('')
      const skinName = (skin) => (skin.name[state.lang === 'en' ? 'en' : 'zh'])
      const plainVersion = (value) => String(value || '').replace(/^v/i, '').replace(/-.*$/, '')
      const versionParts = (value) => {
        const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(value ?? '').trim())
        return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null
      }
      const relationOf = (current, tag) => {
        const left = versionParts(tag)
        const right = versionParts(current)
        if (!left || !right) return 'unknown'
        for (let index = 0; index < 3; index += 1) {
          if (left[index] !== right[index]) return left[index] > right[index] ? 'newer' : 'older'
        }
        return 'same'
      }
      const checkViaBrowser = async () => {
        // The host half only exists after DSH reloads; until then ask GitHub directly.
        const response = await fetch('https://api.github.com/repos/JacobYixi/dsh-whale-ball/releases/latest', {
          headers: { accept: 'application/vnd.github+json' },
          cache: 'no-store',
        })
        if (!response.ok) throw new Error('http-' + response.status)
        const release = await response.json()
        const assets = Array.isArray(release.assets) ? release.assets : []
        const tgz = assets.find((asset) => typeof asset?.name === 'string' && asset.name.endsWith('.tgz'))
        return {
          ok: true,
          current: VERSION,
          latest: release.tag_name,
          relation: release.prerelease === true ? 'unknown' : relationOf(VERSION, release.tag_name),
          prerelease: release.prerelease === true,
          assetUrl: tgz ? tgz.browser_download_url : '',
          pageUrl: release.html_url,
          listUrl: 'https://github.com/JacobYixi/dsh-whale-ball/releases',
          via: 'browser',
        }
      }
      const runUpdateCheck = async () => {
        setUpdate({ phase: 'busy' })
        setUpdateCopied(false)
        let data = null
        try {
          const response = await fetch(
            '/dsh-quick-chat-appearance/update-check?current=' + encodeURIComponent(VERSION),
            { cache: 'no-store' },
          )
          if (response.ok) data = await response.json()
          else if (response.status === 404) data = { ok: false, reason: 'no-host' }
          else data = { ok: false, reason: 'http-' + response.status }
        } catch {
          data = { ok: false, reason: 'network' }
        }
        if (data && data.reason === 'no-host') {
          try {
            data = await checkViaBrowser()
          } catch {
            data = { ok: false, reason: 'no-host' }
          }
        }
        setUpdate({ phase: 'done', data })
      }
      const openExternal = async (target) => {
        if (!target) return
        setOpenHint('')
        let opened = false
        try {
          const response = await fetch('/dsh-quick-chat-appearance/update-open', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ url: target }),
          })
          opened = response.ok
        } catch {
          opened = false
        }
        if (opened) return
        // Host half not reloaded yet (or it refused): fall back to the page itself.
        let win = null
        try {
          win = window.open(target, '_blank', 'noopener,noreferrer')
        } catch {
          win = null
        }
        if (win) return
        try {
          await navigator.clipboard.writeText(target)
          setOpenHint(t('updateLinkCopied'))
        } catch {
          setOpenHint(target)
        }
      }
      const upgradePrompt = (data) => {
        const latest = plainVersion(data.latest)
        const source = data.assetUrl || data.pageUrl || ''
        return [
          '请帮我把 DSH 插件 dsh-whale-ball 升级到 v' + latest + '。',
          '',
          '安装源：' + source,
          '',
          '步骤：',
          '1. 用 dsh 的 bundle 安装方式从上面的 tgz 安装，覆盖现有的 dsh-whale-ball',
          '2. 装完检查 profile 里 dsh-whale-ball 的版本号是 ' + latest,
          '3. 提醒我重启 DSH，悬浮球才会换成新版本',
          '如果安装失败，把错误原文贴给我，不要自己改插件文件。',
        ].join('\n')
      }
      const copyUpgradePrompt = async (data) => {
        const text = upgradePrompt(data)
        try {
          await navigator.clipboard.writeText(text)
          setUpdateCopied(true)
        } catch {
          window.prompt(t('updateCopy'), text)
        }
      }
      const renderUpdateResult = () => {
        if (!update) return null
        if (update.phase === 'busy') {
          return h('div', { className: 'dqc-update' }, t('updateChecking'))
        }
        const data = update.data || {}
        if (!data.ok) {
          return h(
            'div',
            { className: 'dqc-update' },
            h('div', null, t('updateFailed')),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-update-link',
                onClick: () => openExternal(data.pageUrl || 'https://github.com/JacobYixi/dsh-whale-ball/releases'),
              },
              t('updateHistory') + ' ›',
            ),
          )
        }
        const local = plainVersion(data.current || VERSION)
        const remote = plainVersion(data.latest)
        const historyLink = h(
          'button',
          {
            type: 'button',
            className: 'dqc-update-link',
            onClick: () => openExternal(data.listUrl || data.pageUrl),
          },
          t('updateHistory') + ' ›',
        )
        if (data.relation === 'newer') {
          return h(
            'div',
            { className: 'dqc-update' },
            h('div', { className: 'dqc-update-strong' }, t('updateAvailable', { version: remote })),
            h(
              'div',
              { className: 'dqc-update-actions' },
              h(
                'button',
                { type: 'button', className: 'dqc-update-btn', 'data-primary': 'true', onClick: () => openExternal(data.pageUrl) },
                t('updateOpen'),
              ),
              h(
                'button',
                { type: 'button', className: 'dqc-update-btn', onClick: () => copyUpgradePrompt(data) },
                updateCopied ? t('updateCopied') : t('updateCopy'),
              ),
            ),
            historyLink,
          )
        }
        if (data.relation === 'older') {
          return h(
            'div',
            { className: 'dqc-update' },
            h('div', { className: 'dqc-update-strong' }, t('updateOlder', { local, remote })),
            historyLink,
          )
        }
        if (data.relation === 'same') {
          return h('div', { className: 'dqc-update' }, t('updateSame', { version: local }))
        }
        return h(
          'div',
          { className: 'dqc-update' },
          h('div', null, t('updateUnknown', { local: local || '-', remote: remote || '-' })),
          historyLink,
        )
      }
      if (changelogOpen) {
        return h(
          'div',
          {
            className: 'dqc-menu',
            role: 'menu',
            ref: menuRef,
            'data-dqc-menu': 'changelog',
            'data-dqc-dark': dark ? 'true' : 'false',
          },
          h(
            'div',
            { className: 'dqc-menu-title dqc-menu-title-back' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-menu-back',
                title: t('back'),
                'aria-label': t('back'),
                onClick: () => setChangelogOpen(false),
              },
              '‹',
            ),
            h('span', null, t('changelog')),
          ),
          h(
            'div',
            { className: 'dqc-changelog' },
            CHANGELOG.map((entry) =>
              h(
                'div',
                { key: entry.version, className: 'dqc-changelog-entry' },
                h('div', { className: 'dqc-changelog-version' }, `${entry.version} · ${entry.date}`),
                h(
                  'div',
                  { className: 'dqc-changelog-items' },
                  entry.items.map((item, index) =>
                    h('div', { key: index, className: 'dqc-changelog-item' }, `· ${state.lang === 'en' ? item.en : item.zh}`),
                  ),
                ),
              ),
            ),
          ),
        )
      }
      return h(
        'div',
        { className: 'dqc-menu', role: 'menu', ref: menuRef, 'data-dqc-menu': 'more', 'data-dqc-dark': dark ? 'true' : 'false' },
        h('div', { className: 'dqc-menu-title' }, t('more')),
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-menu-item',
            onClick: () => controller.newChat(),
            disabled: state.busy || state.loading,
            role: 'menuitem',
          },
          h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'compose', size: 14 })),
          h('span', { className: 'dqc-menu-label' }, t('newChat')),
          h(
            'span',
            { className: 'dqc-menu-sub' },
            controller.workspaceName(state.workspaceId) || '未分组',
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-menu-item',
            onClick: () => controller.store.set({ menuOpen: false, workspaceMenuOpen: true }),
            disabled: state.busy || state.loading,
            role: 'menuitem',
          },
          h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'folder', size: 14 })),
          h('span', { className: 'dqc-menu-label' }, '新建对话 · 选择工作区…'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-menu-item',
            onClick: () => controller.toggleMenu('history'),
            role: 'menuitem',
          },
          h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'history', size: 14 })),
          h('span', { className: 'dqc-menu-label' }, t('history')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-menu-item',
            onClick: () => controller.openSettings(),
            role: 'menuitem',
          },
          h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'sliders', size: 14 })),
          h('span', { className: 'dqc-menu-label' }, t('appearanceSettings')),
          h('span', { className: 'dqc-menu-trail' }, '\u203a'),
        ),
        h('div', { className: 'dqc-menu-sep' }),
        !standalone
          ? h(
              'button',
              {
                type: 'button',
                className: 'dqc-menu-item',
                onClick: () => controller.openFull(),
                role: 'menuitem',
              },
              h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'expand', size: 14 })),
              h('span', { className: 'dqc-menu-label' }, t('openFull')),
            )
          : null,
        !standalone && !state.nativeDesktop
          ? h(
              'button',
              {
                type: 'button',
                className: 'dqc-menu-item',
                onClick: () => (state.hiddenBubble ? controller.showBubble() : controller.hideBubble()),
                role: 'menuitem',
              },
              h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: state.hiddenBubble ? 'sparkle' : 'minus', size: 14 })),
              h(
                'span',
                { className: 'dqc-menu-label' },
                state.hiddenBubble ? t('showBubble') : t('hideBubble'),
                h('span', { className: 'dqc-menu-sub' }, t('hideBubbleHint')),
              ),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-menu-item',
            onClick: () => (standalone ? controller.closeWindow() : controller.close()),
            role: 'menuitem',
          },
          h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'minus', size: 14 })),
          h('span', { className: 'dqc-menu-label' }, standalone ? t('closeWindow') : t('closeMenu')),
        ),
        !standalone
          ? h(
              'button',
              {
                type: 'button',
                className: 'dqc-menu-item',
                onClick: () => controller.togglePin(),
                role: 'menuitem',
              },
              h('span', { className: 'dqc-menu-icon' }, h(Icon, { name: 'pin', size: 14 })),
              h('span', { className: 'dqc-menu-label' }, state.mode === 'pip' ? t('unpin') : t('pin')),
            )
          : null,
        h('div', { className: 'dqc-menu-sep' }),
        h(
          'div',
          { className: 'dqc-empty-menu', style: { textAlign: 'left', padding: '7px 9px 6px' } },
          h(
            'button',
            {
              type: 'button',
              className: 'dqc-menu-item',
              disabled: update?.phase === 'busy',
              onClick: () => runUpdateCheck(),
            },
            h('span', { className: 'dqc-menu-icon' }, '⟳'),
            h('span', { className: 'dqc-menu-label' }, t('updateCheck')),
            h(
              'span',
              { className: 'dqc-menu-trail' },
              update && update.phase === 'done' && update.data?.relation === 'newer' ? '●' : '',
            ),
          ),
          renderUpdateResult(),
          openHint ? h('div', { className: 'dqc-update' }, openHint) : null,
          h('div', { className: 'dqc-menu-sep', style: { margin: '6px 0' } }),
          h(
            'button',
            {
              type: 'button',
              className: 'dqc-menu-item',
              onClick: () => setChangelogOpen(true),
            },
            h('span', { className: 'dqc-menu-icon' }, '≡'),
            h('span', { className: 'dqc-menu-label' }, t('changelog')),
            h('span', { className: 'dqc-menu-trail' }, '›'),
          ),
          h('div', { className: 'dqc-menu-sep', style: { margin: '6px 0' } }),
          h(
            'button',
            {
              type: 'button',
              className: 'dqc-about-head',
              'data-open': aboutOpen ? 'true' : 'false',
              title: aboutOpen ? t('aboutCollapse') : t('aboutExpand'),
              onClick: () => setAboutOpen((open) => !open),
            },
            h('span', null, t('about')),
            h('span', { className: 'dqc-about-chevron' }, aboutOpen ? '▾' : '▸'),
          ),
          aboutOpen
            ? h(
                'div',
                { style: { marginTop: 2, display: 'flex', flexDirection: 'column', gap: 2 } },
                t('aboutBody')
                  .split('\n')
                  .map((line, index) => h('div', { key: index }, line)),
              )
            : null,
          aboutOpen ? h('div', { style: { marginTop: 3, opacity: 0.85 } }, t('version', { version: VERSION })) : null,
          aboutOpen ? h('div', { style: { marginTop: 5, fontSize: 10.5, opacity: 0.6 } }, t('aboutCredit')) : null,
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Bubble / sidebar launcher
    // ---------------------------------------------------------------------

    function Bubble({ controller, state, t }) {
      const dragRef = useRef(null)
      const [dragging, setDragging] = useState(false)
      const onPointerDown = (event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: state.bubble.x,
          originY: state.bubble.y,
          moved: false,
        }
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
        setDragging(true)
      }
      const onPointerMove = (event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return
        drag.moved = true
        controller.setBubble({ x: drag.originX + dx, y: drag.originY + dy })
      }
      const onPointerUp = (event) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        dragRef.current = null
        setDragging(false)
        try {
          event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
        if (drag.moved) {
          controller.persist()
        } else {
          controller.toggle()
        }
      }
      const onPointerCancel = (event) => {
        const drag = dragRef.current
        dragRef.current = null
        setDragging(false)
        if (!drag) return
        try {
          event.currentTarget.releasePointerCapture(drag.pointerId)
        } catch {
          /* noop */
        }
      }
      const onKeyDown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          controller.toggle()
        }
      }
      const hintStyle = {
        left: `${clamp(state.bubble.x - 24, 8, Math.max(8, window.innerWidth - 108))}px`,
        top: `${state.bubble.y < 42 ? state.bubble.y + 64 : state.bubble.y - 28}px`,
      }
      return h(
        Fragment,
        null,
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-bubble',
            style: { left: `${state.bubble.x}px`, top: `${state.bubble.y}px` },
            'data-dragging': dragging ? 'true' : 'false',
            'data-dqc-bubble': '',
            'aria-label': `${t('appName')} (Alt + Q)`,
            'aria-expanded': state.open ? 'true' : 'false',
            title: t('appName'),
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
            onKeyDown,
          },
          h('span', { className: 'dqc-bubble-mark' }, h(BrandMark, { size: 34 })),
          state.unread ? h('span', { className: 'dqc-bubble-badge', 'aria-label': t('history') }) : null,
        ),
        h('div', { className: 'dqc-bubble-hint', style: hintStyle }, isZh(state.lang) ? '桌面悬浮球 · Alt + Q' : 'Desktop Floating Ball · Alt + Q'),
      )
    }

    function SidebarLauncher({ controller, wide }) {
      const state = useStore(controller.store)
      const t = useT(state.lang)
      return h(
        Fragment,
        null,
        h(
          'button',
          {
            type: 'button',
            className: 'dqc-sidebar',
            'data-wide': wide ? 'true' : 'false',
            'data-hasunread': state.unread ? 'true' : 'false',
            'data-dqc-sidebar': '',
            onClick: () => controller.openDesktopWindow(),
            title: t('appName'),
            'aria-label': t('appName'),
          },
          h('span', { className: 'dqc-sidebar-icon' }, h(BrandMark, { size: 18 })),
          wide ? h('span', { className: 'dqc-sidebar-label' }, t('appName')) : null,
          wide ? h('span', { className: 'dqc-sidebar-kbd' }, 'Alt Q') : null,
        ),
        __dqReactDOM.createPortal(h(QuickChatShell, { controller }), document.body),
      )
    }

    // ---------------------------------------------------------------------
    // Panel shell
    // ---------------------------------------------------------------------

    function QuickChatShell({ controller }) {
      const state = useStore(controller.store)
      if (state.mode === 'pip') return null
      const t = makeTranslator(state.lang)
      const standalone = Boolean(state.standalone)
      return h(
        'div',
        {
          className: 'dqc-layer',
          'data-dqc-layer': '',
          'data-standalone': standalone ? 'true' : 'false',
        },
        state.open || standalone ? h(Panel, { controller, pip: false, standalone }) : null,
        !standalone && !state.open && !state.hiddenBubble && !state.nativeDesktop
          ? h(Bubble, { controller, state, t })
          : null,
      )
    }

    function StandaloneRoot({ controller }) {
      return h(QuickChatShell, { controller })
    }

    function PipWindow({ controller }) {
      const state = useStore(controller.store)
      const t = useT(state.lang)
      return h(
        'div',
        { className: 'dqc-layer', 'data-dqc-pip-layer': '' },
        h(Panel, { controller, pip: true }),
        h('div', { className: 'dqc-pip-overlay' }),
      )
    }

    /** Poll the host for the user-selected avatar + chat background. */
    function useChatAppearance() {
      const [appearance, setAppearance] = useState(null)
      useEffect(() => {
        let alive = true
        let lastLanguage = ''
        const load = async () => {
          try {
            const res = await fetch('/dsh-quick-chat-appearance', { cache: 'no-store' })
            if (!res.ok) return
            const body = await res.json().catch(() => null)
            if (!body || body.ok === false) return
            const language = body.language === 'zh' || body.language === 'en' ? body.language : 'auto'
            if (language !== lastLanguage) {
              lastLanguage = language
              try {
                window.dispatchEvent(new CustomEvent('dqc-language', { detail: language }))
              } catch {
                /* noop */
              }
            }
            const next = {
              ball: body.ball && typeof body.ball === 'object' ? body.ball : null,
              assistantName: typeof body.assistantName === 'string' ? body.assistantName : '',
              chatBackgroundFit: body.chatBackgroundFit === 'contain' || body.chatBackgroundFit === 'stretch' ? body.chatBackgroundFit : 'cover',
              chatBackgroundCrop:
                body.chatBackgroundCrop && typeof body.chatBackgroundCrop === 'object' ? body.chatBackgroundCrop : null,
              chatBackgroundPosition:
                body.chatBackgroundPosition === 'top' ||
                body.chatBackgroundPosition === 'bottom' ||
                body.chatBackgroundPosition === 'left' ||
                body.chatBackgroundPosition === 'right'
                  ? body.chatBackgroundPosition
                  : 'center',
              messageColors: {
                user: body.messageColors && typeof body.messageColors.user === 'string' ? body.messageColors.user : '',
                ai: body.messageColors && typeof body.messageColors.ai === 'string' ? body.messageColors.ai : '',
              },
              chatBackground:
                body.chatBackground && typeof body.chatBackground === 'object' ? body.chatBackground : null,
            }
            if (alive) {
              setAppearance((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next))
            }
          } catch {
            /* 预览页或旧 Host 没有该路由：保持默认外观 */
          }
        }
        void load()
        const timer = setInterval(load, 3000)
        return () => {
          alive = false
          clearInterval(timer)
        }
      }, [])
      return appearance
    }

    function isDarkColor(value) {
      const match = /^#([0-9a-f]{6})$/i.exec(typeof value === 'string' ? value : '')
      if (!match) return false
      const number = Number.parseInt(match[1], 16)
      const red = (number >> 16) & 255
      const green = (number >> 8) & 255
      const blue = number & 255
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 128
    }

    const BALL_SHAPE_OPTIONS = [
      { id: 'circle', label: '圆形', aspect: 1 },
      { id: 'rounded', label: '圆角方形', aspect: 1 },
      { id: 'square', label: '方形', aspect: 1 },
      { id: 'wide', label: '横向长方形', aspect: 1.5 },
      { id: 'tall', label: '竖向长方形', aspect: 1 / 1.5 },
    ]

    function ballShapeAspect(shape) {
      if (shape === 'wide') return 1.5
      if (shape === 'tall') return 1 / 1.5
      return 1
    }

    function ballShapeRadius(shape) {
      if (shape === 'rounded') return '24%'
      if (shape === 'square') return '12%'
      if (shape === 'wide' || shape === 'tall') return '16%'
      return '50%'
    }

    function fitCropBoxToShape(box, imageRect, aspect) {
      if (!imageRect || !imageRect.width || !imageRect.height) return box
      const imageAspect = imageRect.width / imageRect.height
      const centerX = box ? box.x + box.w / 2 : 0.5
      const centerY = box ? box.y + box.h / 2 : 0.5
      let w = box ? Math.max(0.02, box.w) : 0.8
      let h = (w * imageAspect) / Math.max(0.01, aspect)
      if (h > 0.9) {
        h = 0.9
        w = (h * aspect) / imageAspect
      }
      w = Math.min(1, Math.max(0.02, w))
      h = Math.min(1, Math.max(0.02, h))
      return {
        x: Math.max(0, Math.min(1 - w, centerX - w / 2)),
        y: Math.max(0, Math.min(1 - h, centerY - h / 2)),
        w,
        h,
      }
    }

    function BallVisual({ ball, className, style, fallback = null, alt = '' }) {
      const shape = ball && typeof ball.shape === 'string' ? ball.shape : 'circle'
      const radius = ballShapeRadius(shape)
      const crop = ball && ball.crop && typeof ball.crop === 'object' ? ball.crop : null
      const wrapperStyle = { position: 'relative', overflow: 'hidden', display: 'block', borderRadius: radius, ...style }
      if (ball && ball.kind === 'color' && typeof ball.color === 'string') {
        return h(
          'span',
          {
            className,
            style: {
              ...wrapperStyle,
              background: ball.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
          },
          fallback,
        )
      }
      if (ball && ball.url && ball.kind === 'video') {
        return h(
          'span',
          { className, style: wrapperStyle },
          h('video', {
            className: 'dqc-avatar-media',
            src: ball.url,
            muted: true,
            autoPlay: true,
            loop: true,
            playsInline: true,
            style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
          }),
        )
      }
      if (ball && ball.url) {
        const imageStyle = crop
          ? {
              position: 'absolute',
              display: 'block',
              maxWidth: 'none',
              maxHeight: 'none',
              width: `${100 / Math.max(0.01, crop.w)}%`,
              height: `${100 / Math.max(0.01, crop.h)}%`,
              left: `${-(crop.x / Math.max(0.01, crop.w)) * 100}%`,
              top: `${-(crop.y / Math.max(0.01, crop.h)) * 100}%`,
              objectFit: 'fill',
            }
          : { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
        return h(
          'span',
          { className, style: wrapperStyle },
          h('img', { src: ball.url, alt, draggable: false, style: imageStyle }),
        )
      }
      return h(
        'span',
        {
          className,
          style: { ...wrapperStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' },
        },
        fallback,
      )
    }

    // The floating-ball mark: white/dark disc + whale fluke, mirrored from the desktop ball icons.
    function FlukeMark({ size = 24 }) {
      return h(
        'svg',
        {
          className: 'dqc-fluke',
          width: size,
          height: size,
          viewBox: '0 0 64 64',
          'aria-hidden': 'true',
          style: { display: 'block', shapeRendering: 'geometricPrecision' },
        },
        h('g', {
          fill: 'currentColor',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinejoin: 'round',
          strokeLinecap: 'round',
        },
          h('path', { d: 'M32,26.6 C27,25.4 21,23.6 16.4,20.8 C13,18.6 11.4,16.6 11.6,15 C16,14.2 22,15.4 27,17.8 C29.4,19 31.2,21 32.2,23.4 C33.2,21 35,19 37.4,17.8 C42.4,15.4 48.4,14.2 52.8,15 C53,16.6 51.4,18.6 48,20.8 C43.4,23.6 37,25.4 32,26.6 Z' }),
          h('path', { d: 'M30.6,24.6 C32.2,33 36.6,41.4 43.4,50 L49.4,45.6 C42,37 36,28.4 33.4,23 Z' })),
        h('circle', { cx: 52, cy: 34.6, r: 2.1, fill: 'currentColor' }),
      )
    }

    function PetAvatar({ appearance, size = 24 }) {
      const ball = appearance && appearance.ball
      const url = ball && typeof ball.url === 'string' ? ball.url : null
      const shape = ball && typeof ball.shape === 'string' ? ball.shape : 'circle'
      const aspect = ballShapeAspect(shape)
      const avatarStyle = {
        width: `${Math.round(size * aspect)}px`,
        height: `${size}px`,
        borderRadius: ballShapeRadius(shape),
      }
      if (ball && ball.kind === 'color' && typeof ball.color === 'string') {
        return h(
          'div',
          { className: 'dqc-ai-avatar', style: { ...avatarStyle, background: ball.color } },
          h(BrandMark, { size }),
        )
      }
      if (url) {
        return h(BallVisual, { ball, className: 'dqc-ai-avatar', alt: '', style: avatarStyle })
      }
      return h('div', { className: 'dqc-ai-avatar', style: avatarStyle }, h(FlukeMark, { size }))
    }

    function AppearanceSettings() {
      const [appearance, setAppearance] = useState(null)
      const [status, setStatus] = useState('')
      const [busy, setBusy] = useState(false)
      const [language, setLanguage] = useState('auto')
      const ballInputRef = useRef(null)
      const bgInputRef = useRef(null)
      const [crop, setCrop] = useState(null)
      const [bgEditor, setBgEditor] = useState(null)
      const bgStageRef = useRef(null)
      const cropStageRef = useRef(null)
      const [sizeDraft, setSizeDraft] = useState(60)
      const [shapeDraft, setShapeDraft] = useState('circle')
      const [nameDraft, setNameDraft] = useState('DeepSeek')
      const [bgFitDraft, setBgFitDraft] = useState('cover')
      const [bgPosDraft, setBgPosDraft] = useState('center')
      const [userColorDraft, setUserColorDraft] = useState('')
      const [aiColorDraft, setAiColorDraft] = useState('')
      const lang = language === 'auto' ? (typeof document !== 'undefined' && document.documentElement.lang) || navigator.language || 'zh' : language
      const L = (zh, en) => trText(lang, zh, en)

      const load = async () => {
        try {
          const res = await fetch('/dsh-quick-chat-appearance', { cache: 'no-store' })
          if (!res.ok) return null
          const body = await res.json().catch(() => null)
          if (body && body.ok !== false) {
            setAppearance(body)
            setLanguage(body.language === 'zh' || body.language === 'en' ? body.language : 'auto')
            return body
          }
        } catch {
          /* Host 尚未重启时保持空状态 */
        }
        return null
      }

      useEffect(() => {
        void load()
        const onRefresh = () => {
          void load()
        }
        if (typeof window !== 'undefined') window.addEventListener('dqc:appearance-refresh', onRefresh)
        return () => {
          if (typeof window !== 'undefined') window.removeEventListener('dqc:appearance-refresh', onRefresh)
        }
      }, [])

      useEffect(() => {
        const next = appearance && appearance.ball && appearance.ball.size
        if (typeof next === 'number' && Number.isFinite(next)) setSizeDraft(next)
        const shape = appearance && appearance.ball && appearance.ball.shape
        if (BALL_SHAPE_OPTIONS.some((option) => option.id === shape)) setShapeDraft(shape)
        if (appearance && typeof appearance.assistantName === 'string') setNameDraft(appearance.assistantName)
        if (appearance && (appearance.chatBackgroundFit === 'cover' || appearance.chatBackgroundFit === 'contain' || appearance.chatBackgroundFit === 'stretch')) {
          setBgFitDraft(appearance.chatBackgroundFit)
        }
        if (
          appearance &&
          (appearance.chatBackgroundPosition === 'center' ||
            appearance.chatBackgroundPosition === 'top' ||
            appearance.chatBackgroundPosition === 'bottom' ||
            appearance.chatBackgroundPosition === 'left' ||
            appearance.chatBackgroundPosition === 'right')
        ) {
          setBgPosDraft(appearance.chatBackgroundPosition)
        }
        if (appearance && appearance.messageColors) {
          setUserColorDraft(typeof appearance.messageColors.user === 'string' ? appearance.messageColors.user : '')
          setAiColorDraft(typeof appearance.messageColors.ai === 'string' ? appearance.messageColors.ai : '')
        }
      }, [appearance])

      const chooseLanguage = async (next) => {
        setLanguage(next)
        try {
          window.dispatchEvent(new CustomEvent('dqc-language', { detail: next }))
        } catch {
          /* noop */
        }
        await save({ language: next })
      }

      const save = async (payload) => {
        setBusy(true)
        setStatus('')
        try {
          const res = await fetch('/dsh-quick-chat-appearance/appearance', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          setStatus(L('已保存'))
          await load()
        } catch (error) {
          setStatus(L('保存失败：') + (error instanceof Error ? error.message : String(error)))
        } finally {
          setBusy(false)
        }
      }

      const openCrop = (ball) => {
        if (!ball || !ball.url || ball.kind === 'video') return
        if (typeof ball.shape === 'string' && BALL_SHAPE_OPTIONS.some((option) => option.id === ball.shape)) {
          setShapeDraft(ball.shape)
        }
        const saved = ball.crop && typeof ball.crop === 'object' ? ball.crop : null
        setCrop({
          url: ball.url,
          kind: ball.kind,
          box: saved
            ? { x: saved.x, y: saved.y, w: saved.w, h: saved.h }
            : { x: 0.1, y: 0.1, w: 0.8, h: 0.8 },
          imageRect: null,
        })
      }

      const openBgEditor = (background) => {
        if (!background || !background.url) return
        const saved =
          appearance && appearance.chatBackgroundCrop && typeof appearance.chatBackgroundCrop === 'object'
            ? appearance.chatBackgroundCrop
            : null
        setBgEditor({
          url: background.url,
          box: saved
            ? { x: saved.x, y: saved.y, w: saved.w, h: saved.h }
            : { x: 0.1, y: 0.1, w: 0.8, h: 0.8 },
          imageRect: null,
        })
      }

      const startBgDrag = (event, mode) => {
        if (!bgEditor || !bgEditor.imageRect) return
        event.preventDefault()
        event.stopPropagation()
        const startX = event.clientX
        const startY = event.clientY
        const startBox = { ...bgEditor.box }
        const rect = bgEditor.imageRect
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
        const onMove = (moveEvent) => {
          const dx = (moveEvent.clientX - startX) / Math.max(1, rect.width)
          const dy = (moveEvent.clientY - startY) / Math.max(1, rect.height)
          const min = 0.04
          let left = startBox.x
          let top = startBox.y
          let right = startBox.x + startBox.w
          let bottom = startBox.y + startBox.h
          if (mode === 'move') {
            left = clamp(startBox.x + dx, 0, 1 - startBox.w)
            top = clamp(startBox.y + dy, 0, 1 - startBox.h)
            right = left + startBox.w
            bottom = top + startBox.h
          } else {
            if (mode.includes('w')) left = clamp(startBox.x + dx, 0, right - min)
            if (mode.includes('e')) right = clamp(startBox.x + startBox.w + dx, left + min, 1)
            if (mode.includes('n')) top = clamp(startBox.y + dy, 0, bottom - min)
            if (mode.includes('s')) bottom = clamp(startBox.y + startBox.h + dy, top + min, 1)
          }
          setBgEditor((editor) =>
            editor
              ? {
                  ...editor,
                  box: { x: left, y: top, w: Math.max(min, right - left), h: Math.max(min, bottom - top) },
                }
              : editor,
          )
        }
        const onUp = () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
      }

      const startCropDrag = (event, mode) => {
        if (!crop || !crop.imageRect) return
        event.preventDefault()
        event.stopPropagation()
        const startX = event.clientX
        const startY = event.clientY
        const startBox = { ...crop.box }
        const rect = crop.imageRect
        const aspect = ballShapeAspect(shapeDraft)
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
        const onMove = (moveEvent) => {
          const dx = moveEvent.clientX - startX
          const dy = moveEvent.clientY - startY
          if (mode === 'move') {
            setCrop((editor) =>
              editor
                ? {
                    ...editor,
                    box: {
                      ...startBox,
                      x: clamp(startBox.x + dx / Math.max(1, rect.width), 0, 1 - startBox.w),
                      y: clamp(startBox.y + dy / Math.max(1, rect.height), 0, 1 - startBox.h),
                    },
                  }
                : editor,
            )
            return
          }
          const startW = Math.max(2, startBox.w * rect.width)
          const startH = Math.max(2, startBox.h * rect.height)
          let scaleX = mode.includes('e') ? (startW + dx) / startW : (startW - dx) / startW
          let scaleY = mode.includes('s') ? (startH + dy) / startH : (startH - dy) / startH
          let scale = clamp((scaleX + scaleY) / 2, 0.08, 8)
          const west = mode.includes('w')
          const north = mode.includes('n')
          const anchorX = west ? startBox.x + startBox.w : startBox.x
          const anchorY = north ? startBox.y + startBox.h : startBox.y
          const maxW = west ? anchorX * rect.width : (1 - anchorX) * rect.width
          const maxH = north ? anchorY * rect.height : (1 - anchorY) * rect.height
          let widthPx = Math.min(startW * scale, maxW, maxH * aspect)
          let heightPx = widthPx / aspect
          widthPx = Math.max(8, widthPx)
          heightPx = Math.max(8, heightPx)
          if (heightPx > maxH) {
            heightPx = maxH
            widthPx = heightPx * aspect
          }
          if (widthPx > maxW) {
            widthPx = maxW
            heightPx = widthPx / aspect
          }
          const leftPx = west ? anchorX * rect.width - widthPx : anchorX * rect.width
          const topPx = north ? anchorY * rect.height - heightPx : anchorY * rect.height
          const next = {
            x: clamp(leftPx / Math.max(1, rect.width), 0, 1 - widthPx / Math.max(1, rect.width)),
            y: clamp(topPx / Math.max(1, rect.height), 0, 1 - heightPx / Math.max(1, rect.height)),
            w: widthPx / Math.max(1, rect.width),
            h: heightPx / Math.max(1, rect.height),
          }
          setCrop((editor) => (editor ? { ...editor, box: next } : editor))
        }
        const onUp = () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
      }

      const zoomCropByWheel = (event) => {
        if (!crop || !crop.imageRect) return
        event.preventDefault()
        const rect = crop.imageRect
        const aspect = ballShapeAspect(shapeDraft)
        const factor = event.deltaY < 0 ? 0.9 : 1.1
        const box = crop.box
        const centerX = box.x + box.w / 2
        const centerY = box.y + box.h / 2
        let widthPx = box.w * rect.width * factor
        let heightPx = widthPx / aspect
        widthPx = Math.max(12, Math.min(rect.width, widthPx))
        heightPx = Math.max(12, Math.min(rect.height, heightPx))
        widthPx = Math.min(widthPx, heightPx * aspect)
        heightPx = widthPx / aspect
        const w = widthPx / Math.max(1, rect.width)
        const h = heightPx / Math.max(1, rect.height)
        setCrop((editor) =>
          editor
            ? {
                ...editor,
                box: {
                  x: Math.max(0, Math.min(1 - w, centerX - w / 2)),
                  y: Math.max(0, Math.min(1 - h, centerY - h / 2)),
                  w,
                  h,
                },
              }
            : editor,
        )
      }

      const upload = async (target, file) => {
        if (!file) return
        setBusy(true)
        setStatus('')
        try {
          const res = await fetch(
            '/dsh-quick-chat-appearance/upload?target=' +
              target +
              '&name=' +
              encodeURIComponent(file.name || target),
            {
              method: 'POST',
              headers: { 'content-type': file.type || 'application/octet-stream' },
              body: file,
            },
          )
          if (!res.ok) throw new Error('HTTP ' + res.status)
          const result = await res.json().catch(() => null)
          setStatus(L('已上传', 'Uploaded'))
          const next = await load()
          if (target === 'ball') {
            if (result && result.kind && result.kind !== 'video' && result.url) {
              openCrop({ url: result.url, kind: result.kind })
            } else if (next && next.ball) {
              openCrop(next.ball)
            }
          } else if (target === 'chat') {
            const loadedBackground = next && next.chatBackground ? next.chatBackground : null
            if (loadedBackground && loadedBackground.url) openBgEditor(loadedBackground)
          }
        } catch (error) {
          setStatus(L('上传失败：', 'Upload failed: ') + (error instanceof Error ? error.message : String(error)))
        } finally {
          setBusy(false)
        }
      }

      const ball = appearance && appearance.ball ? appearance.ball : null
      const background = appearance && appearance.chatBackground ? appearance.chatBackground : null
      const ballKind = ball && ball.kind ? ball.kind : 'builtin'
      const ballColor = ball && ball.color ? ball.color : '#4d6bfe'
      const hostOutdated = Boolean(appearance && appearance.ball && !('shape' in appearance.ball) && !('size' in appearance.ball))
      const nameHostOutdated = Boolean(appearance && !Object.prototype.hasOwnProperty.call(appearance, 'assistantName'))
      const appearanceHostOutdated = Boolean(
        appearance &&
          (!Object.prototype.hasOwnProperty.call(appearance, 'chatBackgroundFit') ||
            !Object.prototype.hasOwnProperty.call(appearance, 'messageColors')),
      )
      const backgroundType = background && background.type ? background.type : 'none'
      const backgroundColor = background && background.color ? background.color : '#f4f6fb'
      const backgroundCrop =
        appearance && appearance.chatBackgroundCrop && typeof appearance.chatBackgroundCrop === 'object'
          ? appearance.chatBackgroundCrop
          : null

      const previewPx = Math.round(44 + ((Math.max(44, Math.min(84, sizeDraft)) - 44) / 40) * 16)
      const previewAspect = ballShapeAspect(shapeDraft)
      const ballPreviewStyle = {
        width: `${Math.round(previewPx * previewAspect)}px`,
        height: `${previewPx}px`,
      }
      if (ballKind === 'builtin') {
        ballPreviewStyle.background = '#ffffff'
        ballPreviewStyle.boxShadow = 'inset 0 0 0 1px rgba(20,20,28,.10)'
      }

      const previewBall = {
        kind: ballKind,
        color: ballColor,
        url: ball && ball.url ? ball.url : null,
        shape: shapeDraft,
        crop: ball && ball.crop ? ball.crop : null,
      }
      const ballPreview = h(BallVisual, {
        ball: previewBall,
        className: 'dqc-set-ball',
        style: ballPreviewStyle,
        fallback: h(WhaleGlyph, { size: 26, color: ballKind === 'builtin' ? '#15151b' : '#ffffff' }),
      })

      const changeBallShape = (shape) => {
        setShapeDraft(shape)
        setCrop((editor) =>
          editor
            ? { ...editor, box: fitCropBoxToShape(editor.box, editor.imageRect, ballShapeAspect(shape)) }
            : editor,
        )
      }

      const applyCrop = async () => {
        if (!crop) return
        const box = fitCropBoxToShape(crop.box, crop.imageRect, ballShapeAspect(shapeDraft))
        await save({ ball: { kind: crop.kind, shape: shapeDraft, crop: box } })
        setCrop(null)
      }

      const applyBallSettings = () => {
        void save({ ball: { shape: shapeDraft, size: Number(sizeDraft) } })
      }

      const applyBgCrop = () => {
        if (!bgEditor) return
        void save({ chatBackgroundCrop: bgEditor.box })
        setBgEditor(null)
      }

      const resetBgCrop = () => {
        setBgFitDraft('cover')
        setBgPosDraft('center')
        void save({ chatBackgroundCrop: null, chatBackgroundFit: 'cover', chatBackgroundPosition: 'center' })
        setBgEditor(null)
      }

      const commitName = () => {
        const name = (nameDraft || '').trim() || 'DeepSeek'
        setNameDraft(name)
        void save({ assistantName: name })
      }

      const setBackgroundFit = (fit) => {
        setBgFitDraft(fit)
        void save({ chatBackgroundFit: fit, chatBackgroundPosition: bgPosDraft })
      }

      const setBackgroundPosition = (position) => {
        setBgPosDraft(position)
        void save({ chatBackgroundFit: bgFitDraft, chatBackgroundPosition: position })
      }

      const applyMessageColors = () => {
        void save({ messageColors: { user: userColorDraft, ai: aiColorDraft } })
      }

      const historyAction = async (kind, id, action) => {
        setBusy(true)
        setStatus('')
        try {
          const response = await fetch(`/dsh-quick-chat-appearance/history-${action}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind, id }),
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          setStatus(action === 'select' ? L('已应用', 'Applied') : L('已删除', 'Deleted'))
          await load()
        } catch (error) {
          setStatus(L(action === 'select' ? '应用失败：' : '删除失败：', action === 'select' ? 'Apply failed: ' : 'Delete failed: ') + (error instanceof Error ? error.message : String(error)))
        } finally {
          setBusy(false)
        }
      }

      const renderHistory = (kind, items) =>
        items && items.length > 0
          ? h(
              'div',
              { className: 'dqc-media-history' },
              items.map((item) =>
                h(
                  'div',
                  { key: `${kind}-${item.id}`, className: 'dqc-media-history-item' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dqc-media-history-thumb',
                      title: item.kind === 'video' ? L('视频', 'Video') : L('使用这个', 'Use this'),
                      disabled: busy,
                      onClick: () => void historyAction(kind, item.id, 'select'),
                    },
                    item.kind === 'video'
                      ? h('span', { className: 'dqc-media-history-video' }, '▶')
                      : h('img', { src: item.url, alt: '', draggable: false }),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dqc-media-history-delete',
                      title: L('删除', 'Delete'),
                      'aria-label': L('删除', 'Delete'),
                      disabled: busy,
                      onClick: (event) => {
                        event.stopPropagation()
                        void historyAction(kind, item.id, 'delete')
                      },
                    },
                    '×',
                  ),
                ),
              ),
            )
          : null

      const backgroundPreview = h('div', {
        className: 'dqc-set-bg',
        style:
          backgroundType === 'color'
            ? { background: backgroundColor }
            : background && background.url
              ? { backgroundImage: `url("${background.url}")` }
              : { background: 'var(--dsw-alias-bg-base,#f4f6fb)' },
      })

      const ballSwatches = [
        [L('跟随主题', 'Theme'), null],
        [L('蓝', 'Blue'), '#4d6bfe'],
        [L('墨', 'Ink'), '#1f2430'],
        [L('紫', 'Purple'), '#7c3aed'],
        [L('玫', 'Rose'), '#e11d63'],
      ]
      const backgroundSwatches = [
        [L('无', 'None'), 'none', null],
        [L('白', 'White'), '#ffffff'],
        [L('雾', 'Mist'), '#f4f6fb'],
        [L('米', 'Cream'), '#fbf6ec'],
        [L('薄荷', 'Mint'), '#eaf4ef'],
        [L('淡紫', 'Lilac'), '#f3e8ff'],
      ]

      return h(
        'div',
        { className: 'dqc-set' },
        h(
          'div',
          { className: 'dqc-set-head' },
          h('h2', null, L('桌面悬浮球外观', 'Desktop floating ball appearance')),
          h('p', null, L('设置悬浮球图标和聊天背景。不上传图片时也可以选纯色；上传的图片/GIF/视频会复制到插件数据目录。')),
        ),
        h(
          'section',
          { className: 'dqc-set-section' },
          h('div', { className: 'dqc-set-label' }, L('界面语言', 'Interface language')),
          h(
            'div',
            { className: 'dqc-set-row' },
            [
              ['auto', L('跟随 DSH', 'Follow DSH')],
              ['zh', '中文'],
              ['en', 'English'],
            ].map(([value, label]) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  className: 'dqc-set-choice',
                  'data-active': language === value ? 'true' : 'false',
                  disabled: busy,
                  onClick: () => void chooseLanguage(value),
                },
                label,
              ),
            ),
          ),
        ),
        h(
          'section',
          { className: 'dqc-set-section' },
          h('div', { className: 'dqc-set-label' }, L('悬浮球图标', 'Ball icon')),
          h(
            'div',
            { className: 'dqc-set-inline' },
            ballPreview,
            h(
              'div',
              { className: 'dqc-set-swatches' },
              ballSwatches.map(([label, color]) =>
                h(
                  'button',
                  {
                    key: label,
                    type: 'button',
                    className: 'dqc-set-swatch',
                    title: label,
                    'aria-label': label,
                    style: color
                      ? { background: color }
                      : { background: '#ffffff' },
                    'data-active':
                      (color === null && ballKind === 'builtin') ||
                      (color !== null && ballKind === 'color' && ballColor.toLowerCase() === color)
                        ? 'true'
                        : 'false',
                    disabled: busy,
                    onClick: () => save({ ball: color ? { kind: 'color', color } : { kind: 'builtin' } }),
                  },
                  color === null ? h(WhaleGlyph, { size: 22 }) : null,
                ),
              ),
              h(
                'label',
                { className: 'dqc-set-color' },
                L('自定义', 'Custom'),
                h('input', {
                  type: 'color',
                  value: ballColor,
                  disabled: busy,
                  onChange: (event) => save({ ball: { kind: 'color', color: event.target.value } }),
                }),
              ),
            ),
          ),
          h(
            'div',
            { className: 'dqc-set-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn',
                disabled: busy,
                onClick: () => ballInputRef.current && ballInputRef.current.click(),
              },
              L('上传图片 / GIF / 视频', 'Upload image / GIF / video'),
            ),
            ball && ball.url && ballKind !== 'video'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-set-btn dqc-set-btn-quiet',
                    disabled: busy,
                    onClick: () => openCrop(ball),
                  },
                  L('裁剪', 'Crop'),
                )
              : null,
            h('input', {
              ref: ballInputRef,
              type: 'file',
              accept: 'image/*,video/*',
              style: { display: 'none' },
              onChange: (event) => {
                const file = event.target.files && event.target.files[0]
                if (file) void upload('ball', file)
                event.target.value = ''
              },
            }),
          ),
          appearance && appearance.ballHistory && appearance.ballHistory.length > 0
            ? h('div', { className: 'dqc-set-label dqc-set-label-sub' }, L('最近使用', 'Recent'))
            : null,
          appearance && appearance.ballHistory ? renderHistory('ball', appearance.ballHistory) : null,
          h(
            'div',
            { className: 'dqc-set-row' },
            h('span', { className: 'dqc-set-row-label' }, L('大小', 'Size')),
            h('input', {
              className: 'dqc-set-range',
              type: 'range',
              min: 44,
              max: 84,
              step: 2,
              value: sizeDraft,
              disabled: busy,
              onChange: (event) => setSizeDraft(Number(event.target.value)),
            }),
            h('span', { className: 'dqc-set-size-value' }, sizeDraft + 'px'),
          ),
          h(
            'div',
            { className: 'dqc-set-apply-row' },
            h(
              'span',
              { className: 'dqc-set-hint', 'data-warn': hostOutdated ? 'true' : 'false' },
              hostOutdated
                ? L('当前 Host 还是旧外观接口，重启 DSH 后「应用」才会保存形状和大小')
                : L('形状在图标裁剪面板里选择；修改大小后点应用同步到桌面悬浮球'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn dqc-set-apply',
                disabled: busy || hostOutdated,
                onClick: applyBallSettings,
              },
              busy ? L('应用中…', 'Applying…') : L('应用', 'Apply'),
            ),
          ),
        ),
        h(
          'section',
          { className: 'dqc-set-section' },
          h('div', { className: 'dqc-set-label' }, L('聊天背景', 'Chat background')),
          h(
            'div',
            { className: 'dqc-set-inline' },
            backgroundPreview,
            backgroundType === 'none'
              ? null
              : h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-set-btn dqc-set-btn-quiet',
                    disabled: busy,
                    onClick: () => save({ chatBackground: { type: 'none' } }),
                  },
                  L('移除背景', 'Remove background'),
                ),
          ),
          h(
            'div',
            { className: 'dqc-set-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn',
                disabled: busy,
                onClick: () => bgInputRef.current && bgInputRef.current.click(),
              },
              L('上传背景图片', 'Upload background image'),
            ),
            backgroundType === 'image' && background && background.url
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-set-btn dqc-set-btn-quiet',
                    disabled: busy,
                    onClick: () => openBgEditor(background),
                  },
                  L('选取显示区域', 'Choose display area'),
                )
              : null,
            h('input', {
              ref: bgInputRef,
              type: 'file',
              accept: 'image/*',
              style: { display: 'none' },
              onChange: (event) => {
                const file = event.target.files && event.target.files[0]
                if (file) void upload('chat', file)
                event.target.value = ''
              },
            }),
          ),
          appearance && appearance.chatBackgroundHistory && appearance.chatBackgroundHistory.length > 0
            ? h('div', { className: 'dqc-set-label dqc-set-label-sub' }, L('最近使用', 'Recent'))
            : null,
          appearance && appearance.chatBackgroundHistory
            ? renderHistory('chat', appearance.chatBackgroundHistory)
            : null,
          h(
            'div',
            { className: 'dqc-set-name-row' },
            h('span', { className: 'dqc-set-row-label' }, L('助手名称', 'Assistant name')),
            h('input', {
              className: 'dqc-set-input',
              type: 'text',
              value: nameDraft,
              maxLength: 30,
              placeholder: 'DeepSeek',
              disabled: busy,
              onChange: (event) => setNameDraft(event.target.value),
              onBlur: commitName,
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  commitName()
                  event.currentTarget.blur()
                }
              },
            }),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn dqc-set-btn-quiet',
                disabled: busy,
                onClick: commitName,
              },
              L('保存', 'Save'),
            ),
          ),
          h(
            'div',
            { className: 'dqc-set-hint', 'data-warn': nameHostOutdated ? 'true' : 'false' },
            nameHostOutdated
              ? L('当前 Host 还没加载名称字段，重启 DSH 后这里才会同步到聊天窗口', 'The Host does not provide the name field yet. Restart DSH to sync it to the chat window.')
              : L('同时用于 AI 回复标题和输入框提示文字', 'Also used for the AI reply title and composer placeholder'),
          ),
          backgroundType === 'image' && !backgroundCrop
            ? h(
                'div',
                { className: 'dqc-set-row' },
                h('span', { className: 'dqc-set-row-label' }, L('图片显示', 'Image display')),
                [
                  ['cover', L('铺满', 'Fill')],
                  ['contain', L('完整', 'Fit')],
                  ['stretch', L('拉伸', 'Stretch')],
                ].map(([fit, label]) =>
                  h(
                    'button',
                    {
                      key: fit,
                      type: 'button',
                      className: 'dqc-set-choice',
                      'data-active': bgFitDraft === fit ? 'true' : 'false',
                      disabled: busy,
                      onClick: () => setBackgroundFit(fit),
                    },
                    label,
                  ),
                ),
              )
            : null,
          backgroundType === 'image' && !backgroundCrop
            ? h(
                'div',
                { className: 'dqc-set-row' },
                h('span', { className: 'dqc-set-row-label' }, L('图片位置', 'Image position')),
                [
                  ['center', L('居中', 'Center')],
                  ['top', L('顶部', 'Top')],
                  ['bottom', L('底部', 'Bottom')],
                  ['left', L('左侧', 'Left')],
                  ['right', L('右侧', 'Right')],
                ].map(([position, label]) =>
                  h(
                    'button',
                    {
                      key: position,
                      type: 'button',
                      className: 'dqc-set-choice',
                      'data-active': bgPosDraft === position ? 'true' : 'false',
                      disabled: busy,
                      onClick: () => setBackgroundPosition(position),
                    },
                    label,
                  ),
                ),
              )
            : null,
          h(
            'div',
            { className: 'dqc-set-message-colors' },
            h('span', { className: 'dqc-set-row-label' }, L('消息颜色', 'Message colors')),
            h(
              'label',
              { className: 'dqc-set-color dqc-set-message-color' },
              L('用户气泡', 'User bubble'),
              h('input', {
                type: 'color',
                value: userColorDraft || '#ffffff',
                disabled: busy,
                onChange: (event) => setUserColorDraft(event.target.value),
                onBlur: applyMessageColors,
              }),
            ),
            h(
              'label',
              { className: 'dqc-set-color dqc-set-message-color' },
              L('AI 卡片', 'AI card'),
              h('input', {
                type: 'color',
                value: aiColorDraft || '#ffffff',
                disabled: busy,
                onChange: (event) => setAiColorDraft(event.target.value),
                onBlur: applyMessageColors,
              }),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn dqc-set-btn-quiet',
                disabled: busy,
                onClick: () => {
                  setUserColorDraft('')
                  setAiColorDraft('')
                  void save({ messageColors: { user: '', ai: '' } })
                },
              },
              L('跟随主题', 'Follow theme'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn',
                disabled: busy,
                onClick: applyMessageColors,
              },
              L('应用颜色', 'Apply colors'),
            ),
          ),
          appearanceHostOutdated
            ? h(
                'div',
                { className: 'dqc-set-hint', 'data-warn': 'true' },
                L('当前 Host 还是旧外观接口，重启 DSH 后背景区域、位置和消息颜色才会生效'),
              )
            : null,
        ),
        bgEditor
          ? h(
              'div',
              { className: 'dqc-bg-editor-overlay' },
              h(
                'div',
                { className: 'dqc-bg-editor-card' },
                h('div', { className: 'dqc-bg-editor-title' }, L('设置聊天背景显示区域', 'Set chat background area')),
                h(
                  'div',
                  { className: 'dqc-bg-editor-layout' },
                  h(
                    'div',
                    { className: 'dqc-bg-editor-stage', ref: bgStageRef },
                    h('img', {
                      className: 'dqc-bg-editor-image',
                      src: bgEditor.url,
                      alt: '',
                      draggable: false,
                      style: bgEditor.imageRect
                        ? {
                            left: `${bgEditor.imageRect.left}px`,
                            top: `${bgEditor.imageRect.top}px`,
                            width: `${bgEditor.imageRect.width}px`,
                            height: `${bgEditor.imageRect.height}px`,
                          }
                        : { left: 0, top: 0, width: '100%', height: '100%', objectFit: 'contain' },
                      onLoad: (event) => {
                        const stage = bgStageRef.current
                        if (!stage) return
                        const naturalWidth = event.currentTarget.naturalWidth || 1
                        const naturalHeight = event.currentTarget.naturalHeight || 1
                        const stageWidth = stage.clientWidth || 520
                        const stageHeight = stage.clientHeight || 300
                        const scale = Math.min(stageWidth / naturalWidth, stageHeight / naturalHeight)
                        const width = naturalWidth * scale
                        const height = naturalHeight * scale
                        setBgEditor((editor) =>
                          editor
                            ? {
                                ...editor,
                                imageRect: {
                                  left: (stageWidth - width) / 2,
                                  top: (stageHeight - height) / 2,
                                  width,
                                  height,
                                },
                              }
                            : editor,
                        )
                      },
                    }),
                    bgEditor.imageRect
                      ? h(
                          'div',
                          {
                            className: 'dqc-bg-editor-imagebox',
                            style: {
                              left: `${bgEditor.imageRect.left}px`,
                              top: `${bgEditor.imageRect.top}px`,
                              width: `${bgEditor.imageRect.width}px`,
                              height: `${bgEditor.imageRect.height}px`,
                            },
                          },
                          h(
                            'div',
                            {
                              className: 'dqc-bg-editor-box',
                              style: {
                                left: `${bgEditor.box.x * 100}%`,
                                top: `${bgEditor.box.y * 100}%`,
                                width: `${bgEditor.box.w * 100}%`,
                                height: `${bgEditor.box.h * 100}%`,
                              },
                              onPointerDown: (event) => startBgDrag(event, 'move'),
                            },
                            ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((handle) =>
                              h('span', {
                                key: handle,
                                className: `dqc-bg-editor-handle dqc-bg-editor-handle-${handle}`,
                                onPointerDown: (event) => startBgDrag(event, handle),
                              }),
                            ),
                          ),
                        )
                      : null,
                  ),
                  h(
                    'div',
                    { className: 'dqc-bg-editor-preview' },
                    h(
                      'div',
                      { className: 'dqc-bg-editor-preview-frame' },
                      h('img', {
                        src: bgEditor.url,
                        alt: '',
                        draggable: false,
                        style: {
                          width: `${100 / Math.max(0.01, bgEditor.box.w)}%`,
                          height: `${100 / Math.max(0.01, bgEditor.box.h)}%`,
                          left: `${-(bgEditor.box.x / Math.max(0.01, bgEditor.box.w)) * 100}%`,
                          top: `${-(bgEditor.box.y / Math.max(0.01, bgEditor.box.h)) * 100}%`,
                        },
                      }),
                    ),
                    h('span', null, L('聊天窗口预览', 'Chat window preview')),
                  ),
                ),
                h(
                  'div',
                  { className: 'dqc-bg-editor-actions' },
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-btn-quiet', disabled: busy, onClick: resetBgCrop },
                    L('恢复铺满', 'Reset to fill'),
                  ),
                  h('span', { className: 'dqc-bg-editor-spacer' }),
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-btn-quiet', onClick: () => setBgEditor(null) },
                    L('取消', 'Cancel'),
                  ),
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-apply', disabled: busy, onClick: applyBgCrop },
                    L('保存区域', 'Save area'),
                  ),
                ),
              ),
            )
          : null,
        crop
          ? h(
              'div',
              { className: 'dqc-bg-editor-overlay' },
              h(
                'div',
                { className: 'dqc-bg-editor-card' },
                h('div', { className: 'dqc-bg-editor-title' }, L('裁剪悬浮球图标', 'Crop ball icon')),
                h(
                  'div',
                  { className: 'dqc-crop-shapes' },
                  h('span', { className: 'dqc-set-row-label' }, L('形状', 'Shape')),
                  BALL_SHAPE_OPTIONS.map((option) =>
                    h(
                      'button',
                      {
                        key: option.id,
                        type: 'button',
                        className: 'dqc-set-choice',
                        'data-active': shapeDraft === option.id ? 'true' : 'false',
                        disabled: busy,
                        onClick: () => changeBallShape(option.id),
                      },
                      L(option.label, { circle: 'Circle', rounded: 'Rounded square', square: 'Square', wide: 'Wide', tall: 'Tall' }[option.id] || option.label),
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'dqc-bg-editor-layout' },
                  h(
                    'div',
                    { className: 'dqc-bg-editor-stage', ref: cropStageRef, onWheel: zoomCropByWheel },
                    h('img', {
                      className: 'dqc-bg-editor-image',
                      src: crop.url,
                      alt: '',
                      draggable: false,
                      style: crop.imageRect
                        ? {
                            left: `${crop.imageRect.left}px`,
                            top: `${crop.imageRect.top}px`,
                            width: `${crop.imageRect.width}px`,
                            height: `${crop.imageRect.height}px`,
                          }
                        : { left: 0, top: 0, width: '100%', height: '100%', objectFit: 'contain' },
                      onLoad: (event) => {
                        const stage = cropStageRef.current
                        if (!stage) return
                        const naturalWidth = event.currentTarget.naturalWidth || 1
                        const naturalHeight = event.currentTarget.naturalHeight || 1
                        const stageWidth = stage.clientWidth || 520
                        const stageHeight = stage.clientHeight || 300
                        const scale = Math.min(stageWidth / naturalWidth, stageHeight / naturalHeight)
                        const width = naturalWidth * scale
                        const height = naturalHeight * scale
                        setCrop((editor) =>
                          editor
                            ? {
                                ...editor,
                                imageRect: {
                                  left: (stageWidth - width) / 2,
                                  top: (stageHeight - height) / 2,
                                  width,
                                  height,
                                },
                                box: fitCropBoxToShape(
                                  editor.box,
                                  { width, height },
                                  ballShapeAspect(shapeDraft),
                                ),
                              }
                            : editor,
                        )
                      },
                    }),
                    crop.imageRect
                      ? h(
                          'div',
                          {
                            className: 'dqc-bg-editor-imagebox',
                            style: {
                              left: `${crop.imageRect.left}px`,
                              top: `${crop.imageRect.top}px`,
                              width: `${crop.imageRect.width}px`,
                              height: `${crop.imageRect.height}px`,
                            },
                          },
                          h(
                            'div',
                            {
                              className: 'dqc-bg-editor-box',
                              style: {
                                left: `${crop.box.x * 100}%`,
                                top: `${crop.box.y * 100}%`,
                                width: `${crop.box.w * 100}%`,
                                height: `${crop.box.h * 100}%`,
                              },
                              onPointerDown: (event) => startCropDrag(event, 'move'),
                            },
                            ['nw', 'ne', 'se', 'sw'].map((handle) =>
                              h('span', {
                                key: handle,
                                className: `dqc-bg-editor-handle dqc-bg-editor-handle-${handle}`,
                                onPointerDown: (event) => startCropDrag(event, handle),
                              }),
                            ),
                          ),
                        )
                      : null,
                  ),
                  h(
                    'div',
                    { className: 'dqc-bg-editor-preview' },
                    h(
                      'div',
                      {
                        className: 'dqc-crop-preview-frame',
                        style: {
                          width: `${ballShapeAspect(shapeDraft) >= 1 ? 150 : Math.round(150 * ballShapeAspect(shapeDraft))}px`,
                          height: `${ballShapeAspect(shapeDraft) >= 1 ? Math.round(150 / ballShapeAspect(shapeDraft)) : 150}px`,
                        },
                      },
                      h(BallVisual, {
                        ball: {
                          kind: crop.kind,
                          url: crop.url,
                          shape: shapeDraft,
                          crop: crop.box,
                        },
                        style: { width: '100%', height: '100%' },
                      }),
                    ),
                    h('span', null, L('悬浮球预览', 'Ball preview')),
                  ),
                ),
                h(
                  'div',
                  { className: 'dqc-bg-editor-actions' },
                  h(
                    'span',
                    { className: 'dqc-bg-editor-hint' },
                    L('拖动选框移动，滚轮缩放图片，拖动四角按所选形状等比例缩放', 'Drag to move, use the wheel to zoom, and drag a corner to resize proportionally.'),
                  ),
                  h('span', { className: 'dqc-bg-editor-spacer' }),
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-btn-quiet', onClick: () => setCrop(null) },
                    L('取消', 'Cancel'),
                  ),
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-btn-quiet', disabled: busy, onClick: () => void save({ ball: { kind: crop.kind, crop: null } }).then(() => setCrop(null)) },
                    L('使用完整图片', 'Use the whole image'),
                  ),
                  h(
                    'button',
                    { type: 'button', className: 'dqc-set-btn dqc-set-apply', disabled: busy, onClick: () => void applyCrop() },
                    L('保存裁剪', 'Save crop'),
                  ),
                ),
              ),
            )
          : null,
        h('div', { className: 'dqc-set-status' }, status),
      )
    }

    // ---------------------------------------------------------------------
    // Focus view: hosts the yoyo pomodoro widget inside the ball panel.
    // The widget itself comes from the yoyo plugin (served by our host side),
    // and the timer still lives in the yoyo host, so both windows agree.
    // ---------------------------------------------------------------------

    const YOYO_SCRIPT_URL = '/dsh-quick-chat-appearance/yoyo-widget.js'
    const YOYO_STATE_URL = '/dsh-yoyo/state'
    const YOYO_INTENT_URL = '/dsh-yoyo/intent'
    let yoyoScriptPromise = null

    function loadYoyoScript() {
      if (typeof globalThis.createYoyoWidget === 'function') return Promise.resolve(true)
      if (yoyoScriptPromise) return yoyoScriptPromise
      yoyoScriptPromise = new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = YOYO_SCRIPT_URL
        script.async = true
        script.onload = () => resolve(typeof globalThis.createYoyoWidget === 'function')
        script.onerror = () => {
          yoyoScriptPromise = null
          resolve(false)
        }
        document.head.appendChild(script)
      })
      return yoyoScriptPromise
    }

    const YOYO_ZH = {
      'timer.remaining': '剩余 {time}',
      'timer.reset': '重置',
      'phase.idle': '准备专注',
      'phase.running': '专注中',
      'phase.paused': '已暂停',
      'phase.done': '完成',
      'widget.title': 'Ladybug 专注',
      'widget.expand': '展开专注小组件',
      'widget.collapse': '收起专注小组件',
      'widget.drag': '拖动悠悠球移动小组件，拖边缘调整大小',
      'widget.start': '开始专注',
      'widget.pause': '暂停',
      'widget.resume': '继续',
      'widget.again': '再来一轮',
      'widget.reset': '重置',
      'widget.hint': '拖动悠悠球移动，拖边缘缩放；收起后计时继续',
      'widget.credit': '粉丝作品 · 非官方出品 · 与 ZAG / Toei Animation 无关',
      'widget.info': '关于这个小组件',
      'widget.infoTitle': '关于小组件',
      'widget.sound': '完成铃声',
      'widget.soundOn': '铃声：开',
      'widget.soundOff': '铃声：关',
      'widget.soundToggle': '切换完成铃声',
      'widget.mute': '静音完成铃声',
      'widget.unmute': '解除静音',
      'widget.version': '版本 {version}',
    }

    function yoyoStorage(prefix) {
      const wrap = (fn) => {
        try {
          return fn()
        } catch {
          return null
        }
      }
      return {
        getItem: (key) => wrap(() => window.localStorage.getItem(prefix + key)),
        setItem: (key, value) => wrap(() => window.localStorage.setItem(prefix + key, value)),
        removeItem: (key) => wrap(() => window.localStorage.removeItem(prefix + key)),
      }
    }

    function SettingsView({ controller, state, t }) {
      return h(
        'div',
        { className: 'dqc-focus dqc-settings' },
        h(
          'div',
          { className: 'dqc-focus-head' },
          h('div', { className: 'dqc-focus-title' }, t('appearanceSettings')),
          h(
            'button',
            { type: 'button', className: 'dqc-focus-back', onClick: () => controller.closeSettings() },
            t('back'),
          ),
        ),
        h(
          'div',
          { className: 'dqc-settings-scroll' },
          h(SkinBox, { controller, state, t }),
          h(AppearanceSettings, null),
          h(
            'div',
            { className: 'dqc-set-actions dqc-set-reset' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-set-btn dqc-set-btn-quiet',
                onClick: () => {
                  controller.setSkin('frost')
                  controller.setColorMode('system')
                  controller.store.set({ skinCustom: {} })
                  void (async () => {
                    const post = async (body) => {
                      try {
                        await fetch('/dsh-quick-chat-appearance/appearance', {
                          method: 'POST',
                          headers: { 'content-type': 'application/json' },
                          body: JSON.stringify(body),
                        })
                      } catch {
                        /* host not reloaded yet */
                      }
                    }
                    await post({ ball: { kind: 'builtin' } })
                    await post({ ball: { size: 48, shape: 'circle' } })
                    await post({ chatBackground: { type: 'none' } })
                    await post({ chatBackgroundCrop: null, chatBackgroundFit: 'cover', chatBackgroundPosition: 'center' })
                    await post({ messageColors: { user: '', ai: '' } })
                    await post({ assistantName: 'DeepSeek Harness' })
                    if (typeof window !== 'undefined') window.dispatchEvent(new Event('dqc:appearance-refresh'))
                  })()
                },
              },
              t('resetLook'),
            ),
          ),
        ),
      )
    }

    function FocusView({ controller, state, t }) {
      const hostRef = useRef(null)
      const widgetRef = useRef(null)
      const [status, setStatus] = useState('loading')
      const [collapsed, setCollapsed] = useState(false)
      useEffect(() => {
        let disposed = false
        let widget = null
        let pollId = 0
        const applyState = (next) => {
          if (!next || !widget) return
          try {
            widget.adopt(next)
          } catch {
            /* a bad frame must not kill the view */
          }
        }
        const pull = async () => {
          try {
            const response = await fetch(YOYO_STATE_URL, { cache: 'no-store' })
            if (!response.ok) throw new Error('http-' + response.status)
            const data = await response.json()
            if (disposed) return
            setStatus('ready')
            applyState(data && data.state ? data.state : data)
            try {
              const current = widgetRef.current
              const snap = current && typeof current.getState === 'function' ? current.getState() : null
              if (!disposed) setCollapsed(Boolean(snap && snap.visible === false))
            } catch {
              /* a bad snapshot must not kill the view */
            }
          } catch {
            if (!disposed) setStatus((current) => (current === 'ready' ? 'ready' : 'unavailable'))
          }
        }
        const sendIntent = async (type) => {
          try {
            const response = await fetch(YOYO_INTENT_URL, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ type }),
            })
            const data = await response.json()
            if (data && data.state) applyState(data.state)
          } catch {
            /* polling reports the failure */
          }
        }
        const boot = async () => {
          const loaded = await loadYoyoScript()
          if (disposed) return
          if (!loaded || !hostRef.current) {
            setStatus('missing')
            return
          }
          const factory = globalThis.createYoyoWidget
          if (typeof factory !== 'function') {
            setStatus('missing')
            return
          }
          // The widget keeps its own size/open prefs; inside the panel we always want
          // "fit the panel", not "remember the desktop size".
          try {
            const prefKey = 'whale-ball:yoyo:ladybug-yoyo-pomodoro:widget'
            const roomW = (hostRef.current.clientWidth || 320) - 30
            const roomH = (hostRef.current.clientHeight || 380) - 110
            const target = Math.max(190, Math.min(230, roomW, roomH))
            let pref = { open: true, size: target }
            const rawPref = window.localStorage.getItem(prefKey)
            if (rawPref) {
              try {
                pref = { ...JSON.parse(rawPref), open: true, size: target }
              } catch {
                /* fall back to the default above */
              }
            }
            window.localStorage.setItem(prefKey, JSON.stringify(pref))
          } catch {
            /* seeding is best-effort */
          }
          try {
            widget = factory({
              container: hostRef.current,
              theme: 'ladybug',
              clock: 'external',
              onIntent: sendIntent,
              storage: yoyoStorage('whale-ball:yoyo:'),
              ...(state.lang === 'en' ? {} : { locale: YOYO_ZH }),
            })
          } catch {
            setStatus('missing')
            return
          }
          // The widget restores its own "lid" state (closed by default), so open it
          // explicitly — inside the panel we always want the full dial visible.
          widgetRef.current = widget
          try {
            if (typeof widget.show === 'function') widget.show()
          } catch {
            /* opening is cosmetic */
          }
          await pull()
          pollId = setInterval(pull, 1000)
        }
        void boot()
        return () => {
          disposed = true
          if (pollId) clearInterval(pollId)
          try {
            if (widget && typeof widget.unmount === 'function') widget.unmount()
          } catch {
            /* ignore teardown races */
          }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])
      return h(
        'div',
        { className: 'dqc-focus', 'data-dqc-focus': '' },
        h(
          'div',
          { className: 'dqc-focus-head' },
          h('span', { className: 'dqc-focus-title' }, t('focusTitle')),
          h(
            'button',
            { type: 'button', className: 'dqc-focus-back', onClick: () => controller.closeFocus() },
            t('focusBack'),
          ),
        ),
        collapsed
          ? h(
              'div',
              { className: 'dqc-focus-collapsed' },
              h('span', { className: 'dqc-focus-collapsed-text' }, t('focusCollapsed')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dqc-focus-expand',
                  onClick: () => {
                    try {
                      widgetRef.current && widgetRef.current.show()
                    } catch {
                      /* ignore */
                    }
                    setCollapsed(false)
                  },
                },
                t('focusExpand'),
              ),
            )
          : null,
        h('div', { className: 'dqc-focus-host', ref: hostRef }),
        status === 'missing'
          ? h('div', { className: 'dqc-focus-note' }, t('focusMissing'))
          : status === 'unavailable'
            ? h('div', { className: 'dqc-focus-note' }, t('focusUnavailable'))
            : null,
      )
    }

    function Panel({ controller, pip, standalone }) {
      const state = useStore(controller.store)
      const t = useT(state.lang)
      const appearance = useChatAppearance()
      const assistantName = (appearance && appearance.assistantName) || t('assistant')
      const backgroundFit = (appearance && appearance.chatBackgroundFit) || 'cover'
      const backgroundPosition = (appearance && appearance.chatBackgroundPosition) || 'center'
      const backgroundCrop =
        appearance && appearance.chatBackgroundCrop && typeof appearance.chatBackgroundCrop === 'object'
          ? appearance.chatBackgroundCrop
          : null
      const messageColors = (appearance && appearance.messageColors) || {}
      const userColor = messageColors.user || ''
      const aiColor = messageColors.ai || ''
      const userForeground = userColor ? (isDarkColor(userColor) ? '#ffffff' : '#14161a') : ''
      const aiForeground = aiColor ? (isDarkColor(aiColor) ? '#ffffff' : '#14161a') : ''
      const colorVars = {
        ...(userColor ? { '--dqc-user': userColor, '--dqc-user-fg': userForeground } : {}),
        ...(aiColor ? { '--dqc-ai-card': aiColor, '--dqc-ai-fg': aiForeground } : {}),
      }
      const skinId = state.skin || 'frost'
      // The panel sits inside the DSH page, so follow that page's theme; fall back to the
      // OS setting when the page exposes no theme attribute.
      const readPageDark = () => {
        const body = typeof document !== 'undefined' ? document.body : null
        if (body && body.dataset && 'dsDarkTheme' in body.dataset) return body.dataset.dsDarkTheme === 'true'
        return typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
          : false
      }
      const [pageDark, setPageDark] = useState(readPageDark)
      useEffect(() => {
        const body = typeof document !== 'undefined' ? document.body : null
        const observer =
          body && typeof MutationObserver === 'function'
            ? new MutationObserver(() => setPageDark(readPageDark()))
            : null
        if (observer && body) observer.observe(body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
        const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
        const onChange = () => setPageDark(readPageDark())
        if (query && query.addEventListener) query.addEventListener('change', onChange)
        else if (query && query.addListener) query.addListener(onChange)
        return () => {
          if (observer) observer.disconnect()
          if (query && query.removeEventListener) query.removeEventListener('change', onChange)
          else if (query && query.removeListener) query.removeListener(onChange)
        }
      }, [])
      const backgroundSize = backgroundFit === 'contain' ? 'contain' : backgroundFit === 'stretch' ? '100% 100%' : 'cover'
      const backgroundPositionCss =
        backgroundPosition === 'top'
          ? 'center top'
          : backgroundPosition === 'bottom'
            ? 'center bottom'
            : backgroundPosition === 'left'
              ? 'left center'
              : backgroundPosition === 'right'
                ? 'right center'
                : 'center center'
      const chatBackground = appearance && appearance.chatBackground ? appearance.chatBackground : null
      const chatBackgroundType = chatBackground
        ? chatBackground.type || (chatBackground.url ? 'image' : chatBackground.color ? 'color' : 'none')
        : 'none'
      const chatDark = chatBackgroundType === 'color' && isDarkColor(chatBackground && chatBackground.color)
      // Which palette: the page theme, plus skins that are dark even in a light session
      // (midnight, or a custom base colour that is itself dark).
      const skinForcedDark =
        skinId === 'custom'
          ? isDarkColor((state.skinCustom && state.skinCustom.bg) || DEFAULT_SKIN.bg)
          : Boolean(skinById(skinId).darkSkin)
      const colorMode = state.colorMode === 'light' || state.colorMode === 'dark' ? state.colorMode : 'system'
      const pageDarkForced = colorMode === 'dark' ? true : colorMode === 'light' ? false : pageDark
      const paletteDark = pageDarkForced || skinForcedDark
      // Text colours key off data-chat-dark, so a dark skin has to flip it as well.
      const panelDark = chatDark || paletteDark
      const skinStyle = skinVars(skinId, state.skinCustom, paletteDark)
      const [windowPinned, setWindowPinned] = useState(false)
      const [dropActive, setDropActive] = useState(false)
      const full = Boolean(pip || standalone)
      const panelRef = useRef(null)
      const bodyRef = useRef(null)

      useEffect(() => {
        let depth = 0
        const hasFiles = (event) => {
          const types = event.dataTransfer && event.dataTransfer.types
          return types ? Array.from(types).includes('Files') : false
        }
        const onDragEnter = (event) => {
          if (!hasFiles(event)) return
          event.preventDefault()
          depth += 1
          setDropActive(true)
        }
        const onDragOver = (event) => {
          if (!hasFiles(event)) return
          event.preventDefault()
          if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
        }
        const onDragLeave = (event) => {
          if (depth === 0) return
          depth = Math.max(0, depth - 1)
          if (depth === 0) setDropActive(false)
        }
        const onDrop = (event) => {
          if (!hasFiles(event)) return
          event.preventDefault()
          depth = 0
          setDropActive(false)
          if (event.dataTransfer) controller.addFiles(event.dataTransfer.files)
        }
        document.addEventListener('dragenter', onDragEnter)
        document.addEventListener('dragover', onDragOver)
        document.addEventListener('dragleave', onDragLeave)
        document.addEventListener('drop', onDrop)
        return () => {
          document.removeEventListener('dragenter', onDragEnter)
          document.removeEventListener('dragover', onDragOver)
          document.removeEventListener('dragleave', onDragLeave)
          document.removeEventListener('drop', onDrop)
        }
      }, [controller])
      const inputRef = useRef(null)
      const menuRef = useRef(null)
      const headerDragRef = useRef(null)
      const resizeRef = useRef(null)
      const [atBottom, setAtBottom] = useState(true)
      const [isResizing, setIsResizing] = useState(false)
      const webViewHost = Boolean(standalone && isWebViewHost())
      const hostDragRef = useRef(null)
      const windowResizeRef = useRef(null)
      const [isWindowResizing, setIsWindowResizing] = useState(false)

      useEffect(() => {
        if (!webViewHost) return
        const color =
          chatBackgroundType === 'color'
            ? chatBackground && chatBackground.color
              ? chatBackground.color
              : '#f4f6fb'
            : chatBackgroundType === 'image'
              ? '#111318'
              : '#f4f6fb'
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'dqc-surface', color }))
        } catch {
          /* noop */
        }
      }, [webViewHost, chatBackgroundType, chatBackground && chatBackground.color])

      useEffect(() => {
        if (!state.open || state.loading) return
        const timer = setTimeout(() => {
          try {
            inputRef.current?.focus({ preventScroll: true })
          } catch {
            /* noop */
          }
        }, 60)
        return () => clearTimeout(timer)
      }, [state.focusNonce, state.open, state.loading])

      useEffect(() => {
        if (!state.open) return
        const body = bodyRef.current
        if (!body) return
        if (!atBottom) return
        const frame = requestAnimationFrame(() => {
          body.scrollTop = body.scrollHeight
        })
        return () => cancelAnimationFrame(frame)
      }, [state.open, state.sessionId, state.messages.length, state.streamingText, atBottom])

      useEffect(() => {
        if (!state.historyOpen && !state.menuOpen) return
        const doc = panelRef.current?.ownerDocument || document
        const onPointerDown = (event) => {
          const target = event.target
          if (menuRef.current && target instanceof Element && menuRef.current.contains(target)) return
          if (target instanceof Element && target.closest('[data-dqc-menu-trigger]')) return
          controller.closeMenus()
        }
        doc.addEventListener('pointerdown', onPointerDown, true)
        return () => doc.removeEventListener('pointerdown', onPointerDown, true)
      }, [state.historyOpen, state.menuOpen, controller])

      useEffect(() => {
        setAtBottom(true)
      }, [state.sessionId])

      const onScroll = () => {
        const body = bodyRef.current
        if (!body) return
        const near = body.scrollHeight - body.scrollTop - body.clientHeight < 40
        setAtBottom(near)
        if (body.scrollTop > 48) return
        if (!state.hasOlder || state.loadingOlder) return
        const before = body.scrollHeight
        const at = body.scrollTop
        void controller.loadOlder().then((loaded) => {
          if (!loaded) return
          requestAnimationFrame(() => {
            const el = bodyRef.current
            if (!el) return
            el.scrollTop = el.scrollHeight - before + at
          })
        })
      }

      const scrollToBottom = () => {
        const body = bodyRef.current
        if (!body) return
        body.scrollTop = body.scrollHeight
        setAtBottom(true)
      }

      const onHeaderPointerDown = (event) => {
        if (pip || event.button !== 0) return
        const target = event.target
        if (target instanceof Element && target.closest('button, a, input, textarea, .dqc-menu')) return
        event.preventDefault()
        const geometry = state.geometry
        headerDragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          x: geometry.x,
          y: geometry.y,
          moved: false,
        }
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const onHeaderPointerMove = (event) => {
        const drag = headerDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return
        drag.moved = true
        controller.setGeometry({ x: drag.x + dx, y: drag.y + dy })
      }

      const onHeaderPointerUp = (event) => {
        const drag = headerDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        headerDragRef.current = null
        try {
          event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
        if (drag.moved) controller.persist()
      }

      const postHostMessage = (message) => {
        try {
          window.chrome.webview.postMessage(JSON.stringify(message))
        } catch {
          /* noop */
        }
      }

      const onHostPointerDown = (event) => {
        if (!webViewHost || event.button !== 0) return
        const target = event.target
        if (target instanceof Element && target.closest('button, a, input, textarea, .dqc-menu')) return
        event.preventDefault()
        hostDragRef.current = { pointerId: event.pointerId }
        postHostMessage({ type: 'dqc-drag-start' })
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const onHostPointerMove = (event) => {
        const drag = hostDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        postHostMessage({ type: 'dqc-drag-move' })
      }

      const onHostPointerUp = (event) => {
        const drag = hostDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        hostDragRef.current = null
        postHostMessage({ type: 'dqc-drag-end' })
        try {
          event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const onResizePointerDown = (event) => {
        if (pip || event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        const geometry = state.geometry
        resizeRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          w: geometry.w,
          h: geometry.h,
          moved: false,
        }
        setIsResizing(true)
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const onResizePointerMove = (event) => {
        const resize = resizeRef.current
        if (!resize || resize.pointerId !== event.pointerId) return
        const dx = event.clientX - resize.startX
        const dy = event.clientY - resize.startY
        if (!resize.moved && Math.abs(dx) + Math.abs(dy) < 2) return
        resize.moved = true
        controller.setGeometry({ w: resize.w + dx, h: resize.h + dy })
      }

      const onResizePointerUp = (event) => {
        const resize = resizeRef.current
        if (!resize || resize.pointerId !== event.pointerId) return
        resizeRef.current = null
        setIsResizing(false)
        try {
          event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
        if (resize.moved) controller.persist()
      }

      const startWindowResize = (edge, event) => {
        if (!webViewHost || event.button !== 0) return
        event.preventDefault()
        event.stopPropagation()
        windowResizeRef.current = {
          pointerId: event.pointerId,
          edge,
          startX: event.screenX,
          startY: event.screenY,
        }
        setIsWindowResizing(true)
        controller.beginChatWindowResize(edge)
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const moveWindowResize = (event) => {
        const resize = windowResizeRef.current
        if (!resize || resize.pointerId !== event.pointerId) return
        controller.moveChatWindowResize(resize.edge, event.screenX - resize.startX, event.screenY - resize.startY)
      }

      const endWindowResize = (event) => {
        const resize = windowResizeRef.current
        if (!resize || resize.pointerId !== event.pointerId) return
        windowResizeRef.current = null
        setIsWindowResizing(false)
        controller.finishChatWindowResize()
        try {
          event.currentTarget.releasePointerCapture(event.pointerId)
        } catch {
          /* noop */
        }
      }

      const hasMessages = state.messages.length > 0
      const showEmpty = !hasMessages && !state.streamingText && !state.running && !state.error
      const showErrorState = Boolean(state.error) && !hasMessages && !state.loading && !state.streamingText
      const showLoading = state.loading && !hasMessages && !state.streamingText
      const panelStyle = full
        ? { ...colorVars, ...skinStyle }
        : {
            left: `${state.geometry.x}px`,
            top: `${state.geometry.y}px`,
            width: `${state.geometry.w}px`,
            height: `${state.geometry.h}px`,
            ...colorVars,
            ...skinStyle,
          }

      return h(
        'section',
        {
          ref: panelRef,
          className: 'dqc-panel',
          style: panelStyle,
          'data-pip': pip ? 'true' : 'false',
          'data-standalone': standalone ? 'true' : 'false',
          'data-webview': webViewHost ? 'true' : 'false',
          'data-chat-bg': chatBackgroundType === 'image' ? 'true' : 'false',
          'data-chat-kind': chatBackgroundType,
          'data-chat-dark': panelDark ? 'true' : 'false',
          'data-dqc-skin': skinId,
          'data-user-color': userColor ? 'true' : 'false',
          'data-ai-color': aiColor ? 'true' : 'false',
          'data-dqc-panel': '',
          role: 'dialog',
          'aria-label': t('appName'),
          'aria-modal': 'false',
        },
        chatBackgroundType === 'color'
          ? h('div', {
              className: 'dqc-chat-bg',
              'data-kind': 'color',
              style: { '--dqc-chat-color': chatBackground.color || '#f4f6fb' },
            })
          : chatBackgroundType === 'image' && chatBackground && chatBackground.url
            ? h(
                'div',
                {
                  className: 'dqc-chat-bg',
                  'data-kind': 'image',
                  'data-crop': backgroundCrop ? 'true' : 'false',
                  style: backgroundCrop
                    ? undefined
                    : {
                        backgroundImage: `url("${chatBackground.url}")`,
                        backgroundSize,
                        backgroundPosition: backgroundPositionCss,
                        backgroundRepeat: 'no-repeat',
                      },
                },
                backgroundCrop
                  ? h('img', {
                      className: 'dqc-chat-bg-crop',
                      src: chatBackground.url,
                      alt: '',
                      draggable: false,
                      style: {
                        width: `${100 / Math.max(0.01, backgroundCrop.w)}%`,
                        height: `${100 / Math.max(0.01, backgroundCrop.h)}%`,
                        left: `${-(backgroundCrop.x / Math.max(0.01, backgroundCrop.w)) * 100}%`,
                        top: `${-(backgroundCrop.y / Math.max(0.01, backgroundCrop.h)) * 100}%`,
                      },
                    })
                  : null,
              )
            : null,
        dropActive
          ? h(
              'div',
              { className: 'dqc-drop-overlay', 'aria-hidden': 'true' },
              h('div', { className: 'dqc-drop-icon' }, h(Icon, { name: 'arrow-down', size: 42, strokeWidth: 1.6 })),
              h('div', { className: 'dqc-drop-title' }, trText(state.lang, '在此处拖放文件', 'Drop files here')),
              h(
                'div',
                { className: 'dqc-drop-hint' },
                trText(state.lang, '最多 50 个：图片、Markdown、PDF、Office 文档等', 'Up to 50: images, Markdown, PDF, Office documents and more'),
              ),
            )
          : null,
        state.focusOpen ? h(FocusView, { controller, state, t }) : null,
        state.settingsOpen ? h(SettingsView, { controller, state, t }) : null,
        h(
          'header',
          {
            className: 'dqc-head',
            onPointerDown: full ? (webViewHost ? onHostPointerDown : undefined) : onHeaderPointerDown,
            onPointerMove: full ? (webViewHost ? onHostPointerMove : undefined) : onHeaderPointerMove,
            onPointerUp: full ? (webViewHost ? onHostPointerUp : undefined) : onHeaderPointerUp,
            onPointerCancel: full ? (webViewHost ? onHostPointerUp : undefined) : onHeaderPointerUp,
            onLostPointerCapture: full ? (webViewHost ? onHostPointerUp : undefined) : onHeaderPointerUp,
            'data-dqc-drag-handle': full ? (webViewHost ? '' : undefined) : '',
          },
          h(
            'div',
            { className: 'dqc-head-left' },
            standalone
              ? null
              : h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-icon-btn dqc-collapse',
                    onClick: () => controller.close(),
                    title: t('minimize'),
                    'aria-label': t('minimize'),
                    'data-dqc-collapse': '',
                  },
                  h(Icon, { name: 'minus', size: 16 }),
                ),
            webViewHost
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-icon-btn',
                    onClick: () => controller.minimizeWindow(),
                    title: t('minimizeWindow'),
                    'aria-label': t('minimizeWindow'),
                    'data-dqc-window-minimize': '',
                  },
                  h(Icon, { name: 'minus', size: 16 }),
                )
              : null,
            webViewHost
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-icon-btn',
                    onClick: () => {
                      const next = !windowPinned
                      setWindowPinned(next)
                      controller.setWindowPinned(next)
                    },
                    title: windowPinned ? t('unpinWindow') : t('pinWindow'),
                    'aria-label': windowPinned ? t('unpinWindow') : t('pinWindow'),
                    'aria-pressed': windowPinned ? 'true' : 'false',
                    'data-active': windowPinned ? 'true' : 'false',
                    'data-dqc-window-pin': '',
                  },
                  h(Icon, { name: windowPinned ? 'pin-filled' : 'pin', size: 15 }),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-icon-btn',
                onClick: () => controller.toggleWorkspaceMenu(),
                title: '新建对话：选择工作区',
                'aria-label': '新建对话：选择工作区',
                'data-active': state.workspaceMenuOpen ? 'true' : 'false',
                disabled: state.busy || state.loading,
              },
              h(Icon, { name: 'compose', size: 15 }),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-icon-btn',
                onClick: () => controller.openFocus(),
                title: t('focusTitle'),
                'aria-label': t('focusTitle'),
                'data-active': state.focusOpen ? 'true' : 'false',
                'data-dqc-focus-btn': '',
              },
              h(Icon, { name: 'clock', size: 15 }),
            ),
            standalone
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-icon-btn',
                    onClick: () => {
                      // state.sessionId 可能滞后（面板刚被 handoff、或重开过），点击时现取一次。
                      const fromState = state.sessionId || ''
                      let fromStore = ''
                      try {
                        fromStore = (controller.store.get().sessionId || '') + ''
                      } catch {
                        /* ignore */
                      }
                      let fromHook = ''
                      try {
                        if (typeof window.__dshCurrentSession === 'function') fromHook = window.__dshCurrentSession() || ''
                      } catch {
                        /* ignore */
                      }
                      const sessionId = fromStore || fromState || fromHook
                      try {
                        fetch('/dsh-quick-chat-appearance/session-probe', {
                          method: 'POST',
                          headers: { 'content-type': 'application/json' },
                          body: JSON.stringify({ role: 'expand-click', target: sessionId, fromState, fromStore, fromHook }),
                        }).catch(() => {})
                      } catch {
                        /* ignore */
                      }
                      const query = sessionId ? `&session=${encodeURIComponent(sessionId)}` : ''
                      fetch(`/dsh-quick-chat-appearance/window?action=to-main${query}`, { method: 'POST' }).catch(() => {})
                    },
                    title: t('expandToMain'),
                    'aria-label': t('expandToMain'),
                    'data-dqc-expand-btn': '',
                  },
                  h(Icon, { name: 'expand', size: 15 }),
                )
              : null,
          ),
          h(
            'div',
            { className: 'dqc-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dqc-icon-btn',
                onClick: () => controller.toggleMenu('more'),
                title: t('more'),
                'aria-label': t('more'),
                'data-active': state.menuOpen ? 'true' : 'false',
                'data-dqc-menu-trigger': '',
                'data-dqc-more': '',
              },
              h(Icon, { name: 'more', size: 16 }),
            ),
            webViewHost
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dqc-icon-btn dqc-close-window',
                    onClick: () => controller.closeWindow(),
                    title: t('closeWindow'),
                    'aria-label': t('closeWindow'),
                    'data-dqc-close-window': '',
                  },
                  h(Icon, { name: 'close', size: 15 }),
                )
              : null,
          ),
        ),
        h(
          'div',
          { className: 'dqc-body', ref: bodyRef, onScroll },
          state.hasOlder
            ? h('div', { className: 'dqc-load-older' },
                state.loadingOlder
                  ? t('loadingOlder')
                  : state.olderError
                    ? t('loadOlderFailed')
                    : t('loadOlder'))
            : null,
          showLoading
            ? h(LoadingState, { t })
            : showErrorState
              ? h(ErrorState, { text: state.error, controller, t, canRetry: state.errorKind === 'session' })
              : showEmpty
                ? h(EmptyState, { controller, t })
                : h(
                    Fragment,
                    null,
                    state.messages.map((message) => h(MessageView, { key: message.key, message, controller, t, appearance, assistantName })),
                    state.streamingText ? h(StreamingView, { text: state.streamingText, controller, t, appearance, assistantName }) : null,
                    state.error ? h(SystemRow, { text: state.error, controller, t, canRetry: state.errorKind === 'session' }) : null,
                  ),
        ),
        h(
          'div',
          { className: 'dqc-live-bar', 'data-show': state.status ? 'true' : 'false', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'dqc-mini-spinner' }),
          h('span', null, state.status),
        ),
        h(ApprovalDock, { approvals: state.approvals, controller, lang: state.lang }),
        h(QuestionDock, {
          questions: state.questions,
          drafts: state.questionDrafts,
          states: state.questionStates,
          controller,
          t,
          lang: state.lang,
        }),
        h(Composer, { controller, state, t, inputRef, pip, standalone, assistantName }),
        !atBottom && (hasMessages || state.streamingText)
          ? h(
              'button',
              { type: 'button', className: 'dqc-scroll-bottom', onClick: scrollToBottom },
              h(Icon, { name: 'arrow-down', size: 11 }),
              t('scrollBottom'),
            )
          : null,
        state.notice ? h('div', { className: 'dqc-toast', role: 'status' }, state.notice.text) : null,
        state.historyOpen ? h(HistoryMenu, { controller, state, t, menuRef, dark: panelDark }) : null,
        state.menuOpen ? h(MoreMenu, { controller, state, t, menuRef, standalone, dark: panelDark }) : null,
        webViewHost
          ? ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map((edge) =>
              h('div', {
                key: edge,
                className: `dqc-window-edge dqc-window-edge-${edge}`,
                style: { background: 'transparent' },
                'data-edge': edge,
                onPointerDown: (event) => startWindowResize(edge, event),
                onPointerMove: moveWindowResize,
                onPointerUp: endWindowResize,
                onPointerCancel: endWindowResize,
                onLostPointerCapture: endWindowResize,
                'aria-hidden': 'true',
              }),
            )
          : null,
        !full
          ? h('div', {
              className: 'dqc-resize',
              style: isResizing ? { opacity: 1 } : undefined,
              onPointerDown: onResizePointerDown,
              onPointerMove: onResizePointerMove,
              onPointerUp: onResizePointerUp,
              onPointerCancel: onResizePointerUp,
              onLostPointerCapture: onResizePointerUp,
              'aria-hidden': 'true',
            })
          : null,
      )
    }

    // ---------------------------------------------------------------------
    // Plugin entry
    // ---------------------------------------------------------------------

    const inject = ['slots', 'sessions', 'remote', 'remote.userQuestions', 'remote.workspace', 'remote.directoryPicker', 'uiSession']


    const MAIN_BTN_CSS = `
.dqc-main-min-btn{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;margin-left:6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(20,20,28,.12));background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5a6070);line-height:1;cursor:pointer;font-family:inherit;transition:background .15s ease,color .15s ease,transform .15s ease}
.dqc-main-min-btn:hover{background:var(--dsw-alias-bg-layer-2,#f3f5f9);color:var(--dsw-alias-label-primary,#15151b)}
.dqc-main-min-btn:active{transform:scale(.97)}
.dqc-main-min-btn svg{flex:none}
`

    // The main window has no slot for us, so anchor onto the chat header: prefer the
    // "more" button, otherwise the right-most control in the top strip. React may re-render
    // and drop our node, so a debounced MutationObserver puts it back.
    function mountShrinkButton(controller) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'dqc-main-min-btn'
      btn.setAttribute('data-dqc-min-btn', '')
      btn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/></svg>'

      const lang = controller.store.get().lang
      btn.title = lang === 'zh' ? '缩小到球' : 'Shrink to ball'
      btn.setAttribute('aria-label', btn.title)

      btn.addEventListener('click', async () => {
        const norm = (value) =>
          String(value || '')
            .toLowerCase()
            .replace(/\s*[—–-]\s*[^—–-]{0,40}$/, '')
            .replace(/\s*[—–-]\s*deepseek\s*harness\s*$/i, '')
            .replace(/\s*\(\d+\)\s*$/, '')
            .trim()
        const fromState = controller.store.get().sessionId || ''
        const rawTitle = (() => {
          try {
            return document.title || ''
          } catch {
            return ''
          }
        })()
        const target = norm(rawTitle)
        let snapshotCount = -1
        let listSample = ''
        let fromList = ''
        let matchKind = ''
        let extraProbe = null
        try {
          const snapshot = controller.ctx.sessions.list.getSnapshot()
          const byId = (snapshot && snapshot.byId) || {}
          const entries = Object.entries(byId)
          snapshotCount = entries.length
          listSample = entries
            .slice(0, 3)
            .map(([id, summary]) => `${id}=>${summary && (summary.title || summary.displayTitle)}`)
            .join(' | ')
          const stamp = (summary) => {
            const raw =
              (summary && (summary.updatedAt || summary.updated_at || summary.lastActiveAt || summary.lastActivityAt || summary.createdAt)) || 0
            const value = typeof raw === 'number' ? raw : Date.parse(String(raw)) || 0
            return value
          }
          const exactHits = entries.filter(
            ([, summary]) => norm(summary && (summary.title || summary.displayTitle)) === target
          )
          const prefixHits = entries.filter(([, summary]) => {
            const candidate = norm(summary && (summary.title || summary.displayTitle))
            return candidate && target && candidate.startsWith(target + ' ')
          })
          const pickNewest = (hits) =>
            hits.slice().sort((a, b) => stamp(b[1]) - stamp(a[1]))[0]
          if (exactHits.length === 1) {
            fromList = exactHits[0][0]
            matchKind = 'exact'
          } else if (exactHits.length > 1) {
            const newest = pickNewest(exactHits)
            fromList = newest[0]
            matchKind = 'exact-newest'
          } else if (prefixHits.length) {
            const newest = pickNewest(prefixHits)
            fromList = newest[0]
            matchKind = 'prefix-newest'
          }
          const ws = (() => { try { return controller.ctx.get?.('uiWorkspace') || null } catch { return null } })()
          const readRef = (value) => {
            if (!value) return ''
            if (typeof value === 'string') return value
            for (const key of ['sessionId', 'id', 'session', 'sessionRef']) {
              const inner = value[key]
              if (typeof inner === 'string' && inner) return inner
            }
            return ''
          }
          const fromWsMain = (() => { try { return readRef(ws && ws.mainReference) } catch { return '' } })()
          const fromWsSelection = (() => { try { return readRef(ws && ws.selection) } catch { return '' } })()
          const wsShape = (() => {
            if (!ws) return ''
            try {
              return Object.keys(ws).slice(0, 24).join(',')
            } catch { return '' }
          })()
          const wsProbe = (() => {
            if (!ws) return ''
            try {
              const bits = []
              for (const key of ['current', 'currentSession', 'location', 'state', 'route', 'active']) {
                const value = ws[key]
                if (value && typeof value === 'object') bits.push(key + '{' + Object.keys(value).slice(0, 8).join(',') + '}')
                else if (value !== undefined) bits.push(key + '=' + String(value).slice(0, 40))
              }
              return bits.join(' ')
            } catch (error) { return 'probe-error:' + (error && error.message) }
          })()
          fromList = fromList || ''
          if (fromWsMain) {
            fromList = fromWsMain
            matchKind = 'ws-main'
          } else if (!fromList && fromWsSelection) {
            fromList = fromWsSelection
            matchKind = 'ws-selection'
          }
          extraProbe = { exactHits: exactHits.length, prefixHits: prefixHits.length, wsShape, wsProbe, fromWsMain, fromWsSelection }
        } catch (error) {
          matchKind = `error:${error && error.message}`
        }
        const sessionId = fromList || fromState
        const query = sessionId ? `&session=${encodeURIComponent(sessionId)}` : ''
        try {
          fetch('/dsh-quick-chat-appearance/session-probe', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              role: 'shrink-click',
              target: sessionId,
              fromState,
              fromList,
              matchKind,
              extra: extraProbe,
              snapshotCount,
              listSample,
              title: target,
              href: (() => { try { return location.href } catch { return '' } })(),
            }),
          }).catch(() => {})
        } catch {
          /* ignore */
        }
        fetch(`/dsh-quick-chat-appearance/window?action=to-ball${query}`, { method: 'POST' }).catch(() => {})
      })

      const findAnchor = () => {
        const all = Array.from(document.querySelectorAll('button,[role="button"]'))
        const top = all.filter((el) => {
          if (el === btn || btn.contains(el)) return false
          const rect = el.getBoundingClientRect()
          return rect.width > 8 && rect.height > 8 && rect.top >= 0 && rect.top < 150 && rect.left > window.innerWidth * 0.2
        })
        if (top.length === 0) return null
        const labelled = top.find((el) =>
          /(更多|more|菜单|menu)/i.test(`${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''}`),
        )
        if (labelled) return labelled
        return top.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0]
      }

      let timer = 0
      const place = () => {
        if (btn.isConnected) return
        const anchor = findAnchor()
        if (!anchor || !anchor.parentElement) return
        anchor.insertAdjacentElement('afterend', btn)
      }
      const schedule = () => {
        if (timer) return
        timer = window.setTimeout(() => {
          timer = 0
          place()
        }, 250)
      }

      place()
      const observer = new MutationObserver(schedule)
      observer.observe(document.body, { childList: true, subtree: true })

      // The ball hands a session over by asking us to open it; poll because the
      // host cannot push into this window.
      let adoptTimer = 0
      let pendingMainSession = ''
      const pollHandoff = () => {
        adoptTimer = window.setTimeout(async () => {
          try {
            const response = await fetch('/dsh-quick-chat-appearance/window-pending', { cache: 'no-store' })
            if (response.ok) {
              const payload = await response.json()
              const session = payload && payload.session
              if (typeof session === 'string' && session) pendingMainSession = session
            }
          } catch {
            /* host may be restarting */
          }
          if (pendingMainSession) {
            const target = pendingMainSession
            const api = (controller.ctx && controller.ctx.sessions) || {}
            let openedBy = ''
            try {
              // 主窗口里"切会话"要交给 DSH 自己的会话 API；controller.selectHistory
              // 只改插件自己的状态，改不动主界面，所以放最后兜底。
              const uiWorkspace =
                (typeof controller.ctx.get === 'function' && controller.ctx.get('uiWorkspace')) || null
              if (uiWorkspace && typeof uiWorkspace.openSession === 'function') {
                // DSH 自己的导航服务，主界面切会话走的就是它（dsh-client-ui-conversation）
                await Promise.resolve(uiWorkspace.openSession(target))
                openedBy = 'uiWorkspace.openSession'
              } else if (typeof api.open === 'function') {
                await Promise.resolve(api.open(target))
                openedBy = 'ctx.sessions.open'
              } else if (typeof api.activate === 'function') {
                await Promise.resolve(api.activate(target))
                openedBy = 'ctx.sessions.activate'
              } else {
                await Promise.resolve(controller.selectHistory(target))
                openedBy = 'controller.selectHistory'
              }
              pendingMainSession = ''
            } catch (error) {
              openedBy = 'error:' + (error && error.message)
            }
            try {
              fetch('/dsh-quick-chat-appearance/session-probe', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  role: 'adopt',
                  target,
                  openedBy,
                  hasOpen: typeof api.open,
                  apiKeys: Object.keys(api).slice(0, 12).join(','),
                  hasUiWorkspace: Boolean(
                    typeof controller.ctx.get === 'function' && controller.ctx.get('uiWorkspace'),
                  ),
                  pluginSession: controller.store.get().sessionId || '',
                }),
              }).catch(() => {})
            } catch {
              /* ignore */
            }
          }
          pollHandoff()
        }, 1500)
      }
      pollHandoff()

      return () => {
        observer.disconnect()
        if (timer) window.clearTimeout(timer)
        if (adoptTimer) window.clearTimeout(adoptTimer)
        btn.remove()
      }
    }

    function exposeSessionHooks(controller) {
      try {
        window.__dshController = controller
        window.__dshOpenSession = async (sessionId) => {
          const before = controller.store.get().sessionId || ''
          if (typeof sessionId !== 'string' || sessionId.length === 0) return false
          let ok = before === sessionId
          let failure = ''
          if (!ok) {
            try {
              await controller.selectHistory(sessionId)
              ok = controller.store.get().sessionId === sessionId
            } catch (error) {
              failure = String((error && error.message) || error)
            }
          }
          const probeKey = sessionId + ':' + before
          const probeSeen = (window.__dshProbeSeen || (window.__dshProbeSeen = {}))
          if (!probeSeen[probeKey]) {
            probeSeen[probeKey] = true
            try {
              await fetch('/dsh-quick-chat-appearance/session-probe', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                target: sessionId,
                before,
                after: controller.store.get().sessionId || '',
                ok,
                failure,
                stateError: controller.store.get().error || '',
                kind: controller.store.get().errorKind || '',
                title: controller.store.get().title || '',
              }),
              })
            } catch {
              /* ignore */
            }
          }
          return ok
        }
        window.__dshCurrentSession = () => {
          try {
            return controller.store.get().sessionId || ''
          } catch {
            return ''
          }
        }
      } catch {
        /* noop */
      }
    }

    function apply(ctx) {
      let style = document.getElementById('dsh-desktop-ball-style')
      if (!style) {
        style = document.createElement('style')
        style.id = 'dsh-desktop-ball-style'
        style.setAttribute('data-plugin', PLUGIN_ID)
        document.head.append(style)
      }
      style.textContent = CSS + GLASS_CSS + MAIN_BTN_CSS

      const controller = new QuickChatController(ctx)
      try {
        window.__dshFocusOpen = () => controller.openFocus()
        window.__dshFocusClose = () => controller.closeFocus()
        window.__dshShotRefresh = () => { void controller.refreshShot() }
      } catch {}
      ctx.effect(() => controller.start(), 'quick-chat: lifecycle')
      ctx.effect(
        () => () => {
          // Keep the style element across HMR re-applies: removing it here can race
          // with a new apply that reuses the existing element, leaving the settings
          // page and panel completely unstyled.
          if (window.__dshQuickChat === controller) {
            try {
              delete window.__dshQuickChat
            } catch {
              /* noop */
            }
          }
        },
        'quick-chat: handle',
      )

      exposeSessionHooks(controller)
      if (controller.standalone) {
        const host = document.createElement('div')
        host.setAttribute('data-dqc-standalone-host', '')
        document.body.append(host)
        const root = __dqReactDOM.createRoot(host)
        root.render(h(StandaloneRoot, { controller }))
        ctx.effect(
          () => () => {
            try {
              root.unmount()
            } catch {
              /* noop */
            }
            host.remove()
          },
          'quick-chat: standalone window',
        )
      } else {
        // Appearance settings live inside the ball panel now (see SettingsView);
        // the DSH settings tab is intentionally not registered any more.
        const host = document.createElement('div')
        host.setAttribute('data-dqc-embedded-host', '')
        document.body.append(host)
        const root = __dqReactDOM.createRoot(host)
        root.render(h(QuickChatShell, { controller }))
        const removeShrinkButton = mountShrinkButton(controller)
        ctx.effect(
          () => () => {
            try {
              removeShrinkButton()
            } catch {
              /* noop */
            }
            try {
              root.unmount()
            } catch {
              /* noop */
            }
            host.remove()
          },
          'quick-chat: embedded panel',
        )
      }

      try {
        window.__dshQuickChat = controller
      } catch {
        /* debugging handle is optional */
      }
    }

    exports.name = 'quick-chat'
    exports.inject = inject
    exports.apply = apply
    return module.exports
  },
})
}
