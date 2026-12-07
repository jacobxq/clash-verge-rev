# 全量功能 → 新 UI 映射矩阵 (`PARITY_MATRIX.md`)

> **Phase 1 契约映射表（0 空缺、0 "待定"）** — 本表将 [FUNCTION_INVENTORY.md](file:///Volumes/sandisk/tool/clash-verge-rev/FUNCTION_INVENTORY.md) 中的全部 **159 项功能契约** 逐一映射到 **Aero Console** 新架构的页面、组件入口与交互模式。
> 状态流转：`Planned`（Phase 1）→ `Implemented`（Phase 3 每模块完成即更新）→ `Verified`（Phase 4 逐项验收通过）。

---

## 模块 A：全局外壳、启动、导航、主题、通知与全局弹窗 (`SHL-01` ~ `SHL-22`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `SHL-01` | 启动遮罩与主题就绪占位 | 全局根层 (`index.html` + `_layout.tsx`) | `#initial-loading-overlay` + `Layout` 占位容器 | 保持启动遮罩及 `useLoadingOverlay`，同步初始背景色为新主题底色 `#F6F6F3`/`#0E1014` | Verified |
| `SHL-02` | 应用异步引导与 WS 清理 | 全局入口 (`main.tsx`) | `bootstrap()` + `MihomoWebSocket.cleanupAll()` | 100% 保留原有引导链路、Polyfill 与 WS 清理 | Verified |
| `SHL-03` | 禁用 WebView 默认快捷键 | 全局 (`disable-webview-shortcuts.ts`) | `document` `keydown` 拦截 | 原行为保留（`Cmd/Ctrl+K` 不被拦截） | Verified |
| `SHL-04` | Windows 全局右键抑制 | 全局根容器 (`_layout.tsx`) | `<Paper onContextMenu>` | 仅 Windows 生效，保留子组件 `stopPropagation()` 例外 | Verified |
| `SHL-05` | 窗口控制与无边框拖拽 | 顶部指挥栏 (`ConsoleTopNav`) | `<WindowControls />` + `data-tauri-drag-region="true"` | `decorated === false` 时 macOS 居左、Win/Linux 居右；Linux 根容器保留 10px 圆角 | Verified |
| `SHL-06` | Linux 8 向窗口缩放手柄 | 全局根层 (`_layout.tsx`) | `<WindowResizeHandles />` | 仅 `OS === 'linux' && decorated === false && !maximized` 渲染 | Verified |
| `SHL-07` | 7 路由分发与错误边界 | 主工作台舞台 (`_layout.tsx` / `_routers.tsx`) | `<BaseErrorBoundary>` + `.cv-route-stage` + `<Outlet />` | 保持 7 路由及 `verge.start_page` 启动跳转 | Verified |
| `SHL-08` | 更新胶囊、主题切换与轻量模式 | 顶部指挥栏右侧 (`ConsoleTopNav`) | `<UpdateButton />` + Theme `IconButton` + Lightweight `IconButton` | 常驻顶栏右侧，与 `UpdateStateProvider`、`entry_lightweight_mode` 绑定 | Verified |
| `SHL-09` | 路由导航、3 种图标样式、折叠态与角标 | 顶部水平导航区 (`ConsoleTopNav`) | 7 路由水平胶囊标签（支持 `verge.menu_icon`、`collapse_navbar` 图标模式与计数角标） | `collapse_navbar` 为 true 时切紧凑图标模式并强制 `disable` 兜底为 `monochrome`；Core/Profile/Port 锚点移至底部 Dock 中央 | Verified |
| `SHL-10` | 导航右键菜单与拖拽重排 | 顶部水平导航区 (`ConsoleTopNav`) | `@dnd-kit/react` 水平 `SortableItem` + 右键 `<Menu>` | 右键提供展开/折叠、解锁/锁定排序、恢复默认排序；读写 `verge.menu_order` | Verified |
| `SHL-11` | 系统代理/TUN 开关与代理模式切换 | 底部实时控制坞 (`ConsoleStatusDock`) | 左侧直连「系统代理」与「TUN」`ConsoleBadge` 开关 + `ConsoleTabs` (`rule\|global\|direct`) | 从 Popover 升级为 1 步直连双开关；完整保留 NotRunning 报错与 `requestService` 提权拦截 | Verified |
| `SHL-12` | 实时速率/内存遥测与波形图弹层 | 底部控制坞右侧 (`ConsoleStatusDock`) | 速率/内存读数按钮 -> 向上 `<Popover>` 承载 `<LayoutTraffic />` | 保留 `pageVisible`、`traffic_graph`、`enable_memory_usage` 门控与点击切换曲线风格 | Verified |
| `SHL-13` | 主题引擎、调色板、背景图与 CSS 注入 | 全局 (`use-custom-theme.ts` / `_theme.tsx`) | `ThemeProvider` + `--primary-*` / `--cs-*` CSS 变量注入 | 默认色升级为 Warm Alabaster/Obsidian + Teal/Amber，完全兼容用户自定义 `theme_setting` 与 `@scope` CSS 注入 | Verified |
| `SHL-14` | Toast 通知队列与右键复制全文 | 全局 (`NoticeManager`) | `<NoticeManager position={verge?.notice_position} />` | 原行为保留（四角位置、右键复制未截断文本、3 类富交互通知） | Verified |
| `SHL-15` | 后端 31 类通知与待处理故障门控 | 全局 (`_layout.tsx` + `notice-handlers.ts`) | `useEventBus` + `usePendingFailures()` | 原行为保留 | Verified |
| `SHL-16` | 服务迁移与异常修复强制弹窗 | 全局 (`ServiceMigrationDialog`) | 不可关闭居中模态框 `<BaseDialog>` | 原行为保留 | Verified |
| `SHL-17` | 系统代理与按需服务安装弹窗 | 全局 (`SysproxyPrivilegeDialog`) | 4 步进度居中模态框 `<BaseDialog>` | 原行为保留 | Verified |
| `SHL-18` | `⌘K` Omni-Palette 与页面/弹窗原语 | 顶栏/全局 (`ConsoleOmniPalette`) & `BasePage`/`BaseDialog` | `<ConsoleOmniPalette />` + `<ConsolePageShell />` + `<ConsoleSheet />` | `⌘K` 升级支持 7 路由 + 快捷动作 + `settingsCatalog` 深链跳转；`BasePage`/`BaseDialog` 随 `useUiShellMode()` 在 Console 与 Legacy 间无缝切换 | Verified |
| `SHL-19` | 通用搜索框与正则匹配器 | 多页面复用 (`BaseSearchBox`) | `<BaseSearchBox />` | 原行为保留（大小写/全词/正则三态 + 非法正则红框校验） | Verified |
| `SHL-20` | 通用开关、空态、加载遮罩与回顶按钮 | 全站复用 (`components/base/` & `ui/console/`) | `Switch` / `BaseEmpty` / `BaseLoadingOverlay` / `ScrollTopButton` / `ConsoleStateView` | 原行为与状态分支全部保留 | Verified |
| `SHL-21` | 双向模式芯片编辑器 | `TunViewer` & `SysproxyViewer` | `<BaseSplitChipEditor />` | 原行为保留 | Verified |
| `SHL-22` | 通用拖拽排序与虚拟列表 | 多模块复用 | `<SortableItem />` / `<VirtualList />` / `<StickyVirtualList />` | 原行为保留 | Verified |

---

## 模块 B：首页（Home）与测速（Test）模块 (`HOM-01` ~ `HOM-24`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `HOM-01` | 首页顶栏快捷操作（手册 / 卡片定制） | `/` 概览驾驶舱页头 | `<ConsolePageShell header>` 内手册与设置图标按钮 | 保留 `openExternalUrl` 与 `HomeSettingsDialog` 打开入口 | Verified |
| `HOM-02` | 首页卡片定制抽屉与自适应网格 | `/` 概览驾驶舱 | `<HomeSettingsDialog>`（改用 `<ConsoleSheet>`）+ 非对称 2 栏网格 | 保留全部 7 项 `home_cards` 显隐控制与 `patchVerge({ home_cards })`，某栏全关时另一栏自动占满 | Verified |
| `HOM-03` | 诊断卡片聚合容器 | `/` 右栏下部 (`DiagnosticsDeck`) | `<DiagnosticsDeck />` 内使用 `<ConsoleTabs variant="underline">` | 单开其一直显、双开切换 `clash \| system`、双关隐藏 | Verified |
| `HOM-04` | 流量统计指标与错误边界 | `/` 左栏上部 (`EnhancedTrafficStats`) | `<ConsoleKpiStrip />`（5–6 项实时指标）+ `ErrorBoundary` `TrafficFallback` | 保留 `enable_memory_usage` 门控、错误重试与刷新页按钮 | Verified |
| `HOM-05` | 实时 Canvas 流量图 — 时间窗口与曲线风格 | `/` 左栏上部 (`EnhancedCanvasTrafficGraph`) | 10m/1m/5m 角标切换 + 点击画布切换 `bezier`/`line` | 保留 Web Worker 与 `verge.traffic_graph` 门控 | Verified |
| `HOM-06` | 实时 Canvas 流量图 — 十字准星、角标与节能 | `/` 左栏上部 (`EnhancedCanvasTrafficGraph`) | rAF 悬浮层 Tooltip + 左下角采样/FPS 诊断角标 | 保留 `pause_render_traffic_stats_on_blur`、`document.hidden` 与 stale 暂停 | Verified |
| `HOM-07` | 当前代理卡片 — 信号、不关下拉测速与排序 | `/` 右栏上部 (`CurrentProxyCard`) | 8 级信号图标 + 不关菜单批量测速 + 3 态排序 + `/proxies` 跳转 | 原行为 100% 保留 | Verified |
| `HOM-08` | 当前代理卡片 — 节点详情横幅与能力标签 | `/` 右栏上部 (`CurrentProxyCard`) | 节点名 + 协议 + 模式 + `UDP/TFO/XUDP/MPTCP/SMUX` + 延迟标签 | 原行为 100% 保留 | Verified |
| `HOM-09` | 当前代理卡片 — 入口代理组选择器 | `/` 右栏上部 (`CurrentProxyCard`) | `ENTRY_SELECT` 下拉（规则计数 + `defaultRoute` + Profile 隔离缓存） | Global/Direct 禁用；保留旧 key 自动迁移 | Verified |
| `HOM-10` | 当前代理卡片 — 多级链式选节点与解除固定 | `/` 右栏上部 (`CurrentProxyCard`) | 递归 `PersistentProxySelect` + 键盘导航 + 点击 `📌` 解除固定 | 原行为 100% 保留 | Verified |
| `HOM-11` | 当前代理卡片 — 后台定时自动测速 | `/` 右栏上部 (`CurrentProxyCard`) | `useEffect` 定时器 (`enable_auto_delay_detection`) | 原行为 100% 保留 | Verified |
| `HOM-12` | 当前订阅卡片 — 概览、跳转与空态引导 | `/` 顶部订阅丝带 (`HomeProfileCard`) | 横向 `ConsoleSurface` 订阅状态丝带（名称/域名/配额进度条/空态 CTA） | 无配置点击跳转 `/profile`；保留无 `extra` / `expire <= 0` 分支 | Verified |
| `HOM-13` | 当前订阅卡片 — 更新胶囊与外链 | `/` 顶部订阅丝带 (`HomeProfileCard`) | 可点击更新时间 `ConsoleBadge` + 可点击标题/来源外链 | 保留 1.5s 旋转动画与 `updateProfile` + `refreshAll` | Verified |
| `HOM-14` | IP 信息卡片 — 探测、遮罩、复制与刷新 | `/` 左栏下部 (`IpInfoCard`) | 国旗/国家 + 遮罩切换 + 复制 IP + 刷新 + 错误重试 | 保留 4 条骨架屏、错误态与 `writeText` 复制 | Verified |
| `HOM-15` | IP 信息卡片 — 四重门控自动刷新 | `/` 左栏下部 (`IpInfoCard`) | 底部 Switch + 300s 倒计时 + `IntersectionObserver` | 保留 4 重门控与 `ip-info-auto-refresh` | Verified |
| `HOM-16` | Clash 信息卡片 | `/` 右栏下部 (`ClashInfoCard`) | 5 项键值对行 + 标题栏内核重启按钮 (`loading={restarting}`) | `!clashConfig` 时保留标题栏重启入口 | Verified |
| `HOM-17` | 系统信息卡片 — 基础信息、自启与跳设置 | `/` 右栏下部 (`SystemInfoCard`) | OS 信息 + 可点击自启胶囊 + 运行模式 + 版本 + 设置按钮 | 原行为 100% 保留 | Verified |
| `HOM-18` | 系统信息卡片 — Sidecar 装服务 & 查更新 | `/` 右栏下部 (`SystemInfoCard`) | Sidecar 下划线文本 & 警告胶囊 + 可点击检查更新 + 5s 自动检查 | 原行为 100% 保留 | Verified |
| `HOM-19` | 测速卡片 — 默认种子、全部测速与新建 | `/` 左栏下部 (`TestCard`) | 标题栏 `NetworkCheck` 全测 + `+` 新建 + 4 默认站点初始化 | 原行为 100% 保留 | Verified |
| `HOM-20` | 测速卡片 — 网格拖拽排序 | `/` 左栏下部 (`TestCard`) | `@dnd-kit/react` 拖拽 + `requestIdleCallback` 落盘 | 原行为 100% 保留 | Verified |
| `HOM-21` | 单个测速项 — 单击测速与 4+1 图标 | `/` 左栏下部 (`TestItem` / `TestBox`) | 单击测速 + 4 种图标格式 + 全局 `emitTestAll` 响应 | 原行为 100% 保留 | Verified |
| `HOM-22` | 单个测速项 — 右键编辑/删除 | `/` 左栏下部 (`TestItem`) | 右键菜单 `Edit` / `Delete` | 原行为 100% 保留 | Verified |
| `HOM-23` | 新建/编辑测速项弹窗 | `/` 左栏下部 (`TestViewer`) | `<BaseDialog>` 表单验证与 500ms 延迟重置 | 原行为 100% 保留 | Verified |
| `HOM-24` | 首页卡片外壳与 Ref 转发 | `/` 全局卡片容器 (`EnhancedCard`) | 适配新 `ConsoleSurface`  hairline 风格并保留 `forwardRef` | 确保 `IpInfoCard` `IntersectionObserver` 正常工作 | Verified |

---

## 模块 C：代理节点（Proxies）与链式代理模块 (`PRX-01` ~ `PRX-19`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `PRX-01` | 代理模式切换 (`Rule/Global/Direct`) | `/proxies` 页头 | `<ConsoleTabs size="xs">` + 未知模式自动纠偏 | 同步更新底层 `patchClashMode` 与底部 Dock | Verified |
| `PRX-02` | 分栏视图 vs 经典列表切换 | `/proxies` 页头 | `<ConsoleTabs size="xs">` (`split \| list`) | 仅 `!isChainMode && curMode === 'rule'` 可见；持久化 `clash-verge-proxy-layout-mode` | Verified |
| `PRX-03` | 链式代理模式开关与确认弹窗 | `/proxies` 页头 | 链式切换按钮 + `<BaseDialog>` 警告确认 | 退出调用 `updateProxyChainConfigInRuntime(null)`，失败中止 | Verified |
| `PRX-04` | 前置状态机与空态引导 | `/proxies` 主区 (`ProxyEmptyState`) | `direct` / `loading` / `no-subscriptions` / `inactive-subscription` / `core-unavailable` / `no-proxy-info` | 保留全部 4 原因及 3 个恢复按钮 | Verified |
| `PRX-05` | 分栏视图 (`ProxySplitView`) | `/proxies` 主区 | 左侧 240px 组目录（窄屏横向条）+ 右侧粘性控制条（`ConsoleTabs` 排序、`BaseSearchBox`、自定义 URL、测速）+ 虚拟化节点网格 | 保留组图标缓存、`isValidUrl` 警告自动开输入框、`VirtualList` 列计算 | Verified |
| `PRX-06` | 经典列表/网格与多列布局 | `/proxies` 主区 (`NormalProxyGroups`) | `StickyVirtualList` + `ProxyRender` + `proxy-scroll-positions` 记忆 | 保留 5 种行类型、Rule 兜底 `[global]` 与 Global 子组自动追加 | Verified |
| `PRX-07` | 代理组头左右区块拖拽互换 | `/proxies` 经典视图 (`ProxyGroupHeaderBlock`) | `@dnd-kit/react` 组头左右拖拽交换 | 读写 `verge.proxy_group_tools_position` | Verified |
| `PRX-08` | 悬浮代理组快速导航器 | `/proxies` 经典视图 (`ProxyGroupNavigator`) | 右侧垂直索引条（点击 + 悬停/聚焦跳转） | 保留 `enable_hover_jump_navigator` 与延迟配置 | Verified |
| `PRX-09` | 组头部状态持久化 | `/proxies` (`useHeadStateNew`) | `localStorage['proxy-head-state']` | 按 Profile 隔离读写，原契约不变 | Verified |
| `PRX-10` | 组级工具栏操作 | `/proxies` (`ProxyGroupTools` / `ProxyHead`) | 定位、全组测速、排序、自定义 URL、详情开关、600ms 防抖过滤 | 原行为全部保留 | Verified |
| `PRX-11` | 高级过滤语法与 5 级延迟排序 | `/proxies` (`use-filter-sort.ts`) | 支持 `delay[=<>]...` / `type=...` / 正则及 5 级延迟排序 | 原引擎逻辑零改动 | Verified |
| `PRX-12` | 节点切换、组权限、`📌` 固定与能力徽章 | `/proxies` (`ProxyItem` / `ProxyItemMini`) | 点击选节点、点已固定解除固定、`unresolved` 禁用 | 原行为全部保留 | Verified |
| `PRX-13` | 单节点与全组延迟测试引擎 | `/proxies` (`DelayManager`) | 单击延迟/悬停测速 + 全组并发测速 | 原 `DelayManager` 逻辑零改动 | Verified |
| `PRX-14` | 代理集合管理抽屉 (`ProviderButton`) | `/proxies` 页头 | 按钮打开 `<ConsoleSheet>`（console 模式）/ `<WorkbenchDrawer>`（legacy 模式） | 保留无 Provider 隐藏、`unavailable` 警告禁用、单条/全部更新 | Verified |
| `PRX-15` | 链式代理左侧选择与组切换 | `/proxies` 链式模式 (`ProxyGroupsChain`) | 来源组下拉 + 节点点击追加 + 重复节点 3s Snackbar 警告 | 原行为全部保留 | Verified |
| `PRX-16` | 链式代理右侧拖拽重排与清空 | `/proxies` 链式模式 (`ProxyChain`) | `@dnd-kit/react` 排序 + Entry/Exit 角色徽标 + 单删/清空/关闭 | 原行为全部保留 | Verified |
| `PRX-17` | 链式代理连接、断开与内联告警 | `/proxies` 链式模式 (`ProxyChain`) | `<ConsoleBanner severity="error">` 内联提示 + 连接/断开（无条件 `closeAllConnections`） | 保留全部校验禁用态与错误信息 | Verified |
| `PRX-18` | `ProxyGroupHeader` 与 `ProxyEmptyRow` | `/proxies` (`proxy-render.tsx`) | 吸顶组头与组内空态 | 原行为保留 | Verified |
| `PRX-19` | 刷新后节点重绑定工具集 | `/proxies` (`types/proxy-view.ts`) | `rebindNode` / `rebindMemberOccurrence` | 原契约零改动 | Verified |

---

## 模块 D：配置订阅（Profiles）与编辑器体系 (`PRF-01` ~ `PRF-24`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `PRF-01` | URL 订阅导入栏 | `/profile` 统一导入工具条 | URL 输入框（粘贴/清空/IME Enter）+ `Import` + `.yaml/.yml` 徽标 | 保留 `legacy tls` 短路、`self_proxy: true` 自动重试与 `performRobustRefresh` | Verified |
| `PRF-02` | 窗口级 `.yaml`/`.yml` 拖拽导入 | `/profile` 全页监听 | Tauri `onDragDropEvent('drop')` | 原行为保留 | Verified |
| `PRF-03` | Deep-link `location.state.current` 自动激活 | `/profile` 路由生命周期 | `useLocation().state?.current` 静默激活 | 原行为保留 | Verified |
| `PRF-04` | 顶部操作：新建配置 (`New`) | `/profile` 导入工具条 | `New` 按钮 -> `ProfileViewer` | 原行为保留 | Verified |
| `PRF-05` | 全部更新远程订阅 (`Update All`) | `/profile` 页头动作区 | `Update All` 按钮（8 并发池 + 2s 节流） | 原行为保留 | Verified |
| `PRF-06` | 查看只读运行时配置 (`ConfigViewer`) | `/profile` 页头动作区 | `Runtime Config` 按钮 -> `ConfigViewer` | 原行为保留 | Verified |
| `PRF-07` | 重新激活当前配置 (`Reactivate`) | `/profile` 页头动作区 | `Reactivate` 按钮 -> `enhanceProfiles()` | 原行为保留 | Verified |
| `PRF-08` | 故障检测与紧急刷新 | `/profile` 页头动作区 | 条件显隐脉冲按钮（`error \|\| isStale`） | 原行为保留 | Verified |
| `PRF-09` | 批量选择与批量删除确认 | `/profile` 页头变形栏 + 卡片复选框 | 三态全选、删除按钮（打开 `<BaseDialog>` 二次确认含计数）、Done | 原行为保留 | Verified |
| `PRF-10` | 单击/右键激活与串行队列 | `/profile` 卡片与检视器 | `activateProfile` 最新意图覆盖队列 + 400ms 延迟遮罩 + `closeAllConnections` | 原行为保留 | Verified |
| `PRF-11` | 卡片手柄拖拽排序 | `/profile` 网格 (`ProfileItem`) | `@dnd-kit/react` 手柄拖拽 + `reorderProfile` | 失败递增 `profileDndRevision` 回滚 | Verified |
| `PRF-12` | 卡片信息展示 | `/profile` 网格 (`ProfileItem`) | 脉冲活点、域名/local file、流量进度条（90%红/75%橙）、动态相对时间 | 原行为保留 | Verified |
| `PRF-13` | 点击更新时间切换下次自动更新 | `/profile` 卡片 & `ProfileInspector` | `<StatusPill>` / `<ConsoleBadge>` 点击切换 + `verge://timer-updated` 同步 | 保留全部 5 种状态文案 | Verified |
| `PRF-14` | 快捷刷新、单删确认与右侧检视器 | `/profile` (`ConsoleMasterDetail` + `ProfileInspector`) | `<ConsoleMasterDetail>` 停靠/滑入 `<ProfileInspector />`（分组平铺 14 项动作）+ 卡片刷新 & 删除弹窗 | 宽屏停靠、窄屏覆盖；14 项按钮状态与卡片右键菜单严格同步 | Verified |
| `PRF-15` | 14 项右键/更多菜单与二维码分享 | `/profile` (`ProfileItem` + `QrViewer`) | 右键菜单 & `MoreVert` 14 项 + `<QrViewer />` | 原行为保留 | Verified |
| `PRF-16` | 新建/编辑配置元数据 (`ProfileViewer`) | `/profile` 弹窗 (`ProfileViewer`) | `<BaseDialog>` 表单（`remote`/`local`、`FileInput`、代理重试与恢复偏好） | 原行为保留 | Verified |
| `PRF-17` | 通用代码编辑器 (`EditorViewer`) | `/profile` & `/settings` 模态层 | Monaco 全屏模态编辑器（粘贴/格式化/最大化/重置默认/脏检查/`EnhanceHint`） | 保持居中大模态不挤压代码编辑体验 | Verified |
| `PRF-18` | 规则可视化 + 高级双模式编辑器 | `/profile` 模态层 (`RulesEditorViewer`) | 33 规则类型、动态补全、`no-resolve`、`Prepend/Append`、拖拽/撤销/YAML 切换 | 原行为保留 | Verified |
| `PRF-19` | 节点可视化 + 高级双模式编辑器 | `/profile` 模态层 (`ProxiesEditorViewer`) | 50 行分片异步解析、`uri-parser`、拖拽/撤销/YAML 切换 | 原行为保留 | Verified |
| `PRF-20` | 代理组可视化 + 高级双模式编辑器 | `/profile` 模态层 (`GroupsEditorViewer`) | 全量 18 字段、`exclude-type`(28种)、组图标缓存预览、YAML 切换 | 原行为保留 | Verified |
| `PRF-21` | 全局扩展配置 `Merge` 卡片 | `/profile` 底部流水线 (`ProfileMore id="Merge"`) | 保留双击与右键菜单，新增显式快捷编辑按钮打开 YAML `EditorViewer` | 降低发现门槛同时 100% 兼容原有习惯 | Verified |
| `PRF-22` | 全局扩展脚本 `Script` 卡片与重置 | `/profile` 底部流水线 (`ProfileMore id="Script"`) | 保留双击/右键 + 新增显式编辑按钮 + 错误红点日志按钮 + `Reset to Default` | 原行为全部保留 | Verified |
| `PRF-23` | 全局脚本运行日志查看器 | `/profile` (`LogViewer`) | 点击 `Script` 日志按钮打开 `<LogViewer />` | 原行为保留 | Verified |
| `PRF-24` | 共享虚拟分组列表 (`GroupedVirtualList`) | 三大可视化编辑器复用 | 三段虚拟滚动与组内拖拽 | 原行为保留 | Verified |

---

## 模块 E：连接监控（Connections）模块 (`CON-01` ~ `CON-12`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `CON-01` | 累计总流量指示器 | `/connections` 页头 | 紧凑 `↓ downTotal · ↑ upTotal` 遥测胶囊（受 `pageVisible` 门控） | 原行为保留 | Verified |
| `CON-02` | List / Table 视图切换 | `/connections` 页头 | `<ConsoleTabs size="xs">` (`list \| table`) | 读写 `localStorage['connections-setting']` | Verified |
| `CON-03` | 一键关闭全部连接 | `/connections` 页头 | 危险态 `Close All` 按钮 | 原行为保留 | Verified |
| `CON-04` | 活跃/已关闭切换与清空已关闭 | `/connections` 过滤控制条 | `ConsoleTabs` (`active \| closed` 含计数) + 条件 `Clear` 按钮 | `ruleSaving` 时锁定切换；切标签关闭检视器与列管理 | Verified |
| `CON-05` | 协议过滤 (`All / TCP / UDP`) | `/connections` 过滤控制条 | `<ConsoleTabs size="xs">` (`all \| tcp \| udp`) | 读写模块级 `savedNetworkFilter` | Verified |
| `CON-06` | 连接关键词搜索 | `/connections` 过滤控制条 | `<BaseSearchBox />` (`usePageSearch('connections')`) | 匹配 `host` / `destinationIP` / `process` | Verified |
| `CON-07` | 列表视图排序、关闭与相对时间 | `/connections` 列表模式 | 排序 `<BaseStyledSelect>` + `VirtualList<ConnectionRowItem>` | 保留进程直选 `preferredKind='process'`、>=100 B/s 速度显示、单条关闭 | Verified |
| `CON-08` | 12 列虚拟表格、排序、拖宽与悬停断连 | `/connections` 表格模式 (`ConnectionTable`) | `ConnectionTable`（宽画幅释放 +208px 横向列空间） | 保留表头排序、拖拽调宽、单元格 `preferredKind`、行悬停粘性关闭按钮 | Verified |
| `CON-09` | 表格列管理抽屉 | `/connections` (`ConnectionColumnManager`) | 过滤条列管理按钮 -> `<ConsoleSheet width="narrow">` | 保留 `@dnd-kit/react` 列序拖拽、至少保留 1 列防呆与 Reset | Verified |
| `CON-10` | 连接检视器 (`ConsoleMasterDetail` + `ConnectionInspectorPanel`) | `/connections` 右侧检查器 | `<ConsoleMasterDetail>` + `<ConnectionInspectorPanel />` (`ConsoleTabs` 切 `detail \| rule`) | 保留实时跟踪 `liveInspectedConnection`、13 项元数据、Close 与 Add Rule | Verified |
| `CON-11` | 快速创建/修改规则 (`ConnectionRuleDialog`) | `/connections` 检查器 `rule` Tab | 嵌入式 `<ConnectionRuleDialog embedded />` | 保留 4 维度、3 域名范围、策略选择与不可用策略标红 | Verified |
| `CON-12` | 创建规则 — 加载/校验/防篡改分支 | `/connections` 检查器 `rule` Tab | 重试按钮 + CIDR 校验 + `getProfiles()` 双重检查 + `ruleSaving` 锁定关闭 | 原状态机 100% 保留 | Verified |

---

## 模块 F：规则与内置应用分流（Rules）模块 (`RUL-01` ~ `RUL-09`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `RUL-01` | 三级 Tab 导航与可见刷新 | `/rules` 页头 | `<ConsoleTabs size="sm">` (`domains \| apps \| effective` 含计数) | `pageVisible` 时自动 `refreshRules()` | Verified |
| `RUL-02` | 代理域名管理 (`Domains Tab` 左栏) | `/rules` `domains` Tab | `<ConsoleSurface>` 左栏：批量添加、搜索、`Reset Defaults`、删除与预览 | 保留 `parseProxyDomainsInput` 校验与防重提示 | Verified |
| `RUL-03` | 强制直连域名/CIDR 管理 (`Domains Tab` 右栏) | `/rules` `domains` Tab | `<ConsoleSurface>` 右栏：批量添加、删除与规则预览 | 原行为保留 | Verified |
| `RUL-04` | Apps Tab 未开 TUN 引导横幅 | `/rules` `apps` Tab | `<ConsoleBanner severity="info">` + 开启 TUN / 安装服务按钮 | 原行为保留 | Verified |
| `RUL-05` | Apps Tab 已安装应用搜索与手动添加 | `/rules` `apps` Tab 右栏 | `<ConsoleSurface>`：macOS 应用搜索（<=100）+ 手动进程输入 | 保留平台空数组自动隐藏搜索框及校验逻辑 | Verified |
| `RUL-06` | Apps Tab 进程目录快捷开关 | `/rules` `apps` Tab 右栏 | `<ConsoleSurface>` 内 `<ProcessCatalogSection />` | 保留 `cli-tool` 与 macOS `shared-process` 分组 | Verified |
| `RUL-07` | Apps Tab 已添加应用启停与删除 | `/rules` `apps` Tab 左栏 | `<ConsoleSurface>` 内开关列表 + 删除图标 | 原行为保留 | Verified |
| `RUL-08` | Effective Tab 生效规则搜索、列表与回顶 | `/rules` `effective` Tab | `<BaseSearchBox />` + `<VirtualList<RuleItem>>` + `<ScrollTopButton />` | 保留规则策略着色与划词复制 | Verified |
| `RUL-09` | 规则集管理抽屉 (`ProviderButton`) | `/rules` `effective` Tab 工具栏 | `<ProviderButton />`（打开 `<ConsoleSheet>` / `<WorkbenchDrawer>`） | 保留无 Provider 自动隐藏、单条/全部更新与 `syncRuntimeProviders` | Verified |

---

## 模块 G：内核日志（Logs）模块 (`LOG-01` ~ `LOG-06`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `LOG-01` | 实时日志采集暂停 / 恢复 | `/logs` 页头 | `<ConsoleBadge liveDot={enableLog}>` 切换 `clash-log.enable` | 暂停断 WS 保留快照；异常 1s 重连 | Verified |
| `LOG-02` | 排序方向切换与自动滚底 | `/logs` 页头 & 列表 | Asc/Desc `IconButton` + `scrollRef.isNearBottom` 自动滚底 | 原行为保留 | Verified |
| `LOG-03` | 清空日志 | `/logs` 页头 | `Clear` 按钮 -> `refreshGetClashLog(true)` | 清空前端快照并呈现 `<BaseEmpty />` | Verified |
| `LOG-04` | 日志级别筛选与内核级别直达联动 | `/logs` 过滤工具条 | `<ConsoleTabs>` (`all/debug/info/warn/err`) + 内核 `Log Level` `<ConsoleBadge>` | 级别不匹配时切为 `warning` 色；**点击直接导航 `/settings` 携带 `state: { section: 'clash', locateEntryId: 'settings.sections.clash.form.fields.logLevel' }`** | Verified |
| `LOG-05` | 日志搜索与关键词高亮 | `/logs` 过滤工具条 & 列表 | `<BaseSearchBox />` + `LogItem` 匹配高亮 | 保留大小写精确匹配与 `highlightRegexCache` | Verified |
| `LOG-06` | 日志划词复制与单条悬停快捷复制 | `/logs` 列表 (`LogItem`) | `userSelect: 'text'` + 悬停/聚焦右上复制按钮 | 原行为保留 | Verified |

---

## 模块 H：设置（Settings）与全部 19 组子面板 (`SET-01` ~ `SET-43`)

| 功能ID | 功能摘要 | 新 UI 归属页面/区域 | 新 UI 入口与承载组件 | 交互与状态处理方式（含保真边界） | 完成状态 |
|---|---|---|---|---|---|
| `SET-01` | 设置分类导轨、全挂载与深链支持 | `/settings` 主框架 | 左侧 212px 粘性分类 Rail + 窄屏 `ConsoleTabs` + 4 个 `<ConsoleSurface>`（`display: none` 保活） | 新增接收 `location.state`（`section` + `locateEntryId`），支持 Logs 与 `⌘K` Omni-Palette 深链直达 | Verified |
| `SET-02` | 设置页顶栏外链 | `/settings` 页头 | 文档 / Telegram / GitHub `ButtonGroup` | 原行为保留 | Verified |
| `SET-03` | 全局设置搜索与自动高亮穿透 | `/settings` (`SettingsSearch`) | 顶部搜索框 + 结果列表 + `MutationObserver` 抽屉穿透高亮 | 新增 `initialLocateId` 自动穿透，完整保留 `[data-settings-dialog]` / `[data-search-ready]` / `[data-setting-target]` 契约 | Verified |
| `SET-04` | 系统设置 — 系统代理/TUN 设置 & 卸载服务 | `/settings` `System` 分区 | `SysproxyViewer` / `TunViewer` 入口按钮 + 条件 `Uninstall Service` | 原行为保留 | Verified |
| `SET-05` | 系统设置 — 应用代理入口 | `/settings` `System` 分区 | `Manage` 按钮 -> `AppProxyViewer` | 原行为保留 | Verified |
| `SET-06` | 系统设置 — 开机自启 | `/settings` `System` 分区 | `GuardState` + `Switch` | 显式失败回滚 | Verified |
| `SET-07` | 系统设置 — 静默启动 | `/settings` `System` 分区 | `GuardState` + `Switch` | 原行为保留 | Verified |
| `SET-08` | Clash 设置 — 允许局域网 & 网卡查看 | `/settings` `Clash` 分区 | `Switch` + `NetworkInterfaceViewer` 图标 | 原行为保留 | Verified |
| `SET-09` | Clash 设置 — DNS 覆写开关、保护弹窗与配置 | `/settings` `Clash` 分区 | `Switch` + `DnsViewer` 图标 + 保护确认模态 `<BaseDialog>` | 原行为保留 | Verified |
| `SET-10` | Clash 设置 — IPv6 & 统一延迟 | `/settings` `Clash` 分区 | 双 `GuardState` `Switch` | 原行为保留 | Verified |
| `SET-11` | Clash 设置 — 内核日志级别 | `/settings` `Clash` 分区 | `Select` 同步 `useClashLog` + `patchClash` | 与 Logs 页联动 | Verified |
| `SET-12` | Clash 设置 — 端口配置 | `/settings` `Clash` 分区 | 只读 `TextField` -> `ClashPortViewer` | 原行为保留 | Verified |
| `SET-13` | Clash 设置 — 外部控制、CORS、WebUI、内核 | `/settings` `Clash` 分区 | 对应行/齿轮入口打开 4 个抽屉 | 原行为保留 | Verified |
| `SET-14` | Clash 设置 — UWP 工具 / GeoData / 隧道 | `/settings` `Clash` 分区 | Windows 条件 UWP、`updateGeo`、`TunnelsViewer` | 原行为保留 | Verified |
| `SET-15` | Verge 基础 — 界面语言 (14) & 主题模式 | `/settings` `Basic` 分区 | `Select` + `ThemeModeSwitch` | 原行为保留 | Verified |
| `SET-16` | Verge 基础 — 托盘点击事件 | `/settings` `Basic` 分区 | `Select`（仅 `OS !== 'linux'` 可见） | 原行为保留 | Verified |
| `SET-17` | Verge 基础 — 复制环境变量类型 | `/settings` `Basic` 分区 | 复制图标 (`copyClashEnv`) + Shell 类型 `Select` | 原行为保留 | Verified |
| `SET-18` | Verge 基础 — 默认启动页 | `/settings` `Basic` 分区 | `Select`（动态枚举 7 路由） | 原行为保留 | Verified |
| `SET-19` | Verge 基础 — 启动脚本 | `/settings` `Basic` 分区 | 路径展示 + `Browse` + 条件 `Clear`（含异常回滚） | 原行为保留 | Verified |
| `SET-20` | Verge 基础 — 4 项抽屉入口 | `/settings` `Basic` 分区 | `ThemeViewer` / `LayoutViewer` / `MiscViewer` / `HotkeyViewer` | 原行为保留 | Verified |
| `SET-21` | Verge 高级 — 备份 / 运行时配置 / 目录打开 | `/settings` `Advanced` 分区 | `BackupViewer` / `ConfigViewer` / 3 个目录命令 | 原行为保留 | Verified |
| `SET-22` | Verge 高级 — 检查更新 | `/settings` `Advanced` 分区 | `onCheckUpdate` -> `UpdateViewer` | 原行为保留 | Verified |
| `SET-23` | Verge 高级 — 开发者工具 / 轻量模式 / 退出 | `/settings` `Advanced` 分区 | `openDevTools` / `LiteModeViewer` / `exitApp` | 原行为保留 | Verified |
| `SET-24` | Verge 高级 — 导出诊断 & 版本号复制 | `/settings` `Advanced` 分区 | `exportDiagnosticInfo` + 版本号复制 | 原行为保留 | Verified |
| `SET-25` | `AppProxyViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet wide`) | 全量 8 组控件 + 草稿批量提交 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(wide)` | Verified |
| `SET-26` | `TunViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 恢复默认 + 10 字段 + CIDR 校验 + Linux 条件字段 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-27` | `SysproxyViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet wide`) | 10 项区块 + 内嵌模态 PAC `EditorViewer` + 异步回滚 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(wide)` | Verified |
| `SET-28` | `NetworkInterfaceViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | IPv4/IPv6 切换 + 网卡/MAC 复制 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-29` | `DnsViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet wide`) | 可视化 24 字段 <-> YAML + `validateDnsConfig` 阻断校验 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(wide)` | Verified |
| `SET-30` | `ClashPortViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 5 端口行 + 随机端口 + 平台字段 + 冲突检测 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-31` | `ControllerViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 开关 + 地址/密钥输入与复制 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-32` | `HeaderConfiguration` (CORS) 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 私有网络开关 + Origins 列表 + 保存自动重启内核 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-33` | `WebUIViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 新建/占位符高亮/打开/行内编辑/删除 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-34` | `ClashCoreViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 更新内核 / 重启内核 / 切换 Mihomo 与 Alpha | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-35` | `TunnelsViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet wide`) | 列表/删除 + 7 字段新增表单 + `probeListener` | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(wide)` | Verified |
| `SET-36` | `ThemeViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 8 色 + 字体 + 内嵌模态 CSS `EditorViewer` | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-37` | `LayoutViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet wide`) | 17 项即时保存设置（含 macOS 托盘与 3 图标自定义） | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(wide)` | Verified |
| `SET-38` | `MiscViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 13 字段表单批量提交 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-39` | `HotkeyViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 全局开关 + 8 项快捷键录入 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-40` | 备份与恢复系统 (5 组件) | `/settings` 抽屉 (`ConsoleSheet default/wide`) | `BackupViewer` / `BackupHistoryViewer`（含嵌套删/恢复确认模态）/ `BackupWebdavDialog` | 保持 WebDAV 状态缓存与恢复重启应用 | Verified |
| `SET-41` | `ConfigViewer` 只读配置弹窗 | `/settings` & `/profile` 模态层 | `<EditorViewer readOnly />` 居中模态 | 原行为保留 | Verified |
| `SET-42` | `LiteModeViewer` 抽屉 | `/settings` 抽屉 (`ConsoleSheet default`) | 立即进入 + 自动进入开关 + 延迟分钟数 | 通过 `BaseDialog` 自动映射为 `ConsoleSheet(default)` | Verified |
| `SET-43` | `UpdateViewer` 更新弹窗 | 顶栏 / `/settings` 模态层 | `<BaseDialog presentation="modal">`（Markdown 日志、进度、取消下载、安装重启） | 保留居中模态承载下载与安装确认 | Verified |
