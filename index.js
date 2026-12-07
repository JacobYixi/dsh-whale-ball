/**
 * Host half of dsh-whale-ball.
 *
 * The quick chat itself is browser-side: it opens a normal DSH Session through
 * the public client Session Controller. This half owns one small desktop
 * affordance that a renderer cannot provide: a transparent, always-on-top
 * floating ball that survives minimizing the Harness window.
 *
 * The ball is a local Windows helper (PowerShell + WPF). Clicking it opens an
 * embedded WebView2 window (WinForms + WebView2, no browser chrome) on the
 * regular Web GUI with `#dsh-whale-ball=<nonce>`; if WebView2 is unavailable it
 * falls back to an Edge/Chrome app window. The client half recognizes that
 * fragment and renders only the quick-chat panel. The token exchange happens on
 * the normal Host origin, so no route or Electron main-process change is needed.
 */

import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, extname, join, resolve, sep } from 'node:path'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

import { parseByteRange, pruneMedia } from './lib/reliability.js'

export const name = 'whale-ball'

/** The Host needs the authenticated browser origin and its loopback server. */
export const inject = ['connection', 'webServer', 'llm', 'sessionController']

const isWindows = process.platform === 'win32'

/**
 * The Host process of the Electron desktop shell is started through
 * `dsh-desktop-host/lib/index.js`; the DSH_PROFILE / DSH_SHELL variables are
 * injected into shell tools but are not guaranteed on the Host process itself.
 * Use the process identity first, with env and profileContext as fallbacks.
 */
function isDesktopHost(ctx) {
  if (!isWindows) return false
  // The Electron desktop Host runs this Node-mode process; a plain `dsh web`
  // process uses node.exe and does not carry the Electron version metadata.
  if (process.versions.electron || process.env.ELECTRON_RUN_AS_NODE === '1') return true
  const argv = process.argv.join(' ').replaceAll('\\', '/').toLowerCase()
  if (argv.includes('dsh-desktop-host') || argv.includes('/profiles/desktop')) return true
  if (process.env.DSH_PROFILE === 'desktop' || process.env.DSH_SHELL === '1') return true
  try {
    const profile = ctx.get('profileContext')
    if (profile && profile.name === 'desktop') return true
  } catch {
    /* profileContext is optional in hand-built trees */
  }
  return false
}

function localRoot() {
  const base = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local')
  return join(base, 'dsh-whale-ball')
}

/** Leave a small, token-free trail for the common "the ball did not appear" diagnosis. */
function logHost(message) {
  try {
    const root = localRoot()
    mkdirSync(root, { recursive: true })
    appendFileSync(join(root, 'host.log'), `${new Date().toISOString()} ${message}\n`, 'utf8')
  } catch {
    /* diagnostics must never affect activation */
  }
}

function writeState(root, value) {
  mkdirSync(root, { recursive: true })
  const file = join(root, 'state.json')
  writeFileSync(file, JSON.stringify(value, null, 2), 'utf8')
  return file
}

/** Appearance file shared by the WPF ball (writer/reader) and the web client (read-only). */
const APPEARANCE_ROUTE = '/dsh-whale-ball-appearance'
const BALANCE_ROUTE = '/dsh-whale-ball-balance'
const CLIENT_VERSION = '0.19.0-ball2'

function appearanceFilePath(root) {
  return join(root, 'appearance.json')
}

function readAppearance(root) {
  try {
    // Windows PowerShell writes UTF-8 with a BOM; JSON.parse does not accept it.
    const raw = readFileSync(appearanceFilePath(root), 'utf8').replace(/^\uFEFF/, '')
    const value = JSON.parse(raw)
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

function writeAppearance(root, value) {
  mkdirSync(root, { recursive: true })
  const file = appearanceFilePath(root)
  const temp = file + '.tmp'
  writeFileSync(temp, JSON.stringify(value, null, 2), 'utf8')
  renameSync(temp, file)
  pruneMedia(root, value, error => logHost(`media cleanup failed: ${error.message}`))
}

function ballShapeOf(value, fallback = 'circle') {
  return ['circle', 'rounded', 'square', 'wide', 'tall'].includes(value) ? value : fallback
}

function ballSizeOf(value, fallback = 60) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.round(Math.min(84, Math.max(44, number)))
}

function ballCropOf(value) {
  if (!value || typeof value !== 'object') return null
  const number = (key) => (typeof value[key] === 'number' && Number.isFinite(value[key]) ? value[key] : null)
  const x = number('x')
  const y = number('y')
  const w = number('w')
  const h = number('h')
  if (x === null || y === null || w === null || h === null) return null
  if (w <= 0.01 || h <= 0.01) return null
  const left = Math.min(0.99, Math.max(0, x))
  const top = Math.min(0.99, Math.max(0, y))
  return {
    x: left,
    y: top,
    w: Math.min(1 - left, Math.max(0.01, w)),
    h: Math.min(1 - top, Math.max(0.01, h)),
  }
}

function assistantNameOf(value, fallback = 'DeepSeek') {
  if (typeof value !== 'string') return fallback
  const name = value.trim().slice(0, 30)
  return name.length > 0 ? name : fallback
}

function chatBackgroundFitOf(value, fallback = 'cover') {
  return value === 'contain' || value === 'stretch' || value === 'cover' ? value : fallback
}

function chatBackgroundPositionOf(value, fallback = 'center') {
  return value === 'top' || value === 'bottom' || value === 'left' || value === 'right' || value === 'center'
    ? value
    : fallback
}

function messageColorOf(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : ''
}

const HISTORY_LIMIT = 12

function historyIdOf(file) {
  return basename(String(file || ''))
}

function normalizeHistory(value, root) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const result = []
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const file = typeof entry.file === 'string' ? entry.file : ''
    if (!isOwnMediaFile(root, file) || !existsSync(file)) continue
    const id = typeof entry.id === 'string' && entry.id ? entry.id : historyIdOf(file)
    if (seen.has(id)) continue
    seen.add(id)
    result.push({
      id,
      file,
      kind: typeof entry.kind === 'string' ? entry.kind : 'image',
      addedAt: typeof entry.addedAt === 'number' ? entry.addedAt : 0,
    })
    if (result.length >= HISTORY_LIMIT) break
  }
  return result
}

function withCurrentHistory(entries, file, kind) {
  if (!file) return entries
  const id = historyIdOf(file)
  if (entries.some((entry) => entry.id === id)) return entries
  return [{ id, file, kind: kind || 'image', addedAt: Date.now() }, ...entries].slice(0, HISTORY_LIMIT)
}

function addHistory(entries, file, kind) {
  const id = historyIdOf(file)
  return [
    { id, file, kind: kind || 'image', addedAt: Date.now() },
    ...entries.filter((entry) => entry.id !== id),
  ].slice(0, HISTORY_LIMIT)
}

function historyView(entries, route) {
  return entries.map((entry) => ({
    id: entry.id,
    kind: entry.kind,
    addedAt: entry.addedAt,
    url: `${route}/history-media?id=${encodeURIComponent(entry.id)}`,
  }))
}

async function readRequestBody(req, limit) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > limit) {
      const error = new Error('request body too large')
      error.code = 'too-large'
      throw error
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'])
const VIDEO_EXTS = new Set(['.mp4', '.wmv', '.avi', '.mov', '.webm'])

function uploadExtension(name, contentType, target) {
  const fromName = extname(typeof name === 'string' ? name : '').toLowerCase()
  if (target === 'ball' && (IMAGE_EXTS.has(fromName) || VIDEO_EXTS.has(fromName))) return fromName
  if (target !== 'ball' && IMAGE_EXTS.has(fromName)) return fromName
  const type = typeof contentType === 'string' ? contentType.split(';')[0].trim().toLowerCase() : ''
  const byType = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/bmp': '.bmp',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/quicktime': '.mov',
    'video/x-ms-wmv': '.wmv',
    'video/x-msvideo': '.avi',
  }[type]
  return byType && (target === 'ball' || IMAGE_EXTS.has(byType)) ? byType : null
}

/** Only files copied into the plugin's own media directory may be served/saved. */
function isOwnMediaFile(root, file) {
  try {
    if (typeof file !== 'string' || file.length === 0) return false
    const media = resolve(root, 'media')
    const target = resolve(file)
    return target === media || target.startsWith(media + sep)
  } catch {
    return false
  }
}

function mediaVersion(file) {
  try {
    return Math.round(statSync(file).mtimeMs)
  } catch {
    return 0
  }
}

function contentTypeOf(file) {
  const ext = extname(file).toLowerCase()
  if (ext === '.png') return 'image/png'
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.gif') return 'image/gif'
  if (ext === '.webp') return 'image/webp'
  if (ext === '.bmp') return 'image/bmp'
  if (ext === '.mp4') return 'video/mp4'
  if (ext === '.webm') return 'video/webm'
  if (ext === '.mov') return 'video/quicktime'
  if (ext === '.wmv') return 'video/x-ms-wmv'
  if (ext === '.avi') return 'video/x-msvideo'
  return 'application/octet-stream'
}

/**
 * Build the same model catalog the DSH model selector uses, without requiring
 * the standalone page to hold the typed remote.session namespace.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context carrying the LLM registry.
 * @returns {Promise<{ default: object|null, groups: object[] }>} model groups for the composer menu.
 */
async function buildHostModelCatalog(ctx) {
  const llm = ctx.llm
  const providers = llm.listProviders()
  const groups = []
  for (const provider of providers) {
    try {
      const models = await llm.listModels(provider.id)
      const entries = []
      for (const model of models) {
        let reasoning
        try {
          const resolved = await llm.resolveModelInfo(provider.id, model.id)
          if (resolved && resolved.reasoning) {
            reasoning = {
              efforts: resolved.reasoning.efforts.map((effort) => ({
                id: effort.id,
                name: effort.name,
                ...(effort.description === undefined ? {} : { description: effort.description }),
              })),
              ...(resolved.reasoning.defaultEffort === undefined
                ? {}
                : { defaultEffort: resolved.reasoning.defaultEffort }),
            }
          }
        } catch {
          reasoning = undefined
        }
        entries.push({
          id: model.id,
          name: model.name,
          ...(model.description === undefined ? {} : { description: model.description }),
          ...(reasoning === undefined ? {} : { reasoning }),
        })
      }
      if (entries.length > 0) groups.push({ id: provider.id, name: provider.name, models: entries })
    } catch {
      /* skip providers that cannot be listed */
    }
  }
  let fallback = null
  groups.sort((a, b) => {
    const rank = (group) => (group.id === 'deepseek-account' ? 0 : 1)
    return rank(a) - rank(b)
  })
  try {
    fallback = ctx.agentDefaultModel && typeof ctx.agentDefaultModel.currentSelection === 'function'
      ? ctx.agentDefaultModel.currentSelection()
      : null
  } catch {
    fallback = null
  }
  if (!fallback || !fallback.model) {
    const first = groups.find((group) => group.models.length > 0)
    fallback = first ? { provider: first.id, model: first.models[0].id } : null
  }
  return { default: fallback, groups }
}

/**
 * Appearance API for the chat page: current ball/background metadata + background bytes.
 * The WPF ball writes appearance.json directly; this route only reads it.
 */
/**
 * Sessions the user removed from the DSH sidebar. DSH archives rather than deletes:
 * the tape stays on disk, so the session list keeps reporting it until we filter it out.
 */
function readArchivedSessionIds() {
  try {
    const home = process.env.DSH_HOME || join(homedir(), '.dsh')
    const file = join(home, 'storages', 'workspace.json')
    const data = JSON.parse(readFileSync(file, 'utf8'))
    const ids = data && data.global && data.global.archivedSessionIds
    if (!Array.isArray(ids)) return []
    return ids.map((id) => String(id)).filter(Boolean)
  } catch {
    return []
  }
}

/**
 * Update check. Advisory only: the ball never installs anything by itself.
 * The panel asks, we answer "newer / same / older / unknown", and the user
 * copies a prompt for their agent if there is something to install.
 */
const UPDATE_OWNER = 'JacobYixi'
const UPDATE_REPO = 'dsh-whale-ball'
const UPDATE_PAGE = `https://github.com/${UPDATE_OWNER}/${UPDATE_REPO}/releases`
const UPDATE_CACHE_MS = 6 * 60 * 60 * 1000
const updateState = { at: 0, payload: null }

function parseVersionParts(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(value ?? '').trim())
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function compareVersionParts(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1
  }
  return 0
}

async function fetchLatestRelease() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(
      `https://api.github.com/repos/${UPDATE_OWNER}/${UPDATE_REPO}/releases/latest`,
      {
        headers: {
          accept: 'application/vnd.github+json',
          'user-agent': 'dsh-whale-ball-update-check',
        },
        signal: controller.signal,
      },
    )
    if (!response.ok) return { ok: false, reason: `http-${response.status}` }
    const data = await response.json()
    const assets = Array.isArray(data.assets) ? data.assets : []
    const tgz = assets.find((asset) => typeof asset?.name === 'string' && asset.name.endsWith('.tgz'))
    return {
      ok: true,
      tag: typeof data.tag_name === 'string' ? data.tag_name : '',
      prerelease: data.prerelease === true,
      publishedAt: typeof data.published_at === 'string' ? data.published_at : '',
      assetUrl: tgz && typeof tgz.browser_download_url === 'string' ? tgz.browser_download_url : '',
      pageUrl: typeof data.html_url === 'string' ? data.html_url : UPDATE_PAGE,
    }
  } catch (error) {
    return { ok: false, reason: error && error.name === 'AbortError' ? 'timeout' : 'network' }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The yoyo pomodoro widget lives in its own plugin. We only read its bundle and
 * hand it to the ball page, so the panel can host the same widget the DSH page
 * hosts — no copy, no build step, and no dependency on that plugin's bundling.
 */
function findYoyoWidgetFile() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  const profiles = join(home, 'profiles')
  const relative = join('node_modules', 'dsh-ladybug-yoyo-pomodoro', 'widget', 'yoyo-widget.js')
  try {
    for (const entry of readdirSync(profiles, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const candidate = join(profiles, entry.name, relative)
      if (existsSync(candidate)) return candidate
    }
  } catch {
    // fall through: treated as "widget not installed"
  }
  return ''
}

function createAppearanceHandler(root, ctx) {
  return async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const rest = url.pathname.slice(APPEARANCE_ROUTE.length)
    if (req.method === 'GET' && rest === '/yoyo-widget.js') {
      const file = findYoyoWidgetFile()
      if (!file) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
        res.end('yoyo widget not installed')
        return
      }
      try {
        const source = readFileSync(file)
        res.writeHead(200, {
          'content-type': 'text/javascript; charset=utf-8',
          'content-length': String(source.length),
          'cache-control': 'no-store',
        })
        res.end(source)
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
        res.end(error instanceof Error ? error.message : String(error))
      }
      return
    }
    if (req.method === 'GET' && rest === '/shot-pending') {
      try {
        const file = join(root, 'shot-pending.json')
        const pending = existsSync(file)
          ? JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
          : null
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true, pending }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'GET' && rest === '/shot-image') {
      const name = url.searchParams.get('file') || ''
      if (!/^[A-Za-z0-9._-]+[.]png$/.test(name)) {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad name')
        return
      }
      const file = join(root, 'shots', name)
      if (!existsSync(file)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('not found')
        return
      }
      try {
        const data = readFileSync(file)
        res.writeHead(200, { 'content-type': 'image/png', 'content-length': String(data.length), 'cache-control': 'no-store' })
        res.end(data)
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
        res.end(error instanceof Error ? error.message : String(error))
      }
      return
    }
    if (req.method === 'POST' && rest === '/shot-done') {
      try {
        const file = join(root, 'shot-pending.json')
        const keepFile = url.searchParams.get('keep') === '1'
        let pending = null
        try {
          pending = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
        } catch {
          pending = null
        }
        const explicit = url.searchParams.get('file') || ''
        const shotName = /^shot-[A-Za-z0-9-]+[.]png$/
        const target = shotName.test(explicit)
          ? explicit
          : pending && typeof pending.file === 'string' && shotName.test(pending.file)
            ? pending.file
            : ''
        if (target && !keepFile) {
          rmSync(join(root, 'shots', target), { force: true })
        }
        rmSync(file, { force: true })
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'GET' && rest === '/update-check') {
      const current = url.searchParams.get('current') || ''
      const now = Date.now()
      if (!updateState.payload || now - updateState.at > UPDATE_CACHE_MS) {
        updateState.payload = await fetchLatestRelease()
        updateState.at = now
      }
      const remote = updateState.payload
      const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
      if (!remote.ok) {
        res.writeHead(200, headers)
        res.end(JSON.stringify({ ok: false, reason: remote.reason, current, pageUrl: UPDATE_PAGE }))
        return
      }
      const localParts = parseVersionParts(current)
      const remoteParts = parseVersionParts(remote.tag)
      let relation = 'unknown'
      if (remote.prerelease !== true && localParts && remoteParts) {
        const diff = compareVersionParts(remoteParts, localParts)
        relation = diff > 0 ? 'newer' : diff === 0 ? 'same' : 'older'
      }
      res.writeHead(200, headers)
      res.end(JSON.stringify({
        ok: true,
        current,
        latest: remote.tag,
        relation,
        prerelease: remote.prerelease === true,
        assetUrl: remote.assetUrl,
        pageUrl: remote.pageUrl,
        listUrl: UPDATE_PAGE,
        publishedAt: remote.publishedAt,
        checkedAt: updateState.at,
      }))
      return
    }
    if (req.method === 'POST' && rest === '/update-open') {
      const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
      try {
        const data = await readRequestBody(req, 8 * 1024)
        const body = JSON.parse(data.toString('utf8') || '{}')
        const target = typeof body?.url === 'string' ? body.url.trim() : ''
        let parsed = null
        try {
          parsed = new URL(target)
        } catch {
          parsed = null
        }
        const allowed =
          parsed &&
          parsed.protocol === 'https:' &&
          (parsed.hostname === 'github.com' || parsed.hostname === 'objects.githubusercontent.com')
        if (!allowed) {
          res.writeHead(400, headers)
          res.end(JSON.stringify({ ok: false, reason: 'bad-url' }))
          return
        }
        spawn('cmd', ['/c', 'start', '', target], { detached: true, stdio: 'ignore', windowsHide: true }).unref()
        res.writeHead(200, headers)
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(400, headers)
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'GET' && rest === '/archived-sessions') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, ids: readArchivedSessionIds() }))
      return
    }
    if (req.method === 'POST' && rest === '/session-probe') {
      try {
        const raw = await readRequestBody(req, 64 * 1024)
        const payload = JSON.parse(String(raw).replace(/^\uFEFF/, ''))
        const role = typeof payload.role === 'string' && /^[a-z-]{1,24}$/.test(payload.role) ? payload.role : ''
        const probeFile = role ? `session-probe-${role}.json` : 'session-probe.json'
        writeFileSync(join(root, probeFile), JSON.stringify(payload), 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'GET' && rest === '/window-pending') {
      let pending = ''
      try {
        const raw = readFileSync(join(root, 'main-session.json'), 'utf8').replace(/^\uFEFF/, '')
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed.session === 'string') pending = parsed.session
      } catch {
        /* no pending hand-off */
      }
      if (pending) {
        try {
          writeFileSync(join(root, 'main-session.json'), '{}', 'utf8')
        } catch {
          /* ignore */
        }
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, session: pending }))
      return
    }
    if (req.method === 'POST' && rest === '/window') {
      const action = url.searchParams.get('action') || ''
      const rawSession = url.searchParams.get('session') || ''
      const session = /^[A-Za-z0-9_-]{5,80}$/.test(rawSession) ? rawSession : ''
      if (action !== 'to-ball' && action !== 'to-main' && action !== 'open' && action !== 'close') {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad action')
        return
      }
      if (!isHelperAlive(root)) {
        res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: 'floating helper is not running' }))
        return
      }
      try {
        if (action === 'to-main' && session) {
          writeFileSync(join(root, 'main-session.json'), JSON.stringify({ session, at: Date.now() }), 'utf8')
        }
        writeFileSync(join(root, 'ctl.request'), JSON.stringify({ action, session, at: Date.now() }), 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true, action }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'POST' && rest === '/approval-notify') {
      let payload = null
      try {
        const raw = await readRequestBody(req, 64 * 1024)
        payload = JSON.parse(String(raw).replace(/^\uFEFF/, ''))
      } catch {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad json')
        return
      }
      const id = payload && typeof payload.id === 'string' ? payload.id : ''
      if (!/^[A-Za-z0-9_-]{3,80}$/.test(id)) {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad id')
        return
      }
      const title = typeof payload.title === 'string' ? payload.title.slice(0, 120) : ''
      const detail = typeof payload.detail === 'string' ? payload.detail.slice(0, 600) : ''
      try {
        writeFileSync(join(root, 'approval.json'), JSON.stringify({ id, title, detail, at: Date.now() }), 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
        res.end(String(error && error.message ? error.message : error))
      }
      return
    }
    if (req.method === 'GET' && rest === '/approval-answer') {
      const wanted = url.searchParams.get('id') || ''
      let decision = ''
      try {
        const answerRaw = readFileSync(join(root, 'approval-answer.json'), 'utf8').replace(/^\uFEFF/, '')
        const answer = JSON.parse(answerRaw)
        if (answer && typeof answer.id === 'string' && answer.id === wanted && typeof answer.decision === 'string') {
          decision = answer.decision
          rmSync(join(root, 'approval-answer.json'), { force: true })
          rmSync(join(root, 'approval.json'), { force: true })
        }
      } catch {
        /* nothing pending */
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, decision }))
      return
    }

    if (req.method === 'POST' && rest === '/question-notify') {
      let payload = null
      try {
        const raw = await readRequestBody(req, 64 * 1024)
        payload = JSON.parse(String(raw).replace(/^\uFEFF/, ''))
      } catch {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad json')
        return
      }
      const id = payload && typeof payload.id === 'string' ? payload.id : ''
      if (!/^[A-Za-z0-9_-]{3,120}$/.test(id)) {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad id')
        return
      }
      const questions = Array.isArray(payload.questions)
        ? payload.questions
            .filter((item) => item && typeof item.id === 'string' && typeof item.question === 'string')
            .slice(0, 4)
            .map((item) => ({
              id: item.id.slice(0, 80),
              header: typeof item.header === 'string' ? item.header.slice(0, 80) : '',
              question: item.question.slice(0, 600),
              multi: item.multi === true,
              options: Array.isArray(item.options)
                ? item.options
                    .filter((option) => option && typeof option.label === 'string')
                    .slice(0, 6)
                    .map((option) => ({ label: option.label.slice(0, 120), description: typeof option.description === 'string' ? option.description.slice(0, 160) : '' }))
                : [],
            }))
        : []
      if (questions.length === 0) {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('bad questions')
        return
      }
      try {
        rmSync(join(root, 'question-answer.json'), { force: true })
        writeFileSync(join(root, 'question.json'), JSON.stringify({ id, questions, at: Date.now() }), 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
        res.end(String(error && error.message ? error.message : error))
      }
      return
    }
    if (req.method === 'GET' && rest === '/question-answer') {
      const wanted = url.searchParams.get('id') || ''
      let answer = null
      try {
        const answerRaw = readFileSync(join(root, 'question-answer.json'), 'utf8').replace(/^\uFEFF/, '')
        const parsed = JSON.parse(answerRaw)
        if (parsed && typeof parsed.id === 'string' && parsed.id === wanted) {
          const answers = {}
          if (parsed.answers && typeof parsed.answers === 'object') {
            for (const [key, value] of Object.entries(parsed.answers)) {
              if (!value || typeof value !== 'object') continue
              answers[String(key)] = {
                selected: Array.isArray(value.selected) ? value.selected.filter((item) => typeof item === 'string') : [],
                custom: typeof value.custom === 'string' ? value.custom : '',
              }
            }
          }
          answer = {
            answers,
            defer: parsed.defer === true,
            dismiss: parsed.dismiss === true,
          }
          rmSync(join(root, 'question-answer.json'), { force: true })
          rmSync(join(root, 'question.json'), { force: true })
        }
      } catch {
        /* nothing pending */
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, answer }))
      return
    }
    if (req.method === 'GET' && rest === '/question-inbox') {
      let pending = null
      try {
        const raw = readFileSync(join(root, 'question-answer.json'), 'utf8').replace(/^\uFEFF/, '')
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed.id === 'string') {
          const answers = {}
          if (parsed.answers && typeof parsed.answers === 'object') {
            for (const [key, value] of Object.entries(parsed.answers)) {
              if (!value || typeof value !== 'object') continue
              answers[String(key)] = {
                selected: Array.isArray(value.selected) ? value.selected.filter((item) => typeof item === 'string') : [],
                custom: typeof value.custom === 'string' ? value.custom : '',
              }
            }
          }
          pending = { id: parsed.id, answers, defer: parsed.defer === true, dismiss: parsed.dismiss === true }
        }
      } catch {
        /* nothing pending */
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, pending }))
      return
    }
    if (req.method === 'POST' && rest === '/question-consume') {
      try { rmSync(join(root, 'question-answer.json'), { force: true }) } catch { }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
      return
    }
    if (req.method === 'POST' && rest === '/question-dismiss') {
      try {
        rmSync(join(root, 'question.json'), { force: true })
      } catch {
        /* already gone */
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true }))
      return
    }
    if (req.method === 'POST' && rest === '/approval-dismiss') {
      try {
        const pending = JSON.parse(readFileSync(join(root, 'approval.json'), 'utf8').replace(/^\uFEFF/, ''))
        if (pending) rmSync(join(root, 'approval.json'), { force: true })
      } catch {
        /* already gone */
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true }))
      return
    }
    if (req.method === 'GET' && rest === '/models') {
      try {
        const catalog = await buildHostModelCatalog(ctx)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true, value: catalog }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'POST' && rest === '/select-model') {
      try {
        const data = await readRequestBody(req, 64 * 1024)
        const body = JSON.parse(data.toString('utf8') || '{}')
        if (!body || typeof body.sessionId !== 'string' || typeof body.provider !== 'string' || typeof body.model !== 'string') {
          res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, error: { code: 'bad-request', message: 'sessionId, provider and model are required' } }))
          return
        }
        const selected = await ctx.sessionController.selectModel({
          sessionId: body.sessionId,
          provider: body.provider,
          model: body.model,
          ...(typeof body.reasoningEffort === 'string' ? { reasoningEffort: body.reasoningEffort } : {}),
        })
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true, selected }))
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({
          ok: false,
          error: {
            code: error && error.code ? error.code : 'session/model-unavailable',
            message: error instanceof Error ? error.message : String(error),
          },
        }))
      }
      return
    }
    if (req.method === 'GET' && (rest === '' || rest === '/')) {
      const appearance = readAppearance(root)
      const background = typeof appearance.chatBackgroundFile === 'string' ? appearance.chatBackgroundFile : ''
      const backgroundOk = isOwnMediaFile(root, background) && existsSync(background)
      const ball = typeof appearance.ballFile === 'string' ? appearance.ballFile : ''
      const ballOk = isOwnMediaFile(root, ball) && existsSync(ball)
      const ballColor = typeof appearance.ballColor === 'string' ? appearance.ballColor : ''
      const version = backgroundOk ? mediaVersion(background) : 0
      const bgType =
        appearance.chatBackgroundType === 'color'
          ? 'color'
          : appearance.chatBackgroundType === 'none'
            ? 'none'
            : backgroundOk
              ? 'image'
              : 'none'
      const chatBackground =
        bgType === 'color'
          ? { type: 'color', color: typeof appearance.chatBackgroundColor === 'string' ? appearance.chatBackgroundColor : '#f4f6fb' }
          : bgType === 'image'
            ? { type: 'image', url: `${APPEARANCE_ROUTE}/background?v=${version}`, version }
            : null
      const ballHistory = historyView(
        withCurrentHistory(normalizeHistory(appearance.ballHistory, root), ball, typeof appearance.ballKind === 'string' ? appearance.ballKind : 'image'),
        APPEARANCE_ROUTE,
      )
      const chatBackgroundHistory = historyView(
        withCurrentHistory(normalizeHistory(appearance.chatBackgroundHistory, root), background, 'image'),
        APPEARANCE_ROUTE,
      )
      res.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      })
      res.end(
        JSON.stringify({
          ok: true,
          assistantName: assistantNameOf(appearance.assistantName),
          language: appearance.language === 'zh' || appearance.language === 'en' ? appearance.language : 'auto',
          chatBackgroundFit: chatBackgroundFitOf(appearance.chatBackgroundFit),
          chatBackgroundPosition: chatBackgroundPositionOf(appearance.chatBackgroundPosition),
          chatBackgroundCrop: ballCropOf(appearance.chatBackgroundCrop),
          messageColors: {
            user: messageColorOf(appearance.chatUserColor),
            ai: messageColorOf(appearance.chatAiColor),
          },
          ball: {
            kind: typeof appearance.ballKind === 'string' ? appearance.ballKind : 'builtin',
            color: ballColor || null,
            url: ballOk ? `${APPEARANCE_ROUTE}/ball?v=${mediaVersion(ball)}` : null,
            shape: ballShapeOf(appearance.ballShape),
            size: ballSizeOf(appearance.ballSize),
            crop: ballCropOf(appearance.ballCrop),
          },
          chatBackground,
          ballHistory,
          chatBackgroundHistory,
        }),
      )
      return
    }
    if (req.method === 'GET' && rest === '/history-media') {
      const id = url.searchParams.get('id') || ''
      const appearance = readAppearance(root)
      const entries = [
        ...withCurrentHistory(
          normalizeHistory(appearance.ballHistory, root),
          typeof appearance.ballFile === 'string' ? appearance.ballFile : '',
          typeof appearance.ballKind === 'string' ? appearance.ballKind : 'image',
        ),
        ...withCurrentHistory(
          normalizeHistory(appearance.chatBackgroundHistory, root),
          typeof appearance.chatBackgroundFile === 'string' ? appearance.chatBackgroundFile : '',
          'image',
        ),
      ]
      const entry = entries.find((item) => item.id === id)
      if (!entry || !isOwnMediaFile(root, entry.file) || !existsSync(entry.file)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('no history media')
        return
      }
      res.writeHead(200, {
        'content-type': contentTypeOf(entry.file),
        'cache-control': 'no-cache',
      })
      const stream = createReadStream(entry.file)
      stream.on('error', () => {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      })
      stream.pipe(res)
      return
    }
    if (req.method === 'GET' && rest === '/ball') {
      const appearance = readAppearance(root)
      const file = typeof appearance.ballFile === 'string' ? appearance.ballFile : ''
      if (!isOwnMediaFile(root, file) || !existsSync(file)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('no ball icon')
        return
      }
      const size = statSync(file).size
      const range = parseByteRange(req.headers.range, size)
      if (range === false) {
        res.writeHead(416, { 'content-range': `bytes */${size}` })
        res.end()
        return
      }
      if (range) {
        const { start, end } = range
        res.writeHead(206, {
          'content-type': contentTypeOf(file),
          'cache-control': 'no-cache',
          'accept-ranges': 'bytes',
          'content-range': `bytes ${start}-${end}/${size}`,
          'content-length': end - start + 1,
        })
        const stream = createReadStream(file, { start, end })
        stream.on('error', () => {
          if (!res.headersSent) res.writeHead(500)
          res.end()
        })
        stream.pipe(res)
        return
      }
      res.writeHead(200, {
        'content-type': contentTypeOf(file),
        'cache-control': 'no-cache',
        'accept-ranges': 'bytes',
        'content-length': size,
      })
      const stream = createReadStream(file)
      stream.on('error', () => {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      })
      stream.pipe(res)
      return
    }
    if (req.method === 'GET' && rest === '/background') {
      const appearance = readAppearance(root)
      const file = typeof appearance.chatBackgroundFile === 'string' ? appearance.chatBackgroundFile : ''
      if (!isOwnMediaFile(root, file) || !existsSync(file)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('no background')
        return
      }
      res.writeHead(200, {
        'content-type': contentTypeOf(file),
        'cache-control': 'no-cache',
      })
      const stream = createReadStream(file)
      stream.on('error', () => {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      })
      stream.pipe(res)
      return
    }
    if (req.method === 'POST' && (rest === '/history-select' || rest === '/history-delete')) {
      try {
        const body = JSON.parse((await readRequestBody(req, 64 * 1024)).toString('utf8') || '{}')
        const kind = body && body.kind === 'chat' ? 'chat' : 'ball'
        const id = body && typeof body.id === 'string' ? body.id : ''
        const next = { ...readAppearance(root) }
        const historyKey = kind === 'ball' ? 'ballHistory' : 'chatBackgroundHistory'
        const currentFile =
          kind === 'ball'
            ? typeof next.ballFile === 'string'
              ? next.ballFile
              : ''
            : typeof next.chatBackgroundFile === 'string'
              ? next.chatBackgroundFile
              : ''
        const entries = withCurrentHistory(normalizeHistory(next[historyKey], root), currentFile, kind === 'ball' ? next.ballKind : 'image')
        const entry = entries.find((item) => item.id === id)
        if (!entry) {
          res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, reason: 'history item not found' }))
          return
        }
        if (rest === '/history-select') {
          if (kind === 'ball') {
            next.ballKind = entry.kind
            next.ballFile = entry.file
            next.ballColor = ''
            next.ballCrop = null
          } else {
            next.chatBackgroundType = 'image'
            next.chatBackgroundFile = entry.file
            next.chatBackgroundColor = ''
            next.chatBackgroundCrop = null
          }
          writeAppearance(root, next)
          res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
          res.end(JSON.stringify({ ok: true }))
          return
        }
        const remaining = normalizeHistory(next[historyKey], root).filter((item) => item.id !== id)
        next[historyKey] = remaining
        if (currentFile && currentFile === entry.file) {
          if (kind === 'ball') {
            next.ballKind = 'builtin'
            next.ballFile = ''
            next.ballColor = ''
            next.ballCrop = null
          } else {
            next.chatBackgroundType = 'none'
            next.chatBackgroundFile = ''
            next.chatBackgroundColor = ''
            next.chatBackgroundCrop = null
          }
        }
        writeAppearance(root, next)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'POST' && rest === '/appearance') {
      try {
        const body = JSON.parse((await readRequestBody(req, 1024 * 1024)).toString('utf8'))
        const next = { ...readAppearance(root) }
        const colorOf = (value, fallback) =>
          typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback
        if (body && body.ball && typeof body.ball === 'object') {
          if (body.ball.kind === 'color') {
            next.ballKind = 'color'
            next.ballColor = colorOf(body.ball.color, '#4d6bfe')
            next.ballFile = ''
            next.ballCrop = null
          } else if (body.ball.kind === 'builtin') {
            next.ballKind = 'builtin'
            next.ballColor = ''
            next.ballFile = ''
            next.ballCrop = null
          }
          if (body.ball.shape !== undefined) next.ballShape = ballShapeOf(body.ball.shape)
          if (body.ball.size !== undefined) next.ballSize = ballSizeOf(body.ball.size)
          if (body.ball.crop !== undefined) next.ballCrop = ballCropOf(body.ball.crop)
        }
        if (body && body.chatBackground && typeof body.chatBackground === 'object') {
          if (body.chatBackground.type === 'color') {
            next.chatBackgroundType = 'color'
            next.chatBackgroundColor = colorOf(body.chatBackground.color, '#f4f6fb')
            next.chatBackgroundFile = ''
          } else if (body.chatBackground.type === 'none') {
            next.chatBackgroundType = 'none'
            next.chatBackgroundColor = ''
            next.chatBackgroundFile = ''
          }
        }
        if (body && typeof body.assistantName === 'string') {
          next.assistantName = assistantNameOf(body.assistantName)
        }
        if (body && (body.language === 'auto' || body.language === 'zh' || body.language === 'en')) {
          next.language = body.language
        }
        if (body && body.chatBackgroundFit !== undefined) {
          next.chatBackgroundFit = chatBackgroundFitOf(body.chatBackgroundFit)
        }
        if (body && body.chatBackgroundPosition !== undefined) {
          next.chatBackgroundPosition = chatBackgroundPositionOf(body.chatBackgroundPosition)
        }
        if (body && body.chatBackgroundCrop !== undefined) {
          next.chatBackgroundCrop = ballCropOf(body.chatBackgroundCrop)
        }
        if (body && body.messageColors && typeof body.messageColors === 'object') {
          if (body.messageColors.user !== undefined) next.chatUserColor = messageColorOf(body.messageColors.user)
          if (body.messageColors.ai !== undefined) next.chatAiColor = messageColorOf(body.messageColors.ai)
        }
        writeAppearance(root, next)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(error && error.code === 'too-large' ? 413 : 400, {
          'content-type': 'application/json; charset=utf-8',
        })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'POST' && rest === '/upload') {
      try {
        const target = url.searchParams.get('target') === 'ball' ? 'ball' : 'chat'
        const name = url.searchParams.get('name') || ''
        const data = await readRequestBody(req, 40 * 1024 * 1024)
        const ext = uploadExtension(name, req.headers['content-type'], target)
        if (data.length === 0 || !ext) {
          res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, reason: 'unsupported file' }))
          return
        }
        const media = join(root, 'media')
        mkdirSync(media, { recursive: true })
        const file = join(media, `${target === 'ball' ? 'ball' : 'chat-bg'}-${Date.now()}-${randomBytes(6).toString('hex')}${ext}`)
        writeFileSync(file, data)
        const next = { ...readAppearance(root) }
        if (target === 'ball') {
          next.ballKind = VIDEO_EXTS.has(ext) ? 'video' : ext === '.gif' ? 'gif' : 'image'
          next.ballFile = file
          next.ballColor = ''
          next.ballCrop = null
          next.ballHistory = addHistory(normalizeHistory(next.ballHistory, root), file, next.ballKind)
        } else {
          next.chatBackgroundType = 'image'
          next.chatBackgroundFile = file
          next.chatBackgroundColor = ''
          next.chatBackgroundCrop = null
          next.chatBackgroundHistory = addHistory(normalizeHistory(next.chatBackgroundHistory, root), file, 'image')
        }
        writeAppearance(root, next)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({
          ok: true,
          target,
          kind: next.ballKind || 'image',
          ...(target === 'ball'
            ? { url: `${APPEARANCE_ROUTE}/ball?v=${mediaVersion(file)}`, shape: ballShapeOf(next.ballShape), size: ballSizeOf(next.ballSize) }
            : {}),
        }))
      } catch (error) {
        res.writeHead(error && error.code === 'too-large' ? 413 : 500, {
          'content-type': 'application/json; charset=utf-8',
        })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    if (req.method === 'POST' && rest === '/open') {
      if (!isHelperAlive(root)) {
        res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: 'floating helper is not running' }))
        return
      }
      try {
        writeFileSync(join(root, 'open.request'), String(Date.now()), 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ ok: true }))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : String(error) }))
      }
      return
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('not found')
  }
}

/**
 * One-shot balance lookup for the native hover card. The native helper cannot
 * resolve DSH credentials, so it asks the Host over loopback with the per-run
 * token written into state.json.
 */
function createBalanceHandler(ctx, token, root) {
  return async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (url.pathname !== BALANCE_ROUTE) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('not found')
      return
    }
    if (req.method !== 'GET') {
      res.writeHead(405, { allow: 'GET', 'content-type': 'text/plain; charset=utf-8' })
      res.end('method not allowed')
      return
    }
    if (req.headers['x-dsh-balance-token'] !== token) {
      res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('forbidden')
      return
    }

    const send = (status, payload) => {
      res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      })
      res.end(JSON.stringify(payload))
    }

    try {
      const account = typeof ctx.get === 'function' ? ctx.get('deepseekAccount') : undefined
      if (!account || typeof account.getBalance !== 'function') {
        send(200, { status: 'unavailable' })
        return
      }
      const language = readAppearance(root).language === 'en' ? 'en-US' : 'zh-CN'
      const result = await account.getBalance({
        version: CLIENT_VERSION,
        locale: language,
        timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
      })
      send(200, result ?? { status: 'no-account' })
    } catch (error) {
      logHost(`balance lookup failed: ${error instanceof Error ? error.stack || error.message : String(error)}`)
      send(200, { status: 'failed' })
    }
  }
}

function controlHelper(root, pid, terminate = false) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false
  const powershell = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  const script = fileURLToPath(new URL('./native/helper-control.ps1', import.meta.url))
  const helper = fileURLToPath(new URL('./native/ball.ps1', import.meta.url))
  const result = spawnSync(powershell, [
    '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script,
    '-HelperPid', String(pid), '-HelperScript', helper, '-StateFile', join(root, 'state.json'),
    ...(terminate ? ['-Terminate'] : []),
  ], { windowsHide: true, encoding: 'utf8', timeout: 8000 })
  return result.status === 0 && String(result.stdout).trim() === 'verified'
}

function isHelperAlive(root) {
  try { return controlHelper(root, Number(readFileSync(join(root, 'ball.pid'), 'utf8').trim())) }
  catch { return false }
}

function killPreviousHelper(root) {
  try {
    const pid = Number(readFileSync(join(root, 'ball.pid'), 'utf8').trim())
    if (!controlHelper(root, pid, true)) logHost('previous helper not terminated: identity unavailable or mismatched')
  } catch { /* no previous helper */ }
}

/**
 * Start the desktop ball and return its disposer.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context with connection and webServer.
 * @returns {() => void} disposer owned by the plugin fiber.
 */
function startDesktopBall(ctx, balanceToken) {
  const root = localRoot()
  killPreviousHelper(root)

  const base = `${ctx.webServer.protocol}//127.0.0.1:${ctx.webServer.port}`
  const url = new URL(ctx.connection.authenticatedUrl(base))
  url.searchParams.set('dsh-ball-v', CLIENT_VERSION)
  const nonce = randomBytes(4).toString('hex')
  url.hash = `dsh-whale-ball=${nonce}`

  const state = {
    version: 1,
    url: url.href,
    title: `桌面悬浮球 · DSH ${nonce}`,
    pid: process.pid,
    edgeProfile: join(root, 'edge-profile'),
    webviewProfile: join(root, 'webview-profile'),
    positionFile: join(root, 'ball-position.json'),
    log: join(root, 'ball.log'),
    balanceUrl: `${base}${BALANCE_ROUTE}`,
    balanceToken,
    labels: {
      tooltip: '桌面悬浮球：点击打开',
      balanceLoading: '正在查询余额…',
      balanceFailed: '余额获取失败',
      balanceUnavailable: '当前版本不支持余额查询',
      balanceNoAccount: '未登录 DeepSeek 账号',
      balance: '余额',
      bonus: '赠送',
      open: '打开桌面悬浮球',
      close: '关闭桌面悬浮球',
      icon: '更换悬浮球图标…',
      background: '更换聊天背景…',
      exit: '退出悬浮球（重启 DSH 恢复）',
    },
  }
  const statePath = writeState(root, state)
  const pidPath = join(root, 'ball.pid')
  const script = fileURLToPath(new URL('./native/ball.ps1', import.meta.url))
  const powershell = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')

  // Do not detach: on Windows a DETACHED_PROCESS PowerShell starts without a
  // usable desktop context for WPF and exits before creating the ball.
  // `-WindowStyle Hidden` keeps its console out of sight, and the helper owns
  // its own lifetime by watching the Host PID.
  const child = spawn(
    powershell,
    ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', script, '-StatePath', statePath],
    { detached: false, windowsHide: false, stdio: 'ignore' },
  )
  logHost(`helper spawned pid=${String(child.pid)} state=${statePath}`)
  child.on('error', (error) => {
    logHost(`helper spawn error: ${error instanceof Error ? error.stack || error.message : String(error)}`)
    console.warn('[quick-chat] desktop ball failed to start', error)
  })
  child.on('exit', (code) => {
    logHost(`helper exited code=${String(code)}`)
    if (code !== 0 && code !== null) console.warn(`[quick-chat] desktop ball helper exited with code ${String(code)}`)
  })
  child.unref()

  let disposed = false
  return () => {
    if (disposed) return
    disposed = true
    controlHelper(root, child.pid, true)
    // An older instance must not remove a replacement host's state or PID file.
    try {
      const current = JSON.parse(readFileSync(statePath, 'utf8'))
      if (current.url !== state.url) return
      rmSync(pidPath, { force: true })
      rmSync(statePath, { force: true })
    } catch (error) {
      if (error.code !== 'ENOENT') logHost(`helper state cleanup failed: ${error.message}`)
    }
  }
}

/**
 * Register the Windows desktop ball. Other platforms keep the renderer-only
 * bubble from the client half.
 */
export function apply(ctx) {
  // Appearance API is useful on every platform (the browser overlay can use a
  // custom chat background even when the WPF ball is unavailable).
  const root = localRoot()
  try {
    ctx.effect(
      () =>
        ctx.webServer.register({
          kind: 'prefix',
          path: APPEARANCE_ROUTE,
          handler: createAppearanceHandler(root, ctx),
        }),
      'quick-chat: appearance route',
    )
  } catch (error) {
    logHost(`appearance route unavailable: ${error instanceof Error ? error.stack || error.message : String(error)}`)
  }

  if (!isWindows) return
  const desktop = isDesktopHost(ctx)
  logHost(
    `apply electron=${process.versions.electron || 'none'} desktop=${desktop} ` +
      `profile=${process.env.DSH_PROFILE || 'none'} shell=${process.env.DSH_SHELL || 'none'} argv=${process.argv.join(' ')}`,
  )
  if (!desktop) return

  const balanceToken = randomBytes(16).toString('hex')
  try {
    ctx.effect(
      () =>
        ctx.webServer.register({
          kind: 'prefix',
          path: BALANCE_ROUTE,
          handler: createBalanceHandler(ctx, balanceToken, root),
        }),
      'quick-chat: balance route',
    )
  } catch (error) {
    logHost(`balance route unavailable: ${error instanceof Error ? error.stack || error.message : String(error)}`)
  }

  try {
    ctx.effect(() => startDesktopBall(ctx, balanceToken), 'quick-chat: desktop ball')
    logHost('desktop ball requested')
    console.info('[quick-chat] desktop ball requested')
  } catch (error) {
    logHost(`desktop ball unavailable: ${error instanceof Error ? error.stack || error.message : String(error)}`)
    console.warn('[quick-chat] desktop ball unavailable', error)
  }
}
