# 自主设计与架构决策记录 (`DECISIONS.md`)

> 本文档记录本次 **Clash Verge Rev (ProxyDeck) UI 与交互彻底重构** 过程中所有自主作出的架构、交互与工程决策，包含背景、决策内容、理由、被否决的替代方案及影响范围。

---

## `DEC-01`：废除左侧固定导航栏，采用「顶部水平导航指挥栏 (52px) + 全画幅舞台 + 底部控制遥测坞 (36px)」

- **背景**：当前工作台在 `44px` 顶栏之外还固定占据了左侧 `208px` 导航栏与页内 `54px` 标题栏，在 `1024px–1280px` 常见桌面窗口下，12 列连接表、分栏代理网格、双栏规则工作台与设置中心横向空间明显受限。
- **决策**：采用 **Aero Console** 三层水平壳层：顶部 52px 水平指令导航栏承载窗口控制、品牌徽标、7 路由水平标签（保留动态计数、拖拽重排、右键菜单与紧凑图标模式）、`⌘K` Omni-Palette、更新与全局外观；底部 36px 控制坞承载保护控制、代理模式、Core/Profile 锚点与速率波形弹层；中间全画幅舞台让 7 大工作台获得完整横向空间。
- **理由**：彻底改变信息架构与空间分配，将横向可视宽度提升 `+208px`，同时保留 `verge.menu_order`、`verge.collapse_navbar`、`verge.menu_icon` 全部用户偏好契约。
- **替代方案（已否决）**：保留左侧栏仅微调圆角/间距（属于“换肤”，无法解决横向挤压与空间结构问题）。
- **影响范围**：`src/pages/_layout.tsx`、`src/components/layout/console-*`、`src/styles/console-*`。

---

## `DEC-02`：将系统代理与 TUN 开关从 Popover 解放为底部控制坞「双直连 1-Click 开关胶囊」

- **背景**：在旧版 `WorkbenchTopBar` 中，System Proxy 与 TUN Mode 被折叠在左上角单个保护胶囊的 `<Popover>` 内，用户无法一眼同时看清两者状态，且每次切换都需要 2 次点击。
- **决策**：在底部 36px `ConsoleStatusDock` 左侧直接并列常驻 **系统代理开关胶囊** 与 **TUN 模式开关胶囊**，右侧紧邻 **`Rule | Global | Direct`** 模式切换器，中间显示 `Core 运行态 · 当前订阅 · :混合端口`。
- **理由**：代理软件最高频的三个控制项（系统代理、TUN、路由模式）从“二级弹窗寻路”变成“全局 1 步直达”，同时保留 `NotRunning` 报错拦截与 `SysproxyPrivilegeDialog` 提权引导，零冗余堆叠。
- **替代方案（已否决）**：在 Home 页重新复制一套开关卡片（违反入口唯一性，制造多处同步视觉噪音）。
- **影响范围**：`src/components/layout/console-status-dock.tsx`。

---

## `DEC-03`：保留双轨回滚机制（Git Tag/Branch + 运行时 `cv-ui-shell-mode` 壳层切换）

- **背景**：铁律 5 要求「开工前先打 tag 或开分支，旧 UI 实现不要一次性删光，保证随时能退回原状」。
- **决策**：
  1. Git 层：创建 Annotated Tag `backup/pre-ui-redesign` 锁定原始基线 `8bb9e9fd`，并在独立分支 `feat/ui-redesign-console` 开发。
  2. 运行时层：在 `src/ui/console/ui-shell-mode.ts` 实现 `cv-ui-shell-mode`（默认 `'console'`，可一键切为 `'legacy'`），保留 `WorkbenchTopBar` / `WorkbenchRail` / `WorkbenchCommandPalette` / `WorkbenchDrawer` / `SegmentedControl` / `StatusPill` 并让 `BasePage`、`BaseDialog`、`_layout.tsx` 与抽屉组件随壳层模式无缝切换。在两套顶栏均放置轻量的「壳层切换」按钮，保证可双向回滚；同时按页面模块完成替换后移除不再被任何页面引用的中间旧壳层封装（`inline-alert.tsx` / `section-card.tsx` / `split-workbench.tsx`），以满足 `knip` 零死代码门禁（完整旧 UI 仍可通过 `backup/pre-ui-redesign` Tag 秒级回滚）。
- **替代方案（已否决）**：直接删除 `workbench-*` 组件（无法实现运行时秒级回退对照）。
- **影响范围**：`src/ui/console/ui-shell-mode.ts`、`src/pages/_layout.tsx`、`src/components/base/*`、`src/components/layout/workbench-topbar.tsx`。

---

## `DEC-04`：全新「Warm Alabaster / Obsidian Graphite + Teal & Amber」仪表盘视觉体系

- **背景**：旧版沿用标准冷灰蓝 `#2563EB` + `#F3F5F8` 通用配色，各模块层叠对比度偏均质化。
- **决策**：建立全新的 `--cs-*` Token 体系（`src/styles/console-tokens.scss`）：浅色采用温润雪花石膏底 `#F6F6F3` + 纯白精细 1px 发丝边框卡面 `#FFFFFF`，深色采用黑曜石石墨 `#0E1014` + `#171B22`；默认主题主色升级为沉稳精确的青碧 `#0D9488`（暗 `#14B8A6`）与琥珀 `#D97706`（暗 `#F59E0B`）。同时让 `--cs-accent` 继承 `var(--primary-main)`，确保用户在 `ThemeViewer` 中自定义调色板时新系统 100% 尊重用户配置。
- **影响范围**：`src/styles/console-tokens.scss`、`src/styles/tokens.scss`、`src/pages/_theme.tsx`、`src/pages/_layout/hooks/use-custom-theme.ts`、`src/index.html`。

---

## `DEC-05`：将 `⌘K` 升级为「Omni-Palette」并打通 `SettingsPage` 深链定位

- **背景**：旧版 `WorkbenchCommandPalette` 仅能跳转 7 个页面和重启内核，用户想改 DNS、WebDAV 备份或 TUN MTU 时，必须先跳转 `/settings` 再在页面里二次搜索。
- **决策**：打造 `ConsoleOmniPalette`，整合 3 大指令组：1) 7 个路由；2) 6 项高频运行控制（Restart Core、Sysproxy、TUN、Rule/Global/Direct、主题切换、轻量模式）；3) 全量 OS 过滤后的 `settingsCatalog` 条目。选中任意设置项后，通过 `navigate('/settings', { state: { section, locateEntryId } })` 直达目标分类并自动打开对应子抽屉及高亮焦点。
- **替代方案（已否决）**：把设置表单直接嵌进 `⌘K` 弹窗内（会破坏 `GuardState` / `SettingsSearchContext` 与各子面板生命周期）。
- **影响范围**：`src/components/layout/console-omni-palette.tsx`、`src/pages/settings.tsx`、`src/components/setting/settings-search.tsx`。

---

## `DEC-06`：严格保留 `SettingsSearch` DOM 契约以确保穿透定位 100% 生效

- **背景**：`SettingsSearch` 依赖 `.base-container > section` 获取滚动容器，并依赖 `[role="dialog"]`、`[data-settings-dialog]`、`[data-search-ready]`、`[data-setting-target]` 进行 `MutationObserver` 异步等待与聚焦高亮。
- **决策**：`ConsolePageShell` 保留 `.base-container` 与 `<section>` DOM 层级；`ConsoleSheet` 在 `overlay` 模式下精确输出 `role="dialog"`、`aria-modal="true"`、`data-settings-dialog={dialogId}`、`data-search-ready={String(searchReady)}`；`SettingsPage` 保持 4 个分区始终挂载（通过 `display: none` 切换）。
- **影响范围**：`src/ui/console/console-page-shell.tsx`、`src/ui/console/console-sheet.tsx`、`src/pages/settings.tsx`。

---

## `DEC-07`：零 i18n 破坏原则（严格兼容 14 语言门禁）

- **背景**：`pnpm i18n:check` 会扫描全量 14 个语言包（`en/zh/zhtw/ru/fa/tt/id/ar/ko/tr/de/es/jp/pt`）与 AST 引用，任何残留未使用 key 或单语言缺 key 都会破坏校验，且项目严格约束不得遗漏任意语种。
- **决策**：新 UI 所有可见文案优先复用现有 1052 条已校对 `TranslationKey`；对于必须补充的新提示（若有），同步补齐全部 14 个 locale JSON 并运行 `pnpm i18n:types && pnpm i18n:check` 验证 `unused=0, missing=0, extra=0`。
- **影响范围**：`src/` 下全部重构组件与 `src/locales/*`。

---

## `DEC-08`：Home 页重构为「订阅状态丝带 + 非对称双栏驾驶舱」

- **背景**：旧版 Home 页为三排均分 Grid，信息密度分布失衡。
- **决策**：将 `HomeProfileCard` 改造为顶部全宽横向订阅丝带；下方重构为 `1.55fr : 1fr` 非对称双栏（左栏：KPI 条 + 流量图 + IP & 测速；右栏：当前代理选择器 + Tab 化诊断面板）。当某一栏内的卡片被用户通过 `home_cards` 全部关闭时，剩余栏自动铺满全宽。
- **影响范围**：`src/pages/home.tsx`、`src/components/home/*`。

---

## `DEC-09`：通过 `BaseDialog` 桥梁统一将 19 组设置抽屉路由到 `ConsoleSheet`

- **背景**：`src/components/setting/mods/` 下 19 个设置子面板均通过 `<BaseDialog presentation="drawer">` 渲染。
- **决策**：在 `BaseDialog` 内按 `useUiShellMode()` 自动切换 `ConsoleSheet`（Console 模式）或 `WorkbenchDrawer`（Legacy 模式），无需复制或破坏 19 个子面板复杂的表单状态与业务校验逻辑。
- **影响范围**：`src/components/base/base-dialog.tsx`。

---

## `DEC-10`：Logs 页内核级别胶囊支持深链直达 Clash `Log Level`

- **背景**：Logs 页的内核级别状态胶囊仅简单 `navigate('/settings')`，用户到达设置页后默认落在 `system` 分区，仍需手动切去 `clash`。
- **决策**：点击 Logs 页内核级别 `ConsoleBadge` 时携带 `{ state: { section: 'clash', locateEntryId: 'settings.sections.clash.form.fields.logLevel' } }` 跳转 `/settings`，一步直达并高亮 `Log Level` 选择框。
- **影响范围**：`src/pages/logs.tsx`、`src/pages/settings.tsx`。

---

## `DEC-11`：`ProfileMore`（Merge / Script）显性化与肌肉记忆双保留

- **背景**：`ProfileMore` 仅响应卡片双击或右键打开编辑器，新用户较难发现入口。
- **决策**：在 `ProfileMore` 保留 `onDoubleClick` 与右键上下文菜单（`Edit File` / `Open File`）的前提下，在卡片操作区补充显式编辑图标按钮（阻止冒泡不冲突双击），提升可发现性。
- **影响范围**：`src/components/profile/profile-more.tsx`。

---

## `DEC-12`：关键阻断弹窗与全屏代码编辑器坚持居中模态承载

- **背景**：部分场景（服务迁移强制修复、系统代理提权、批量/单条删除确认、链式代理风险确认、DNS 保护确认、全屏 Monaco 编辑器、更新下载进度弹窗）需要强阻断或最大可视宽度。
- **决策**：上述场景保留居中模态形态，不强行塞入窄抽屉中（符合铁律 6「拿不准就保留」）。
- **影响范围**：`ServiceMigrationDialog`、`SysproxyPrivilegeDialog`、`EditorViewer`、`RulesEditorViewer`、`ProxiesEditorViewer`、`GroupsEditorViewer`、`UpdateViewer`、各类确认 `BaseDialog`。

---

## `DEC-13`：品牌重命名为 ClashFlow 并重构应用与托盘图标体系（兼容保留内部包 ID）

- **背景**：完成 Aero Console（Warm Alabaster / Obsidian Graphite + Teal & Amber）交互与视觉体系重构后，原有的蓝色 `ProxyDeck` 品牌标识与图标视觉已不再匹配全新控制台语言。
- **决策**：
  1. 全面切换用户可见应用名称为 **ClashFlow**（网页标题 `index.html`、顶栏 `BrandWordmark`、Tauri `productName`/`publisher`/`description`、macOS/Windows/Linux 窗口标题与托盘 Tooltip）。
  2. 以全新 SVG 母版重建 **ClashFlow** 视觉图标系统（深黑曜石-青碧渐变圆角底板 + 暖雪花白开放 `C` 环 + 琥珀核心路由节点 + 青碧前向分流箭头），同步生成全套桌面端 PNG、`icon.icns`、`icon.ico` 及 8 个单色/彩色系统托盘状态图标（空闲 / SysProxy 圆点 / TUN 菱形，22px 依然清晰可辨）。
  3. **数据兼容保护**：刻意保留内部 Bundle/存储标识符 `com.proxydeck.desktop`（`APP_ID`、`BACKUP_DIR` 与 deep-link `schemes`）不变，确保既有用户的配置目录、订阅缓存、本地备份与系统服务注册表平滑继承，零迁移风险。
- **影响范围**：`src/index.html`、`src/ui/assets/brand-mark.svg`、`src/ui/icons/brand-icons.tsx`、`src-tauri/tauri.conf.json`、`src-tauri/tauri.macos.conf.json`、`src-tauri/src/lib.rs`、`src-tauri/src/utils/resolve/window.rs`、`src-tauri/src/core/tray/mod.rs`、`src-tauri/icons/*`。
