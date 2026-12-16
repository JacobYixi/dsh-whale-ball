# 鲸尾悬浮球 · dsh-whale-ball

Windows 桌面上的一个小球，点一下就在当前 DSH 会话里说话。

它不是一个独立聊天客户端：球里跑的就是你正在用的那个 DSH 会话，模型、权限、推理等级、审批卡片、余额全都沿用 DSH 本身。**关掉球不会中断任务，关掉 DSH 球才会消失。**

当前版本 **1.1.3**。本次更新为**兼容 DSH 0.3.0**：修复 0.3.0 下的入口认证、问答/审批桥接与面板会话联动；历史改动的细目不重复在 README 里，面板「⋯ → 更新日志」按版本列着，发版说明在 GitHub Releases。

![桌面上的球](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/ball.png)

展开后的面板（下面两张是按真实样式渲染的界面示意，对话内容是示例，不是真实会话）：

| 浅色 | 深色（午夜皮肤） |
| --- | --- |
| ![面板](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-light.png) | ![深色面板](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-dark.png) |

## 演示视频

![在小窗里继续那场会话](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/demo.gif)

B 站：[要审批、要回答，都不用切回 DeepSeek Harness 主窗口——一颗超好用的悬浮球让对话浮在桌面](https://b23.tv/A22s9eY)

[<img src="https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/cover.png" width="720" alt="视频封面">](https://b23.tv/A22s9eY)

## 和原版的关系（重要）

这是 [han8421/dsh-desktop-ball](https://github.com/han8421/dsh-desktop-ball) **0.19.0 的 fork**，在原版基础上做外观与交互优化。原版是 MIT 许可，本项目保留其完整版权声明（见 `LICENSE`），并在此声明修改事实。

- 原版作者：**han8421**
- 本 fork 的改动清单见下文「本 fork 改了什么」
- 包名、插件 id、路由前缀、数据目录都改成了 `dsh-whale-ball` / `whale-ball` 系列，**不会覆盖原版**（可以共存，见「已知限制」）

## 系统要求

- **Windows 10 1809 及以上 / Windows 11**（原生部分用 WinForms + WebView2 + PowerShell，其他平台装上去只会报错）
- **WebView2 运行时**（Win11 自带；Win10 若没有，装 [Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)）
- **DSH 0.2.1-rc.2 及以上（已适配 0.3.0）**（`engines.dsh` 约束）

## 安装

装好后球会在 DSH 启动时自动出现，位置会记住。

**方式一：插件市场**（上架后）
在 DSH 里打开 插件 → 发现，搜索「鲸尾悬浮球」或 `dsh-whale-ball`。

**方式二：手动装包**

```powershell
# 在 DSH 的 profile 目录里装（路径按你的实际 profile 调整）
cd "$env:USERPROFILE\.dsh\profiles\desktop"
npm install dsh-whale-ball
```

然后在同一个目录的 `package.json` 里，把 `dsh-whale-ball` 加进 `dsh.profile.bundles` 数组，重启 DSH。

**方式三：从源码**

```powershell
git clone https://github.com/JacobYixi/dsh-whale-ball.git
cd "$env:USERPROFILE\.dsh\profiles\desktop"
npm link C:\path\to\dsh-whale-ball      # 或 npm install C:\path\to\dsh-whale-ball
```

同样要把 `dsh-whale-ball` 加进该目录 `package.json` 的 `dsh.profile.bundles`，重启 DSH。

## 用起来是什么样

- **点一下展开、再点一下收起**（原版是双击才收起）
- **拖到屏幕边缘会藏一半**，只露半个球；鼠标移开也不弹开，点一下才展开
- **悬停看余额**：一张小卡片，鼠标旁边弹出；专注计时中会多一行「专注剩余」
- **右键球**：打开/关闭悬浮球面板、专注、截图翻译、截图提问、退出（自绘菜单，跟随深浅色）
- **「⋯」菜单**：主题、颜色模式、新对话、历史对话、关于与更新日志、检查更新、关闭窗口
- **外观设置就在面板里**：主题皮肤、颜色模式、球图标与大小、聊天背景、助手名称，改完点「应用」
- **专注**：标题栏时钟图标进入番茄钟，和 DSH 里那个是同一口钟；计时中球外圈有一圈进度弧
- **审批气泡**：DSH 要授权时，球旁直接弹「拒绝 / 批准（仅这一次）」，不用切回主窗口
- **问答气泡**：助手用 `ask_user_question` 提问时，球旁弹出问题、选项和多行输入框，可以直接在球上答
- **截图翻译 / 截图提问**：右键 → 拖选一个区域 → 图片以**附件条**出现在输入框上方，自己决定发不发
- **主窗口 ↔ 球双向切换**：主窗口右上角「缩小到球」，面板里「展开到主窗口」，会话跟着走
- **工作区选择器**：新建对话前先选建在哪个工作区；已经聊过的工作区不会再被切换，避免会话"跑"到别的目录
- **历史对话**里点会话直接切过去，左上角 `‹` 回到上一级
- **已归档（在 DSH 里删掉）的会话不会出现在列表里**

## 快捷键与手势

球上（Windows 桌面）：

| 操作 | 效果 |
| --- | --- |
| 左键单击 | 展开 / 收起面板 |
| 按住左键拖动 | 移动球；拖到屏幕边缘会藏一半 |
| 悬停 | 在鼠标旁弹出余额卡片（含专注剩余） |
| 右键 | 自绘菜单：打开/关闭面板、专注、截图翻译、截图提问、退出 |

面板里：

| 操作 | 效果 |
| --- | --- |
| `Enter` | 发送消息 |
| `Shift` + `Enter` | 换行 |
| `Esc` | 逐层关闭：子页面 → 下拉菜单 → 面板 |
| 标题栏 `✎` | 开新对话 |
| 标题栏时钟图标 | 专注（番茄钟） |
| 标题栏 `⋯` | 主题、颜色模式、新对话、历史对话、关于、检查更新、关闭窗口 |
| 历史对话左上角 `‹` | 返回上一级 |
| 提问卡片右上角 `✕` | 跳过这次提问（等同「跳过」，不是单纯收起） |

球上的气泡（审批 / 问答）：

| 操作 | 效果 |
| --- | --- |
| 点选项 | 单选 + 单问题时，点一下即提交 |
| 「提交」 | 提交所选与手写的回答 |
| 「去主窗口回答」/ `Esc` | 跳过，把问题交回 DSH 主窗口 |
| 按住卡片拖动 | 移动气泡位置 |

球本身没有滚轮和中键手势，也没有全局快捷键——不抢系统的键。

## 主题

8 套皮肤，浅色/深色各一套配色，随系统深浅色自动切换；也可以手动锁死。

| | | | |
| --- | --- | --- | --- |
| 玻璃 Glass | 暖砂 Sand | 粗砂 Grit | 雾面 Haze |
| 青竹 Mint | 亚麻 Linen | 樱 Sakura | 午夜 Midnight |

![主题一览](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/skins.png)

- **布纹是真的布纹**：不是贴图，是 CSS 线条画的经纬，缩放到任何 DPI 都不会糊；粗砂/亚麻/暖砂有明显织物感，玻璃/青竹/樱/午夜是干净的
- **颗粒**：每套皮肤有自己的噪点强度，深色模式自动关掉布纹只留颗粒
- **自定义**：选「+」自己定底色和强调色，颗粒细/中/粗三档（颗粒和布纹是一个旋钮，一起调）
- **颜色模式**：跟随系统 / 浅色 / 深色 三档，深色皮肤（午夜）在任何模式下都保持深色

深色主题下的面板与菜单：

![深色](https://raw.githubusercontent.com/JacobYixi/dsh-whale-ball/main/screenshots/panel-dark.png)

## 本 fork 改了什么

相对原版 0.19.0，改的都是外观与交互，**没有改动 DSH 本身**：

**球体**
- 图标换成鲸尾（矢量，深浅色各一版，跟随系统主题）
- 尺寸 48 DIP（原版 60），可选 44–84
- 点一下展开/再点一下收起；拖到边缘藏一半
- 位置按「相对屏幕比例 + 屏幕标识」记住，换显示器不会跑丢
- 被 Win+D 等操作藏掉后会自动回来（看门狗）

**外观层**（原版没有）
- 8 套主题皮肤 + 自定义配色，含真实布纹与颗粒
- 跟随系统 / 浅色 / 深色 三档颜色模式
- 外观设置整页搬进球面板（原版的 DSH 设置页标签已删除）
- 面板默认 432×628 DIP，可自由缩放，最小 340×420
- 余额卡片改为鼠标旁弹出（原版贴边时会被挡在屏幕外），并显示专注剩余

**专注 / 番茄钟**
- 球里带一个番茄钟视图，和 DSH 侧的番茄钟插件共用同一个计时器（`dsh-ladybug-yoyo-pomodoro` 的宿主计时）
- 球外圈按剩余时间画进度弧，结束时闪一下
- 未安装该插件时不显示入口，也不报错

**审批与问答**（原版没有）
- 审批：宿主真正发起审批（策略为「询问」）时，球旁卡片显示工具、原因、命令与目录，可直接「拒绝 / 批准（仅这一次）」；主窗口同时保留审批卡，谁先答算谁。球上并发审批排队显示；120 秒未答则继续等主窗口；主窗口先答会收起球卡。
- 问答：问答卡由球面板内的 DSH 原生问答视图渲染；面板开着且是同一会话时直接显示，面板关着且是同一会话时球旁通知「点一下打开面板」，在别的会话时通知「请到主窗口回答」，点击只聚焦主窗口、不切换面板会话（切换会取消待答问题）。主窗口答完或跳过会收起通知气泡。

**截图**
- 右键 → 截图翻译 / 截图提问 → 拖选区域
- 截图以附件条形式进入输入框，**绝不自动发送**
- 翻译会进一个专用的「截图翻译」会话，提问留在当前会话

**主窗口 ↔ 球**
- 主窗口右上角「缩小到球」：面板弹出、主窗口最小化
- 面板里「展开到主窗口」：面板收起、主窗口回来，并切到你离开时的会话

**会话**
- 历史对话列表直接读 DSH 的会话清单，不再只列本面板见过的会话
- 对话可以一直往上翻：列表顶部会提示还有更早的消息，滚动到顶后自动继续加载，直到对话的第一条
- 隐藏已归档会话；点到已删除会话会提示并从列表移除
- 删除了「清除聊天记录」按钮——它原本只清本地数组，容易让人误以为删掉了会话

**权限**
- 权限菜单增加「自动审查」项，配合 `@deepseek-ai/dsh-experimental-auto-review` 使用
- 修正权限按钮上的文案错位（选了「自动审查」却显示「完全权限」）

**维护**
- 面板内「检查更新」：手动、只升不降；失败时直连 GitHub API
- 更新日志做成整页，关于页只留一句话、版本与署名

**细节**
- 窗口默认不置顶
- 面板磨砂质感、深浅色变量上提到整层，避免弹层文字发黑
- 多语言补齐中英文新条目
- 临时文件泄漏修复（每秒写盘的 `.tmp` 与余额请求残留）

## 升级

- 面板「⋯ → 检查更新」：手动查 GitHub Releases，只升不降；失败会直连 GitHub API 再试一次
- 或者照安装方式二重跑一次 `npm install dsh-whale-ball@latest`，重启 DSH

## 卸载

```powershell
cd "$env:USERPROFILE\.dsh\profiles\desktop"
npm uninstall dsh-whale-ball
```

再从 `dsh.profile.bundles` 里删掉 `dsh-whale-ball`，重启 DSH。数据目录 `%LOCALAPPDATA%\dsh-whale-ball`（位置、主题、偏好）不会自动删，要清干净就手动删掉它。

## 常见问题

**装完没看到球？** 先确认 DSH 版本在 `0.2.1-rc.2 ~ 0.3.0` 之间（`engines.dsh`），再看 `%LOCALAPPDATA%\dsh-whale-ball\ball.log` 最后几行；多数是 WebView2 缺失。

**球不见了 / 被 Win+D 藏掉？** 有看门狗，约 1 秒内自己回来；如果球被任务管理器结束了，只有重启 DSH 才会重新拉起。

**装了两个球？** 你可能同时启用了原版 `dsh-desktop-ball`。两者可以共存但没必要，只留一个。

**点开面板是空白或纯 DSH 界面？** 说明球的客户端脚本没注入成功，看 `ball.log` 里 `chat nav success` 那一行；通常是 DSH 版本超出约束。

**Esc 要按两次才关掉？** 面板是逐层关闭的：子页面 → 下拉菜单 → 面板。这是设计，不是 bug。

**番茄钟不显示？** 需要额外装 `dsh-ladybug-yoyo-pomodoro`；没装时入口不出现，也不报错。

## 已知限制

- 提问卡由 DSH 自己渲染：同一个提问只会被一个客户端「领取」。主窗口先领到时，面板里那张是**只读**的，按卡上的提示去主窗口回答即可。
- 已答过的提问卡偶尔会短暂残留，**点一下就能关掉**；球端不做自动清理。

- **只在 Windows 上工作**，其他平台装上去会报错
- **面板不是真透明毛玻璃**：WinForms + WebView2 是 HWND 宿主模式，宿主窗口做不到「透出桌面再模糊」；这里是模拟的磨砂质感
- **可以和原版 `dsh-desktop-ball` 共存**（包名、插件 id、路由、数据目录、互斥量、全局键都已隔离），但同一时间建议只启用一个：会看到两个球，`Esc` 会被两个面板各收一次
- 球的进程由 DSH 启动时拉起；球被手动结束后，只有重启 DSH 才会重新出现
- **番茄钟固定 25 分钟**（计时器在番茄钟插件里，本项目不做 45/60 分钟与长休息）
- 一次提问**超过 4 个问题**时不弹球气泡，只在面板里显示
- 会话交接是单向一次的：在球里再切到别的会话，主窗口不会跟着换
- **宿主重启后，重启前弹出的问答卡一律作废**：重启时会把遗留的 `question.json` 直接清掉（按 `host-boot.json` 的时间戳判断，球重启不触发），球上不再显示可点状态——那张卡对应的提问进程已经不在了，答案无处可交，留着只会「点了没反应」。审批不受影响（按 `callId` 解析 pending）。

## 从源码跑

不需要构建步骤：`index.js` 是宿主半边，`client.js` 是界面半边，原生部分由 `native\ball.ps1` 在运行时用 PowerShell 拉起。

```powershell
node --check index.js
node --check client.js
```

## 许可与致谢

MIT。原版版权声明为「dsh-desktop-ball contributors」（作者 [han8421](https://github.com/han8421)）；本项目的改动与维护由 [@JacobYixi](https://github.com/JacobYixi) 署名，本项目在其基础上修改，详见 `LICENSE`。

鲸尾图标为本项目自绘的原创矢量；DSH 官方鲸鱼标志不属于本项目。

### 素材与许可明细

| 内容 | 来源与许可 |
| --- | --- |
| 代码 | MIT（见 `LICENSE`）；上游 [han8421/dsh-desktop-ball](https://github.com/han8421/dsh-desktop-ball) 0.19.0 同为 MIT |
| 鲸尾图标 | 本项目自绘矢量，`native/theme/*.png` 由同一矢量导出 |
| README 截图 / GIF | 由本项目演示片切取，转载无需授权，注明出处即可 |
| 演示片画面 | 代码重绘（Canvas / Remotion），未使用任何截图或第三方影像 |
| 演示片 BGM | **本项目自制合成**，无第三方采样，可商用 |
| 演示片字体 | HarmonyOS Sans SC / Noto Sans SC / Outfit / IBM Plex Mono / JetBrains Mono，均依 SIL OFL 1.1 使用 |
| 商标 | 「DeepSeek」「DeepSeek Harness」为其权利人商标；本插件与 DeepSeek 官方无隶属关系 |
