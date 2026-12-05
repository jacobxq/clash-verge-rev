# Clash Verge Rev 功能对等映射矩阵 (`PARITY_MATRIX.md`)

> **Phase 1 映射契约** — 本表将 [FUNCTION_INVENTORY.md](file:///Volumes/sandisk/tool/clash-verge-rev/FUNCTION_INVENTORY.md) 中的 **全部 165 个功能 ID** 逐条一对一映射至 [UI_REDESIGN_SPEC.md](file:///Volumes/sandisk/tool/clash-verge-rev/UI_REDESIGN_SPEC.md) 的新 UI 页面、入口位置、交互形态与组件，**无范围合并、无“待定”、无空缺**。Phase 3 每完成一个模块即同步更新本表「实现状态」。

- **状态图例**：`⬜ 待实现` | `🔄 进行中` | `✅ 已完成` | `⚠️ 需决策`
- **契约覆盖统计**：`SHL` (22) + `HOM` (28) + `PRX` (19) + `PRF` (24) + `CON` (12) + `RUL` (9) + `LOG` (6) + `SET` (45) = **165 / 165 (100%)**

---

## 模块 A：全局外壳、启动、导航、主题、通知与全局弹窗 (`SHL-01` ~ `SHL-22`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `SHL-01` | 启动遮罩与主题就绪占位 | 全局外壳 (`index.html` / `Layout`) | 应用启动首屏中心 | 保留 HTML `#initial-loading-overlay` 与 `themeReady === false` 纯色占位，`200ms` 淡出销毁 | 适配 `@media (prefers-color-scheme: dark)` 明暗背景防白屏 | `✅ 已完成` |
| `SHL-02` | 应用异步引导与全局异常/WS 清理 | 应用入口 (`src/main.tsx`) | 启动后台生命周期 | 保持 `preloadAppData`、`preloadHomePageCards` 与 `MihomoWebSocket.cleanupAll()` | 缺失 `ResizeObserver` 注入 polyfill；引导异常回退默认语言强制挂载 | `✅ 已完成` |
| `SHL-03` | 禁用 WebView 浏览器默认快捷键 | 全局键盘拦截 (`disableWebViewShortcuts`) | `document` 全局监听 | 原样拦截 `F5/F7/Alt+Arrow/Ctrl+F/G/H/J/P/Q/R/U`；新命令面板采用无冲突 `⌘K/Ctrl+K` | 全平台生效（`ctrlKey \|\| metaKey`） | `✅ 已完成` |
| `SHL-04` | Windows 全局右键菜单抑制 | 根容器 (`Layout` `<Paper>`) | Windows 非输入区域右键 | 保留根容器 `onContextMenu` 抑制；自定义右键菜单（Rail/Cards/Test/Notice）显式 `stopPropagation()` | 仅 `OS === 'windows'` 生效 | `✅ 已完成` |
| `SHL-05` | 窗口控制与无边框自定义标题栏 | `WorkbenchTopBar` | 顶部 `44px` 全局指挥条 | `decorated === false` 时渲染拖拽区与最小化/最大化/关闭控制；兼顾 Logo 区与页头拖拽 | `macos` 按钮居左；`win/linux` 居右；`linux` 根圆角 `10px`；延迟关/最小化清除悬停残影 | `✅ 已完成` |
| `SHL-06` | Linux 无边框 8 向缩放手柄 | 根窗口边缘 (`WindowResizeHandles`) | 窗口四边（6px）与四角（12px） | 保留 8 向左键拖拽 `startResizeDragging` | 仅 `decorated === false && OS === 'linux' && !maximized` 挂载 | `✅ 已完成` |
| `SHL-07` | 7 路由分发、切换动效与页面错误边界 | 主工作台舞台 (`RouterProvider` / `Layout`) | 中央主画布区 | 保持 `/` `/proxies` `/profile` `/connections` `/rules` `/logs` `/settings` 7 路由与 `<BaseErrorBoundary>` 包裹 | `key={location.pathname}` 触发入场动效与异常恢复重建；遵循 `verge.start_page` | `✅ 已完成` |
| `SHL-08` | 品牌区、更新按钮与侧边栏折叠 | `WorkbenchTopBar` + `WorkbenchRail` | `UpdateButton` 移入 TopBar 右侧（折叠不隐藏）；折叠按钮保留在 Rail 底部/头部 | `UpdateButton` 常驻 TopBar 胶囊点击开 `UpdateViewer`；Rail 支持 `208px <-> 60px` 折叠 | 彻底解决折叠后更新按钮消失问题；持久化 `verge.collapse_navbar` | `✅ 已完成` |
| `SHL-09` | 导航菜单项、3 种图标样式与动态计数角标 | `WorkbenchRail` (`LayoutItem`) | 左侧导航栏主体 | 默认顺序按 3 心智分组渲染（`Control`/`Config`/`Telemetry`）；点击切换路由；折叠态右侧 Tooltip | 完整支持 `monochrome/colorful/disable`（折叠态 `disable` 自动兜底 `monochrome`）；展开显 `/proxies` `/profile` `/rules` 计数徽标 | `✅ 已完成` |
| `SHL-10` | 导航菜单右键上下文菜单与拖拽重排 | `WorkbenchRail` | 导航区右键菜单 & 顶部排序提示条 | 右键弹出「展开/折叠」「解锁/锁定排序」「恢复默认排序」；解锁后降级为扁平 `@dnd-kit/react` 可拖列表 | `isDefaultOrder` 禁用恢复默认；拖拽或键盘重排失败回滚 `previousOrder`；持久化 `verge.menu_order` | `✅ 已完成` |
| `SHL-11` | 全局快捷操作（系统代理 / TUN / 模式 / 主题） | `WorkbenchTopBar` | 顶部指挥条左中右侧常驻控件组 | TopBar 左中放「保护态胶囊（弹出 Sysproxy/TUN 开关）」与「`Rule\|Global\|Direct` 分段控件」，右侧放主题一键切换 | 开 Sysproxy 检核心非 `NotRunning`；开 TUN 无权限调 `requestService`；快点合并队列与断连耦合完全保真 | `✅ 已完成` |
| `SHL-12` | 实时流量波形图与内存监控 | `WorkbenchTopBar` 遥测胶囊 + `TrafficTelemetryPopover` | 顶栏右侧速率/内存胶囊（点击展开交互波形弹层） | TopBar 常驻展示 ↑/↓ 速率（折叠 Rail 仍可见）；点击展开 `TrafficGraph`（点击切换平滑/折线）+ 内存占用 | 受 `traffic_graph`、`enable_memory_usage`、`pageVisible` 与 `prefers-reduced-motion` 控制；保留独立 `ErrorBoundary` | `✅ 已完成` |
| `SHL-13` | 主题引擎、调色板、背景图与 `@scope` CSS 注入 | `useCustomTheme`（全局样式引擎） | 全局应用层 | 保持 `light/dark/system`、自定义调色板、背景图层与 `@scope` 隔离保护 Monaco 及新版组件 | `macos` 同步 `setBackgroundColor`；非法颜色自动回退默认主题；`dayjs`+i18n 同步 | `✅ 已完成` |
| `SHL-14` | 全局 Toast 通知队列与富文本复制 | `NoticeManager` | `verge.notice_position` 四角浮动层 | 保持关闭按钮、右键复制完整未截断原文、500 字显示截断、25 错误码去重、3 类特殊通知 | 支持展开 `<details>`、FAQ 外链及 `<code>` 复制；保留 `SERVICE_SIDECAR_FAILED` 常驻同步 | `✅ 已完成` |
| `SHL-15` | 后端 31 类通知路由与待处理故障门控 | `useEventBus` + `usePendingFailures` | 根 `Layout` 后台监听层 | 保持 31 个 `NoticeStatus` 分发（含深链自动跳转 `/profile`）与窗口可见非最小化门控 | 核心恢复清除启动报错记忆；服务异常自动唤起 `requestService` | `✅ 已完成` |
| `SHL-16` | 服务迁移与异常修复强制弹窗 | `ServiceMigrationDialog` | 居中强制决策模态框（最高层级） | 维持不可点遮罩/ESC 关闭；按 `runState` 显示安装/修复/重装或条件允许的「继续 Sidecar」 | `checking` 禁用按钮；返回 `sidecar` 弹常驻权限警告 | `✅ 已完成` |
| `SHL-17` | 系统代理权限与按需服务安装弹窗 | `SysproxyPrivilegeDialog` | 居中提权与恢复模态框 | 由 `requestService` 与弹窗故障双源触发，4 步进度条推进并自动补提交 `restoring` 配置 | 保留 Windows 管理员 Sidecar 回退特例；点「稍后」按 `sequence` 忽略 | `✅ 已完成` |
| `SHL-18` | 基础页面与弹窗原语 (`BasePage` / `BaseDialog`) | `src/ui/workbench/` + `src/components/base/` | 新工作台页壳 + 危险/全屏弹窗 | `WorkbenchPage` 替代旧页头保持拖拽与滚动边界；`BaseDialog` 专用于确认/全屏编辑器并增加 `WorkbenchDrawer` | `full` 模式禁外层滚动；保留 `BaseErrorBoundary` 与 `DialogRef` 接口兼容 | `✅ 已完成` |
| `SHL-19` | 通用搜索框与正则匹配器 (`BaseSearchBox`) | 共享组件库 (`BaseSearchBox`) | Proxies/Profiles/Rules/Connections/Logs/编辑器工具栏 | 新外观胶囊搜索框保留清空、`MatchCase`/`MatchWholeWord`/`Regex` 切换及 `aria-pressed` | 非法正则标红 + Tooltip 错误提示；禁用自动填充与拼写检查 | `✅ 已完成` |
| `SHL-20` | 通用开关、空态、加载遮罩与回顶按钮 | `src/ui/workbench/` + `src/components/base/` | 全站各页面与面板 | 升级 `Switch`、`BaseEmpty`（支持 `extra` 恢复动作槽）、`BaseLoadingOverlay`（4px 毛玻璃）、`ScrollTopButton` | `prefers-reduced-motion` 自适应；`BaseLoadingOverlay` 为 false 不渲染 | `✅ 已完成` |
| `SHL-21` | 双向模式芯片编辑器 (`BaseSplitChipEditor`) | 共享编辑器组件 | `TunViewer` & `SysproxyViewer` 抽屉表单内 | 可视化 Chip 编辑 <-> 多行文本切换，支持批量拆分、删除与禁用态 | 禁用时隐藏删除叉并禁输；保留 `error`/`helperText` 校验展示 | `✅ 已完成` |
| `SHL-22` | 通用拖拽排序与虚拟列表 (`SortableItem` / 虚拟列表) | 共享列表基础设施 | Rail/Proxies/Profiles/Rules/Connections/TestCard | 保留 `@dnd-kit/react` 与 `@tanstack/react-virtual`（含 `StickyVirtualList` 吸顶头） | 拖拽中提升 `zIndex: 100` 与实色卡片底 | `✅ 已完成` |

---

## 模块 B：首页（Home）与测速（Test）模块 (`HOM-01` ~ `HOM-28`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `HOM-01` | 首页顶栏快捷操作（轻量/手册/卡片设置） | 概览工作台 `/` | 首页工作台页头右侧工具条 | `[⚙ 定制卡片]` 打开定制弹窗，`[?]` 打开文档，`[🪶 轻量模式]` 切入托盘后台 | 手册外链带 `useLockFn` 防重入与失败提示；轻量模式显式 `errorNotice: false` | `✅ 已完成` |
| `HOM-02` | 首页卡片定制弹窗 & Bento 自适应布局 | 概览工作台 `/` (`HomeSettingsDialog`) | 页头 `[⚙ 定制卡片]` 触发 | 保留 9 个开关控制三区布局自适应（Zone1 7:5 <-> 12，Zone2/3 弹性填充）；兼容遗留 `home_cards.info` 类型 | 取消丢弃草稿、保存 `patchVerge({ home_cards })` | `✅ 已完成` |
| `HOM-03` | 诊断卡片聚合容器 (`DiagnosticsDeck`) | 概览工作台 `/` Zone 3 右栏 | 诊断甲板卡片 | 双开时顶部展示 `Clash \| System` 分段切换；单开直出对应卡片；均关整列隐藏 | 保持懒加载 `Suspense` `Skeleton(h=200)` 过渡 | `✅ 已完成` |
| `HOM-04` | 状态中枢条 — 保护态、链路 Chip 与配置名 | 概览工作台 `/` 顶部状态中枢条 | Zone 1 上方常驻横幅（不受 `home_cards` 隐藏） | 左侧展示 `TUN > 系统代理 > 已禁用` 活点胶囊、当前配置名与可点击主链路 Chip（跳转 `/proxies`） | 无配置名回退翻译键；链路不可解析时隐藏 Chip | `✅ 已完成` |
| `HOM-05` | 状态中枢条 — 实时速率与快捷模式/代理/TUN | 概览工作台 `/` 顶部状态中枢条 | 横幅右侧快捷操作区（与 TopBar 状态同源） | 展示 ↑/↓ 速率、`Rule/Global/Direct` 快捷切换、Sysproxy/TUN 状态胶囊 | 保持 `NotRunning` 阻断与 TUN 无权限唤起 `requestService` 闭环 | `✅ 已完成` |
| `HOM-06` | 流量统计指标卡片组 (`EnhancedTrafficStats`) | 概览工作台 `/` Zone 1 左栏 | 实时流量舞台卡片顶部指标带 | 5–6 个 `MetricTile`（↑速率、↓速率、活跃连接数、累计↑、累计↓、可选内存）+ `ErrorBoundary` | 受 `home_cards.traffic`、`enable_memory_usage`、`pageVisible` 控制；崩溃提供重试与刷新页面按钮 | `✅ 已完成` |
| `HOM-07` | 实时 Canvas 流量图 — 时间窗口与风格切换 | 概览工作台 `/` Zone 1 左栏 | 流量舞台画布区 | 左上角胶囊切换 `10 -> 1 -> 5 -> 10` 分钟；**单层 `onClick`** 切换平滑/折线（修复三重冒泡抵消缺陷） | 受 `traffic_graph` 与 `pageVisible` 控制；空数据清画布，全 0 固定 Y 轴 `0~1024B` | `✅ 已完成` |
| `HOM-08` | 实时 Canvas 流量图 — 悬停十字准星、诊断角标与节能 | 概览工作台 `/` Zone 1 左栏 | 流量舞台叠加画布与左下角标 | rAF 十字准星与防溢出 Tooltip；左下显示采样/压缩点数与 15 FPS | 遵守 `pause_render_traffic_stats_on_blur`、`document.hidden` 与 `2500ms` 过时停绘 | `✅ 已完成` |
| `HOM-09` | 当前代理卡 — 顶栏、8 级信号、不关闭下拉测速与排序 | 概览工作台 `/` Zone 1 右栏 | 活跃路由链卡片头部 | 8 级延迟信号图标+Tooltip；**展开下拉时点击测速不关菜单**且精准测当前展开层；3 态排序持久；跳转 `/proxies` | Direct 或无成员禁用测速；排除 `DIRECT`/`REJECT`；与 `/proxies` 共用 `delayManager` | `✅ 已完成` |
| `HOM-10` | 当前代理卡 — 节点详情横幅与协议能力标签 | 概览工作台 `/` Zone 1 右栏 | 活跃路由链卡片中部 | 展示选中节点名、协议、模式徽标、`UDP/TFO/XUDP/MPTCP/SMUX` 标签与延迟 Chip | `isCoreDataPending` 占位；Direct 隐藏延迟 Chip；无节点居中文案 | `✅ 已完成` |
| `HOM-11` | 当前代理卡 — 规则入口/代理组选择器 | 概览工作台 `/` Zone 1 右栏 | 活跃路由链卡片选择器第一层 | 枚举可选组及规则引用数/`defaultRoute`；支持按 Profile 隔离与旧缓存 Key 自动迁移 | Global 与 Direct 模式下禁用；无规则回退全部可选组 | `✅ 已完成` |
| `HOM-12` | 当前代理卡 — 多级链式选择器与 Pin 解除 | 概览工作台 `/` Zone 1 右栏 | 活跃路由链卡片选择器嵌套层 | 沿 `now` 递归渲染中间/叶级选择器（>2 层中间排成一排）；键盘上下/Esc/Tab；**点已 `📌` 节点解除固定** | Direct 禁用；不可交互项置灰点击不关菜单；切模式自动关菜单；失败刷新还原 | `✅ 已完成` |
| `HOM-13` | 当前代理卡 — 后台定时自动测速 | 概览工作台 `/` (`CurrentProxyCard`) | 卡片后台定时器 | 挂载 100ms 后首测，之后按 `auto_delay_detection_interval_minutes` 定时静默测速 | 仅 `!isDirectMode && enable_auto_delay_detection` 生效；`autoCheckInProgressRef` 防并发 | `✅ 已完成` |
| `HOM-14` | 网络设置卡片 (`ProxyTunCard`) | 概览工作台 `/` Zone 2 中栏 | 网络控制卡片 | `System \| TUN` 分段 Tab（显 `.cv-live-dot` 活点）、状态说明 + `?` Tooltip 与持久化 Tab 状态 | `system` 2 态说明、`tun` 3 态说明（含不可用提示）；`localStorage` 记忆不变 | `✅ 已完成` |
| `HOM-15` | 共享代理开关 (`ProxyControlSwitches`) | 概览 `ProxyTunCard` & 设置 `SettingSystem` | 系统代理 / TUN 开关行 | 乐观开关 + 齿轮直达 `SysproxyViewer` / `TunViewer` 抽屉/弹窗；服务可用时显卸载服务按钮 | 系统代理开前检核心运行；TUN 无权限走 `requestService`；卸载带 `useLockFn` | `✅ 已完成` |
| `HOM-16` | 代理模式切换卡片 (`ClashModeCard`) | 概览工作台 `/` Zone 2 右栏 | 出站模式卡片 | `Rule \| Global \| Direct` 三段选择 + 下方详细说明文案 | 写穿缓存防闪烁 + 多源 fallback；全未解析显通信错误提示 | `✅ 已完成` |
| `HOM-17` | 当前订阅卡片 — 概览、跳转与空态引导 | 概览工作台 `/` Zone 2 左栏 | 当前订阅卡片 | 展示配置名、域名、相对更新、已用/总流量、到期日、进度条；`[管理订阅]` 或空态引导卡点跳 `/profile` | 无当前配置隐藏操作按钮并显示可点击空态引导；`expire <= 0` 不显示到期 | `✅ 已完成` |
| `HOM-18` | 当前订阅卡片 — 显性更新胶囊 & 标题外链 | 概览工作台 `/` Zone 2 左栏 | 订阅卡底部时间微胶囊 & 标题外链 | **显性 `[↻ 上次更新]` 可点击胶囊**触发刷新（图标 1.5s 旋转）；含 `home` 时标题旁与域名可点开外链 | `useLockFn` 防并发；刷新后调 `refreshAll()`；失败 3s 错误提示 | `✅ 已完成` |
| `HOM-19` | IP 信息卡 — 出口探测、遮罩、刷新与快捷复制 | 概览工作台 `/` Zone 3 左栏 | 出口 IP 探测卡片 | 6 源随机容灾探测（走混合端口+Auth）；👁 切换明文/遮罩；↻ 手动刷新；**新增点击 IP 一键复制** | Loading 显 4 条 Skeleton；全部失败显错误细节+重试按钮 | `✅ 已完成` |
| `HOM-20` | IP 信息卡 — 四重门控节能自动刷新 | 概览工作台 `/` Zone 3 左栏 | IP 卡底部左侧开关与倒计时 | 开关切换自动刷新（默认开）并显示 300s 倒计时 | 仅「进入过视口 + 页面可见 + 窗口可见 + 在线」时消耗并刷新 | `✅ 已完成` |
| `HOM-21` | Clash 信息卡片 (`ClashInfoCard`) | 概览工作台 `/` Zone 3 右栏 (`DiagnosticsDeck`) | Clash 信息 Tab | 展示内核版本、系统代理地址、混合端口、运行时长（3s 轮询）、规则数；右上角一键重启内核 | `!clashConfig` 时隐藏内容行但**保留标题栏与重启按钮** | `✅ 已完成` |
| `HOM-22` | 系统信息卡 — 基础信息、自启与跳设置 | 概览工作台 `/` Zone 3 右栏 (`DiagnosticsDeck`) | System 信息 Tab | 展示 OS 信息（去重前缀）、点击「开机自启」Chip 直接切换、版本号、右上角齿轮跳 `/settings` | `!verge` 返回 `null`；切换自启失败弹错 | `✅ 已完成` |
| `HOM-23` | 系统信息卡 — 显性 Sidecar 装服务 & 查更新跳转 | 概览工作台 `/` Zone 3 右栏 (`DiagnosticsDeck`) | System Tab 运行模式行 & 检查更新行 | Sidecar 模式下「运行模式」旁显紧凑 `[安装服务]` 胶囊（保留文字点击）；点「上次查更新」检查并有新版跳 `/settings` | 安装返回 `sidecar` 弹警告；首次无记录且开启自动更新 5s 后自动检查一次 | `✅ 已完成` |
| `HOM-24` | 测速卡片 (`TestCard`) — 默认种子、全测与新建 | 概览工作台 `/` Zone 3 中栏 | 网站连通性卡片 | 首次无配置自动落盘 4 个默认站点；顶栏 `[⚡ 全部测试]` 广播 `emitTestAll()`，`[+]` 打开 `TestViewer` | 空列表网格空白保留 `+` 新建入口 | `✅ 已完成` |
| `HOM-25` | 测速卡片 — 网格拖拽排序 (`TestCard`) | 概览工作台 `/` Zone 3 中栏 | 测速网格项 `[data-sortable-handle]` | `@dnd-kit/react` 拖拽重排；先乐观更新再 `requestIdleCallback` 异步落盘 `verge.test_list` | 取消或越界拖拽安全忽略 | `✅ 已完成` |
| `HOM-26` | 单个测速项 (`TestItem`) — 单测与 4+1 图标 | 概览工作台 `/` Zone 3 中栏 | 测速网格卡片内 | 点击底部「测试」或延迟值触发单测；支持 `http`(缓存)/`data:`/`<svg>`/默认图标 | `-2` 加载中、`-1` 待测、`>=0` 数值着色；抛错自动复位 `-1` | `✅ 已完成` |
| `HOM-27` | 单个测速项 — 右键上下文菜单（编辑/删除） | 概览工作台 `/` Zone 3 中栏 | 测速项卡片右键 | 光标位置弹出「编辑」(`TestViewer`) 与「删除」(`patchVerge`)；再右键关闭菜单 | 删除带 `useLockFn` 防并发与错误提示 | `✅ 已完成` |
| `HOM-28` | 新建 / 编辑测速项弹窗 (`TestViewer`) | 居中模态弹窗 (`BaseDialog`) | `TestCard` `+` 或 `TestItem` 右键编辑打开 | 表单：`name`(必填)、`icon`(选填)、`url`(必填)，支持校验与保存 | 缺字段报错停 loading；关闭延迟 `500ms` 重置表单防闪空 | `✅ 已完成` |

---

## 模块 C：代理节点（Proxies）与链式代理模块 (`PRX-01` ~ `PRX-19`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `PRX-01` | 代理模式分段切换器 (`rule/global/direct`) | 代理工作台 `/proxies` | 顶栏左侧模式分段控件 | 保持 3 段切换与未知模式自动纠偏回 `rule`，同步 TopBar 与后端托盘 | `useLockFn` 防并发；失败 `showNotice.error` | `✅ 已完成` |
| `PRX-02` | 分栏视图 vs 经典列表视图切换 | 代理工作台 `/proxies` | 顶栏布局切换控件 | 在「Master-Detail 分栏」与「全组折叠列表」间切换（Tooltip 接入 i18n） | 仅 `!isChainMode && curMode === 'rule'` 可见；沿用 `localStorage['clash-verge-proxy-layout-mode']` | `✅ 已完成` |
| `PRX-03` | 链式代理模式开关与确认弹窗 | 代理工作台 `/proxies` | 顶栏 `[⛓ 链式]` 开关按钮 | 开启前弹风险确认 `BaseDialog`；开启后切换至双栏跳板流水线；退出调 `updateProxyChainConfigInRuntime(null)` | 退出失败中止退出并报错；沿用 `proxy-chain-mode-enabled` 等 localStorage | `✅ 已完成` |
| `PRX-04` | 页面前置状态机与空态引导 (`ProxyEmptyState`) | 代理工作台 `/proxies` | 主内容区拦截占位 | 维持 5 级优先判定（`directMode` / loading / `no-subscriptions` / `inactive-subscription` / `core-unavailable` / `no-proxy-info`） | 按钮支持跳转 `/profile`、重启内核（带锁与禁用日志）、打开日志目录 | `✅ 已完成` |
| `PRX-05` | 分栏视图 (`ProxySplitView`) | 代理工作台 `/proxies` (Split 态) | 左侧 256px 组目录 Rail + 右侧虚拟化节点网格 | 左侧目录展示组图标/名/当前选中；右侧吸顶工具条+搜索框+统一虚拟化节点网格（**修复列数配置遵循与无效 URL 警告**） | 组图标支持 `http`(缓存)/`data:`/`<svg>`；组 `>1` 时显示目录；均隐藏时回退空态流 | `✅ 已完成` |
| `PRX-06` | 经典列表/网格视图与多列响应式布局 | 代理工作台 `/proxies` (List / Global 态) | 主画布 `StickyVirtualList` | 保留 5 种行类型、Rule 空组回退 `[global]`、Global 追加活动子组并自动展开滚动、节流记忆滚动位置 | 严格按 `verge.proxy_layout_column`（1..5 或 6 自动 1–5 列）计算列数；吸顶折叠/过滤先滚回组头 | `✅ 已完成` |
| `PRX-07` | 代理组头左右区块拖拽互换（隐藏交互） | 代理工作台 `/proxies` (List 组头) | 折叠组头名称区/工具区（带微弱拖动手柄暗示） | 保持 `@dnd-kit/react` 左右互换并持久化 `verge.proxy_group_tools_position`（同步输入框展开侧与计数位置） | 鼠标 >=6px / 触屏 250ms；输入控件禁拖；仅接受同组对侧防止吸顶串扰 | `✅ 已完成` |
| `PRX-08` | 右侧悬浮代理组快速导航器 (`ProxyGroupNavigator`) | 代理工作台 `/proxies` (List 态) | 画布右侧边缘悬浮索引条 | 保持点击即跳与悬停/聚焦延迟跳转（支持 Emoji 首字符与 Tooltip 全名） | 仅经典视图 + `rule` + `!isChainMode` + 可见组>0 显示；受 `enable_hover_jump_navigator` 控制 | `✅ 已完成` |
| `PRX-09` | 按订阅隔离的组头部状态持久化 (`useHeadStateNew`) | 代理工作台 `/proxies` 底层状态 | 组工具栏交互读写 | 按 `profileUid -> groupName` 读写展开、详情显隐、排序、过滤与自定义测速 URL | 保持 `localStorage['proxy-head-state']` 格式与异步持久化 | `✅ 已完成` |
| `PRX-10` | 组级工具栏操作 (`ProxyGroupTools` / `ProxyHead`) | 代理工作台 `/proxies` | Split 工具条 / 组头工具区 / `GLOBAL` 扁平头 | 定位选中、全组测速（校验 URL 并自动展开输入框提醒）、3 态排序、自定义测速 URL、详情显隐、节点搜索 | Split/Head/Tools 统一 URL 校验提示；保留 `ProxyGroupTools` 600ms 防抖与卸载 flush | `✅ 已完成` |
| `PRX-11` | 高级过滤语法与 5 级延迟排序引擎 | 代理工作台 `/proxies` | 组搜索框内（附语法占位提示 `delay<200 / type=ss`） | 支持常规匹配（大小写/全词/正则）+ `delay[=<>](N\|timeout\|error)` + `type=`；5 级 `compareByDelay` 排序 | 用 `delay=` 自动订阅 `useGroupsDelays` 重过滤；非法正则标红 | `✅ 已完成` |
| `PRX-12` | 节点切换、组权限、固定 (`📌`) 与能力徽章 | 代理工作台 `/proxies` | 统一 `NodeTile`（单列与多列同构） | 点击切换或解除 `📌` 固定；显隐子组 `now`、协议、`UDP/XUDP/TFO/MPTCP/SMUX`；**修复单列缺失 `📌`、`Timeout` 与 `Direct` 勾规则** | 仅 `Selector`/`URLTest`/`Fallback` 可交互；`unresolved` 禁用显 reason；保留 `auto_close_connection` 与 `auto_switch_selector_group` | `✅ 已完成` |
| `PRX-13` | 单节点与全组延迟测试引擎 (`DelayManager`) | 代理工作台 `/proxies` & 首页 | 节点卡片测速区 / 组测速按钮 | 悬停点 `Check` 或点延迟重测；支持 5 态、首次超时重试 1 次、500ms 最小耗时、并发 10 打散与 30m 缓存 | 预设节点 (`DIRECT`/`REJECT`等) 与 `unresolved` 隐藏测速区；rAF 合并刷新 | `✅ 已完成` |
| `PRX-14` | 代理集合管理 (`ProviderButton` -> 抽屉) | 代理工作台 `/proxies` | 顶栏 `[📦 集合]` 按钮 -> 右侧 `WorkbenchDrawer` | 抽屉内展示代理集合列表（节点数、`vehicleType`、更新时间、流量/到期/进度条）与单条/串行全部更新 | 空且可用时隐藏按钮；`unavailable` 警告色禁用；更新后 `syncRuntimeProviders` | `✅ 已完成` |
| `PRX-15` | 链式代理左侧节点选择与代理组切换 | 代理工作台 `/proxies` (Chain 态) | 左侧源池面板 (`ProxyGroupsChain`) | Rule 模式从仅含 `Selector`/`URLTest` 下拉选源组；点击节点加入右侧链末尾；含 `ScrollTopButton` | 重复 `recordId` 顶部 3s 警告；切换源组先清空运行时链并清 3 个 localStorage key | `✅ 已完成` |
| `PRX-16` | 链式代理右侧编排 — 拖拽/删除/清空 | 代理工作台 `/proxies` (Chain 态) | 右侧流水线构建器 (`ProxyChain`) | `@dnd-kit/react` 手柄拖拽与键盘重排；`Entry`/`Exit`/序号标；单删、一键清空与空态关闭 | `recordId === undefined` 节点半透明 `0.55`；延迟阈 `<200 / <800` | `✅ 已完成` |
| `PRX-17` | 链式代理右侧操作 — 连接与断开控制 | 代理工作台 `/proxies` (Chain 态) | 右侧流水线底部操作栏 | 下发 `updateProxyChainConfigInRuntime` 并切组持久化；断开切回 `DIRECT`（失败回退首节点）并强制 `closeAllConnections` | 链长 `<2` 或含失效节点禁用连接；**错误弹窗从原生 `alert` 升级为内联 Alert + `showNotice.error`** | `✅ 已完成` |
| `PRX-18` | `ProxyGroupHeader` 与 `ProxyEmptyRow` 渲染分发 | 代理工作台 `/proxies` (List 态) | 虚拟列表 `type: 0` 与 `type: 3` 行 | 保留组图标、组名、`now`/数量角标、左右工具镜像布局、展开底线与组内空态行 | 支持 `StickyVirtualList` 吸顶状态同步 | `✅ 已完成` |
| `PRX-19` | 代理视图解析与刷新后节点重绑定工具集 | `src/types/proxy-view.ts` 底层 | 全站代理与隧道模块数据层 | 保持 `resolveMember`、`rebindNode`、`rebindMemberOccurrence` 等纯函数契约不变 | `group` / `node` / `unresolved` 三态解析保真 | `✅ 已完成` |

---

## 模块 D：配置订阅（Profiles）与编辑器体系 (`PRF-01` ~ `PRF-24`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `PRF-01` | URL 订阅导入栏（粘贴/清空/回车/代理重试） | 订阅工作台 `/profile` | 顶部 Omnibar 导入坞 | 输入框+粘贴/清空图标+回车（防 IME 误触）+`Import`；自动执行 `legacy tls` 不重试 / 其他失败用 Clash 代理重试 + 鲁棒刷新 | `!url` 禁用；URL 仅允许 `http/https`+host；若切到新配置自动 `onEnhance(false)` | `✅ 已完成` |
| `PRF-02` | 窗口级 `.yaml`/`.yml` 文件拖拽导入 | 订阅工作台 `/profile` | 窗口全局拖放 + Omnibar 可见拖放指示区 | 拖入 `.yaml/.yml` 自动多文件创建本地配置并触发 `enhanceProfiles()` | 非 `.yaml/.yml` 弹 `onlyYaml` 并跳过继续处理其余文件 | `✅ 已完成` |
| `PRF-03` | Deep-link / `location.state.current` 自动激活 | 订阅工作台 `/profile` | 路由挂载生命周期 | 保留 `useLocation().state?.current` 自动拉取并静默激活通道 | 组件卸载 `cancelled` 防悬空调用 | `✅ 已完成` |
| `PRF-04` | 顶部操作：新建配置 (`New`) | 订阅工作台 `/profile` | Omnibar 右侧 `[+ 新建]` 按钮 | 打开 `ProfileViewer` 创建弹窗 | 见 `PRF-16` | `✅ 已完成` |
| `PRF-05` | 顶栏：批量更新全部远程订阅 (`Update All`) | 订阅工作台 `/profile` | 页头操作带 `[🔄 全部更新]` | 保持 `8` 并发池更新全部 `remote` 订阅 + `2s` 节流刷新列表 | `!batchMode` 可见；`useLockFn` 防并发；跳过加载中项 | `✅ 已完成` |
| `PRF-06` | 顶栏：查看只读运行时配置 (`ConfigViewer`) | 订阅工作台 `/profile` | 页头操作带 `[📄 运行时配置]` | 打开只读 `EditorViewer`（`getRuntimeYaml()`） | `!batchMode` 可见；加载显遮罩，失败显错误注释，隐藏编辑工具按钮 | `✅ 已完成` |
| `PRF-07` | 顶栏：重新激活 / 增强当前配置 (`Reactivate`) | 订阅工作台 `/profile` | 页头操作带 `[🔥 重新激活]` | 调用 `enhanceProfiles()` 并刷新 `getRuntimeLogs` | `!batchMode` 可见；切换队列中自动跳过；激活卡显示毛玻璃遮罩 | `✅ 已完成` |
| `PRF-08` | 顶栏：故障检测与紧急恢复 (`Emergency Refresh`) | 订阅工作台 `/profile` | 页头操作带脉冲警告按钮 | 仅 `error \|\| isStale` 时出现，强制重拉日志+配置并延迟 500ms 重跑增强 | `!batchMode && (error \|\| isStale)` 可见；带锁防重入 | `✅ 已完成` |
| `PRF-09` | 批量选择与批量删除模式 (`Batch Mode`) | 订阅工作台 `/profile` | 页头 `[☑ 批量管理]` -> 批量工具条 + 卡片复选框 | 三态全选、已选统计、红色删除、Done；**为批量删除补充二次确认保护防误删** | `selectedProfiles.size === 0` 禁用删除；批量态右键删改切换选中 | `✅ 已完成` |
| `PRF-10` | 配置卡片激活 / 强制应用与串行切换队列 | 订阅工作台 `/profile` | 卡片单击 / 检查器 `[立即应用]` / 右键 `Select` | 保持最新意图覆盖串行队列、立即乐观高亮、`400ms` 延迟遮罩、`busy` 提示与异步 `closeAllConnections` | 切换中阻塞点击；校验失败回退原态；卸载清理未执行队列 | `✅ 已完成` |
| `PRF-11` | 配置卡片手柄拖拽与键盘排序 | 订阅工作台 `/profile` | 卡片左侧手柄 `[⋮⋮]` | `@dnd-kit/react` 指针+键盘排序，调 `reorderProfile` | 仅手柄可拖；失败递增 `profileDndRevision` 复原视觉顺序并报错 | `✅ 已完成` |
| `PRF-12` | 卡片信息展示（脉冲点/来源/流量/到期/相对时间） | 订阅工作台 `/profile` | 订阅卡片主体 + 检查器头部 | 展示激活脉冲点、描述/主机名 (`local file`)、流量、到期、进度条（75% 橙/90% 红）与动态定时器刷新 | 仅展示 `local \| remote` 项；`total <= 0` 隐藏进度条占位 | `✅ 已完成` |
| `PRF-13` | 显性切换「下次自动更新时间」胶囊 | 订阅工作台 `/profile` | 卡片右下 & 右侧检查器 `[↻ 上次 ↔ 下次]` 胶囊 | 点击切换显示 `getNextUpdateTime(uid)`（同步保留原卡片时间点击交互） | 仅 `hasUrl` 可见；响应 `timer-updated` (1s 防抖) 与 `profile-update-completed`；5 种状态文案 | `✅ 已完成` |
| `PRF-14` | 卡片快捷刷新与单删二次确认弹窗 | 订阅工作台 `/profile` | 卡片右上刷新图标 & 检查器/菜单 `Delete` | 刷新按订阅默认选项更新（旋转禁用）；单删弹出 `BaseDialog` 二次确认 | 刷新仅 `hasUrl` 可见；删及激活配置显示遮罩并刷新脚本日志 | `✅ 已完成` |
| `PRF-15` | 右侧配置检查器与 14 项右键菜单 & `QrViewer` | 订阅工作台 `/profile` | 右侧 Docked 检查器（显性平铺全部 14 项）+ 保留右键/`⋮` 菜单 | **检查器与右键菜单双向等价**：主页外链、强制选择、分享二维码 (`QrViewer`)、编辑信息、编辑文件、规则/节点/组、单配置扩展/脚本、系统打开、直连/代理更新、删除 | 严格保持 `!option?.rules/proxies/groups/merge/script` 禁用态及 `hasUrl/hasHome` 可见性；`QrViewer` 仅分享 | `✅ 已完成` |
| `PRF-16` | 新建 / 编辑配置元数据弹窗 (`ProfileViewer`) | 居中表单模态 (`BaseDialog`) | `[+ 新建]` 或检查器/菜单「编辑信息」 | 保持 `remote`/`local` 选择、`FileInput`、UA、超时、`update_interval` (<1440m 橙色警告)、互斥代理开关、`danger_accept_invalid_certs`、`allow_auto_update` | 远程首次失败自动代理重试，**编辑态成功恢复原代理偏好**；改当前配置自动增强 | `✅ 已完成` |
| `PRF-17` | 通用代码编辑器 (`EditorViewer`) 与 `EnhanceHint` | 全屏/大模态 (`BaseDialog`) | `Edit File` / `Extend Config` / `Extend Script` / 全局扩充 | Monaco 编辑器 + 底部「粘贴/格式化/窗口最大化切换」+ 可选 `Reset to Default` + `EnhanceHint` 阶段提示；**校验失败回滚后保留弹窗供修改或明确提示** | `loading` 遮罩不挂载 Monaco；`dirty === false` 禁用 Save；变更激活项触发 `onEnhance(false)` | `✅ 已完成` |
| `PRF-18` | 规则可视化 + 高级双模式编辑器 (`RulesEditorViewer`) | 全屏/大模态 (`BaseDialog`) | 检查器或右键「编辑规则」 | 33 种规则（Win/Unix 适配）、动态 `RULE-SET`/`SUB-RULE`/策略组补全、条件 `No Resolve`、`Prepend`/`Append`+跨区移动箭头、删除撤销、Advanced YAML | `MATCH` 隐藏内容；端口/CIDR/ASN/UID/NETWORK 校验；原 YAML 非法强制回退 Advanced 模式 | `✅ 已完成` |
| `PRF-19` | 节点可视化 + 高级双模式编辑器 (`ProxiesEditorViewer`) | 全屏/大模态 (`BaseDialog`) | 检查器或右键「编辑节点」 | 17 前缀/13 协议 URI + Base64 自动解码，每批 50 行分片解析去重、`Prepend`/`Append`、拖拽、删除撤销、Advanced YAML | 错行跳过不阻断；缺 `name` 节点可视化过滤、Advanced 保留 | `✅ 已完成` |
| `PRF-20` | 代理组可视化 + 高级双模式编辑器 (`GroupsEditorViewer`) | 全屏/大模态 (`BaseDialog`) | 检查器或右键「编辑代理组」 | 完整保留 **18 个代理组表单字段**、动态聚合节点/Provider/网卡 (`getNetworkInterfaces`)、28 种 `exclude-type`、`useIconCache` 图标预览、同步构建 YAML 保存 | 组名非空唯一校验；原 YAML 非法强制回退 Advanced | `✅ 已完成` |
| `PRF-21` | 全局扩展配置 `Merge` 卡片 (`ProfileMore id="Merge"`) | 订阅工作台 `/profile` 底部条 | 固定底部增强带左侧卡 | 单击/双击开 YAML `EditorViewer`（带 `EnhanceHint`）；保留右键 `Edit File` / `Open File` | 不受批量模式影响；校验失败回滚；变更触发 `onEnhance(false)` | `✅ 已完成` |
| `PRF-22` | 全局扩展脚本 `Script` 卡片与模板重置 (`ProfileMore id="Script"`) | 订阅工作台 `/profile` 底部条 | 固定底部增强带右侧卡 | 单击/双击开 JS `EditorViewer`（支持 `Reset to Default`）；保留右键菜单；显性展示异常红点 Badge 与控制台日志按钮 | 含 `exception` 日志时图标标红叠红点；变更刷新日志并 `onEnhance(false)` | `✅ 已完成` |
| `PRF-23` | 全局脚本运行日志查看器 (`LogViewer`) | 居中/抽屉只读面板 | 点击全局 `Script` 卡片「控制台日志」图标 | 展示 `chainLogs['Script']` 的 `[level, log]` 列表，支持划词复制 | `error`/`exception` 标红 Chip；空日志 `<BaseEmpty />` | `✅ 已完成` |
| `PRF-24` | 双模式共享虚拟分组拖拽列表 (`GroupedVirtualList`) | 编辑器内右侧列表区 | 三大可视化编辑器共用 | `prepend`(绿)/`original`(灰不可拖)/`append`(绿) 三段虚拟滚动与同组索引映射拖拽 | 禁止跨分组拖拽；取消拖拽恢复快照 | `✅ 已完成` |

---

## 模块 E：连接监控（Connections）模块 (`CON-01` ~ `CON-12`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `CON-01` | 页头累计总流量指示条 | 连接检查器 `/connections` | 顶栏右侧速率/累计带 | 只读展示 `downTotal` 与 `upTotal` | 受 `pageVisible` 门控订阅 WS；无数据回退 `0`，WS 错 1s 重连 | `✅ 已完成` |
| `CON-02` | List / Table 视图切换 | 连接检查器 `/connections` | 顶栏切换图标组 | 切换表格虚拟视图与列表卡片视图 | 持久化 `localStorage['connections-setting']`；控制排序下拉与列管理按钮显隐 | `✅ 已完成` |
| `CON-03` | 一键关闭全部连接 (`Close All`) | 连接检查器 `/connections` | 顶栏红色按钮 | `useLockFn` 防并发调用 `closeAllConnections()` | 全状态可见可用，关闭后经 WS 差量移入 `closedConnections` | `✅ 已完成` |
| `CON-04` | 活跃/已关闭切换与清空已关闭 | 连接检查器 `/connections` | 顶栏 `Active \| Closed` 分段 + 工具栏 `[🗑 清空已关闭]` | 切换列表；**清空按钮置工具栏且只要 `closedConnections.length > 0` 即启用**（不再因搜索无果而消失） | 维护内存 500 条环形历史；切视图自动刷新/关闭不匹配检查器；保留 `pageVisible` 省流 | `✅ 已完成` |
| `CON-05` | 协议分段过滤（All / TCP / UDP） | 连接检查器 `/connections` | 工具栏分段控件 | 筛选 `all` / `tcp` / `udp` | 保持模块级 `savedNetworkFilter` 切页记忆 | `✅ 已完成` |
| `CON-06` | 连接关键词搜索（大小写/全词/正则） | 连接检查器 `/connections` | 工具栏 `BaseSearchBox` | 实时匹配 `host`、`destinationIP`、`process` | 保持 `usePageSearch('connections')`；非法正则标红，无果显 `<BaseEmpty />` 并藏列管理 | `✅ 已完成` |
| `CON-07` | 列表视图排序、行内关闭与相对时间 | 连接检查器 `/connections` (List 态) | 工具栏排序框 + `VirtualList` 行 | 排序（默认/↑速度/↓速度）；点行进详情(`domain`)，点进程进详情(`process`)；活跃行内直接关单连接 | 速度 `>= 100 B/s` 显示；`RelativeTime` 5s 定时器且后台暂停 | `✅ 已完成` |
| `CON-08` | 表格视图（12 列虚拟滚动/排序/调宽/行关闭） | 连接检查器 `/connections` (Table 态) | 主表 `ConnectionTable` | 保留 12 列定高虚拟滚动、点击表头 3 态排序、鼠标/触摸拖拽表头边缘改列宽；**新增表行悬停 `[✕]` 快速关闭活跃连接** | 宽度/显隐/顺序持久化 `localStorage`；点单元格按字段切入右侧检查器并实时切换不锁死 | `✅ 已完成` |
| `CON-09` | 表格列管理弹窗 (`ConnectionColumnManager`) | 连接检查器 `/connections` | 工具栏 `[⚙ 列管理]` -> 弹窗/抽屉 | 勾选显隐列、`@dnd-kit/react` 拖拽列序、`Reset to Default` | `isTableLayout && hasTableData` 显示；**至少保留 1 列防呆** | `✅ 已完成` |
| `CON-10` | 连接详情检查器 (`ConnectionDetail`) | 连接检查器 `/connections` -> 右侧 `WorkbenchDrawer` | 点击任意表格单元格/列表行滑出或停靠 | 展示 13 项可划词元数据、Tab/按钮切入「创建/修改规则」、活跃连接显「关闭连接」；**支持点击其他行直接热切换** | `!canAddRule` 时禁用建规则并区分提示 `noProfile` vs `noMetadata` | `✅ 已完成` |
| `CON-11` | 从连接快速创建/修改规则 (`ConnectionRuleDialog`) | 右侧 `WorkbenchDrawer` Tab 2（与主表并排对照） | 连接检查器内「快速规则」Tab / 按钮 | 4 维度（`domain`/`process`/`source`/`destination`）、`DOMAIN`/`SUFFIX`/`ROOT-DOMAIN(tldts)`、CIDR、策略 Autocomplete 写入 `option.rules` | 非 `rule` 模式告警；已有匹配切换修改模式并保留 `,no-resolve`；失效策略标红禁用保存 | `✅ 已完成` |
| `CON-12` | 从连接创建规则 — 加载/校验/竞态保护 | 右侧 `WorkbenchDrawer` Tab 2 | 规则表单生命周期 | 加载中禁用、失败显 `Alert + Retry`、输入实时校验、保存前后两次比对 `getProfiles()` 防切换配置写错 | 保存中禁止切换/关闭抽屉；配置变化抛 `profileChanged` | `✅ 已完成` |

---

## 模块 F：规则与内置应用分流（Rules）模块 (`RUL-01` ~ `RUL-09`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `RUL-01` | 三级 Tab 导航与可见刷新 (`RulesPage`) | 规则中心 `/rules` | 顶部视角分段导航（含实时计数） | `Domains`（默认）/ `Apps` / `Effective` 三视角切换；页面可见自动 `refreshRules()` | Tab 状态本地保持；修改配置即时写入 `patchVerge` 并同步刷新生效规则 | `✅ 已完成` |
| `RUL-02` | 代理域名管理 (`Domains` 视角左栏) | 规则中心 `/rules` (`Domains`) | 双栏布局左侧面板 | 批量输入清洗头插、子串搜索、`Reset Defaults` (`getDefaultProxyDomains`)、单删、规则预览 | 非法/全重报错；空/无匹配显 `<BaseEmpty />`；与 `AppProxyViewer` 双向同源 | `✅ 已完成` |
| `RUL-03` | 强制直连域名/CIDR (`Domains` 视角右栏) | 规则中心 `/rules` (`Domains`) | 双栏布局右侧面板 | 批量输入保留 `/`/`:` 置顶去重、单删、预览 `IP-CIDR`/`IP-CIDR6`/`DOMAIN-SUFFIX` | 空输入报错；空列表显示提示文本；不受左侧搜索影响 | `✅ 已完成` |
| `RUL-04` | Apps 视角 — 未启用 TUN 引导横幅 | 规则中心 `/rules` (`Apps`) | 左栏已纳管应用顶部横幅 | `!verge?.enable_tun_mode` 时展示：有权限一键开启 TUN，无权限调 `requestService` 安装服务 | `isTunModeAvailable` 区分按钮文案与执行分支 | `✅ 已完成` |
| `RUL-05` | Apps 视角 — 已安装应用搜索与手动进程添加 | 规则中心 `/rules` (`Apps`) | 右栏添加工作区顶部 | 输入搜索已安装应用候选（最多 100 条点击添加）或手动输入进程名添加 | **平台保真**：`getInstalledApps()` 仅 macOS 有效；Win/Linux 无应用时不渲染空边框容器并引导手动/目录添加；含 `,` 或重名报错 | `✅ 已完成` |
| `RUL-06` | Apps 视角 — 进程目录快捷开关 (`ProcessCatalogSection`) | 规则中心 `/rules` (`Apps`) | 右栏添加工作区下部 | 保留 `cli-tool`（全平台）与 `shared-process`（仅 macOS `webkit`）开关组与警告文案 | 未知 `entry.id` 降级显示 `entry.process`；静默保存并刷新规则 | `✅ 已完成` |
| `RUL-07` | Apps 视角 — 已添加应用启停与删除列表 | 规则中心 `/rules` (`Apps`) | 左栏已纳管应用列表 | 单应用 `Switch` 启停与垃圾桶删除 | 空列表文案；副标题优先 `app.path` 回退 `app.process` | `✅ 已完成` |
| `RUL-08` | Effective 视角 — 生效规则列表、搜索与回顶 | 规则中心 `/rules` (`Effective`) | 生效规则总览视图 | `BaseSearchBox`（按 `payload` 过滤）+ 虚拟列表（`lineNo`、`type`、着色 `proxy`、划词复制）+ `ScrollTopButton` | 无匹配/非法正则显 `<BaseEmpty />`；策略按 `REJECT` 红/`DIRECT`/5 色哈希着彩 | `✅ 已完成` |
| `RUL-09` | 规则集管理弹窗 (`ProviderButton` — 恢复挂载) | 规则中心 `/rules` (`Effective`) -> `WorkbenchDrawer` | `Effective` 工具栏 `[📦 规则集 Providers]` 按钮 | **正式恢复挂载**：抽屉内展示 Rule Providers（名称/规则数/更新时间/`vehicleType`/`behavior`）及单条/串行全部更新 | 无 Provider 返回 `null` 隐藏按钮；更新后 `refreshRules`+`refreshRuleProviders`+`syncRuntimeProviders` | `✅ 已完成` |

---

## 模块 G：内核日志（Logs）模块 (`LOG-01` ~ `LOG-06`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `LOG-01` | 实时日志采集暂停 / 恢复 (`Pause / Resume`) | 日志控制台 `/logs` | 页头实时状态胶囊 | 点击切换 `localStorage['clash-log'].enable`；暂停断 WS 但保留已有 1000 条内快照 | 恢复重建 `connect_logs(logLevel)` 并补拉 `getClashLogs()`；WS 错 1s 重连 | `✅ 已完成` |
| `LOG-02` | 日志排序方向切换与自动滚底 | 日志控制台 `/logs` | 页头排序图标按钮 | 切换升序/降序；升序且距底 `<=20px` 自动跟随新日志滚动 | 持久化 `clash-log.logOrder`；上翻历史自动暂停滚底 | `✅ 已完成` |
| `LOG-03` | 清空日志 (`Clear`) | 日志控制台 `/logs` | 页头清空按钮 | 清空前端快照显示（`refreshGetClashLog(true)`），不清空内核、不断 WS | 清空后显示 `<BaseEmpty />` | `✅ 已完成` |
| `LOG-04` | 日志级别筛选与内核级别联动指引 | 日志控制台 `/logs` | 工具栏级别分段 + **新增内核 `logLevel` 指示胶囊** | 过滤 `All/Debug/Info/Warn/Error`；**当所选低于内核 `logLevel` 时指示胶囊高亮并支持跳设置** | 同步消费与响应 `SettingClash` (`SET-12`) 写入的 `logLevel` | `✅ 已完成` |
| `LOG-05` | 日志搜索与关键词高亮 | 日志控制台 `/logs` | 工具栏 `BaseSearchBox` + 虚拟行 | **修复 `.toLowerCase()` 破坏 `matchCase` 的缺陷**，使过滤与 `LogItem` 高亮及正则完全一致 | 非法正则与空结果显 `<BaseEmpty />`；等级徽章语义着色 | `✅ 已完成` |
| `LOG-06` | 日志文本划词复制 + 悬停一键复制 | 日志控制台 `/logs` | 每条 `LogItem` | 保持 `userSelect: 'text'` 划词复制，并**行尾增补悬停一键复制图标** | 复制成功给予轻量 Feedback | `✅ 已完成` |

---

## 模块 H：设置（Settings）与全部 19 组弹窗 (`SET-01` ~ `SET-45`)

| 功能ID | 原功能简述 | 新 UI 归属页面/容器 | 新 UI 入口位置 | 新交互形态与组件 | 状态分支与平台保真要点 | 实现状态 |
|---|---|---|---|---|---|---|
| `SET-01` | 设置页分类导轨与单点挂载策略 | 设置工作台 `/settings` | 左侧分类导轨 (`system`/`clash`/`basic`/`advanced`/`all`) | 单分类限宽 `860px`，`all` 展开全宽；**19 个子面板句柄统一在工作台层去重挂载注册** | 搜索展示结果时隐藏主列表区；保留全套 `SettingsSearchContext` 注册能力 | `✅ 已完成` |
| `SET-02` | 设置页顶栏外链按钮（文档 / TG / GitHub） | 设置工作台 `/settings` | 顶栏右侧按钮组 | `openExternalUrl` 打开对应外链 | `useLockFn` 防并发与错误通知 | `✅ 已完成` |
| `SET-03` | 全局设置搜索与自动高亮抽屉穿透 | 设置工作台 `/settings` & `⌘K` | 顶部粘滞 `SettingsSearch` + `⌘K` | 按平台过滤、双语+别名检索、`Up/Down/Enter/Esc` 键盘导航、返回结果按钮；点选自动切分类+滑开右侧抽屉+`MutationObserver` 等 5s 高亮聚焦 | 目标禁用自动降级 `prerequisite`/`fallback`；关闭抽屉将焦点归还搜索框 | `✅ 已完成` |
| `SET-04` | 系统设置 — TUN 模式开关行 | 设置工作台 `/settings` (`system`) | 系统设置列表第 1 项 | 复用重构后 `ProxyControlSwitches`（开关 + `TunViewer` 齿轮 + 警告 + 卸载服务） | 同 `HOM-15` 全部权限/服务回滚分支 | `✅ 已完成` |
| `SET-05` | 系统设置 — 系统代理开关行 | 设置工作台 `/settings` (`system`) | 系统设置列表第 2 项 | 复用 `ProxyControlSwitches`（真实 OS 指示高亮 + 核心就绪校验 + `SysproxyViewer` 齿轮） | 同 `HOM-15` 全部队列与断连分支 | `✅ 已完成` |
| `SET-06` | 系统设置 — 应用代理 (`App Proxy`) 入口 | 设置工作台 `/settings` (`system`) | 系统设置列表第 3 项 `[管理]` | 点击滑开右侧抽屉承载 `AppProxyViewer` (`SET-27`) | 带 `TooltipIcon` 说明 | `✅ 已完成` |
| `SET-07` | 系统设置 — 开机自启 (`Auto Launch`) | 设置工作台 `/settings` (`system`) | 系统设置列表第 4 项 | `GuardState` + `Switch` 写 `verge.enable_auto_launch` | 失败显式回滚 `!e` 并抛错 | `✅ 已完成` |
| `SET-08` | 系统设置 — 静默启动 (`Silent Start`) | 设置工作台 `/settings` (`system`) | 系统设置列表第 5 项 | `GuardState` + `Switch` 写 `verge.enable_silent_start` | 失败回滚 | `✅ 已完成` |
| `SET-09` | Clash 设置 — 允许局域网 + 网卡入口 | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 1 项 | `GuardState` + `Switch` (`allow-lan`) + 旁侧 `LanRounded` 图标滑开 `NetworkInterfaceViewer` (`SET-30`) | 失败回滚 | `✅ 已完成` |
| `SET-10` | Clash 设置 — DNS 覆写开关与保护弹窗 | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 2 项 | `Switch` + 齿轮打开 `DnsViewer` (`SET-31`) + `confirmation_required` 时弹出保护确认 `BaseDialog` | 无当前 Profile / 更新中 / 确认框打开时禁用开关 | `✅ 已完成` |
| `SET-11` | Clash 设置 — IPv6 & 统一延迟开关 | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 3、4 项 | 分别 `GuardState` + `Switch` 写 `ipv6` 与 `unified-delay` | 失败回滚 | `✅ 已完成` |
| `SET-12` | Clash 设置 — 内核日志级别 (`Log Level`) | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 5 项 | `Select` (`debug/info/warning/error/silent`，旧 `warn` 规范化) 同步写 `useClashLog` 与 `patchClash` | 强耦合 Logs 页 WS 订阅重启 | `✅ 已完成` |
| `SET-13` | Clash 设置 — 端口配置入口 (`Port Config`) | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 6 项 | 只读展示 `useDisplayedMixedPort()`，点击滑开 `ClashPortViewer` (`SET-32`) | 自动 `blur()` 后开启抽屉 | `✅ 已完成` |
| `SET-14` | Clash 设置 — 外部控制 / CORS / Web UI / 内核入口 | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 7–9 项 | 整行/齿轮分别滑开 `ControllerViewer` (`SET-33`)、`HeaderConfiguration` (`SET-34`)、`WebUIViewer` (`SET-35`)、`ClashCoreViewer` (`SET-36`) | 内核行右侧展示 `version || '-'` | `✅ 已完成` |
| `SET-15` | Clash 设置 — UWP / GeoData / 隧道入口 | 设置工作台 `/settings` (`clash`) | Clash 设置列表第 10–12 项 | UWP 点击 `invoke_uwp_tool`；GeoData 行内异步 `updateGeo()`；Tunnels 滑开 `TunnelsViewer` (`SET-37`) | **UWP 仅 `OS === 'windows'` 可见**；GeoData 执行期行内转圈禁用 | `✅ 已完成` |
| `SET-16` | Verge 基础 — 界面语言 (14 语言) & 主题模式 | 设置工作台 `/settings` (`basic`) | Verge 基础第 1、2 项 | 14 语言 `Select` + `ThemeModeSwitch` (`light/dark/system`) | 实时联动全局主题、Monaco 与 `UpdateViewer` 语言分支 | `✅ 已完成` |
| `SET-17` | Verge 基础 — 托盘点击事件 (`Tray Click Event`) | 设置工作台 `/settings` (`basic`) | Verge 基础第 3 项 | 5 项行为 `Select` (`main_window`/`tray_menu`/`system_proxy`/`tun_mode`/`disable`) | **仅 `OS !== 'linux'`（Win/macOS）可见** | `✅ 已完成` |
| `SET-18` | Verge 基础 — 复制环境变量类型 | 设置工作台 `/settings` (`basic`) | Verge 基础第 4 项 | 标题复制图标 `copyClashEnv()` + 5 种 Shell `Select` (`bash/fish/nushell/cmd/powershell`) | Win 默认 `powershell`，余 `bash`；复制 1s 成功提示 | `✅ 已完成` |
| `SET-19` | Verge 基础 — 默认启动页 (`Start Page`) | 设置工作台 `/settings` (`basic`) | Verge 基础第 5 项 | 动态枚举 `navigationItems` 7 页面选择默认首页 | 失败回滚 | `✅ 已完成` |
| `SET-20` | Verge 基础 — 启动脚本 (`Startup Script`) | 设置工作台 `/settings` (`basic`) | Verge 基础第 6 项 | 禁用框显路径 + `browse` 选 `.sh/.bat/.ps1` + 非空显 `clear`；**补充 `patchVerge` 异常捕获提示** | 仅路径非空显示 `clear` | `✅ 已完成` |
| `SET-21` | Verge 基础 — 主题 / 布局 / 杂项 / 快捷键入口 | 设置工作台 `/settings` (`basic`) | Verge 基础第 7–10 项 | 点击分别滑开 `ThemeViewer` (`SET-38`)、`LayoutViewer` (`SET-39`)、`MiscViewer` (`SET-40`)、`HotkeyViewer` (`SET-41`) | **消除重复挂载**，由 `SettingsPage` 单点挂载 | `✅ 已完成` |
| `SET-22` | Verge 高级 — 备份 / 运行时配置 / 三大目录 | 设置工作台 `/settings` (`advanced`) | Verge 高级第 1–5 项 | 滑开 `BackupViewer` (`SET-42`)、弹出 `ConfigViewer` (`SET-43`)、打开配置/内核/日志目录 | 异步目录调用自动行内 loading | `✅ 已完成` |
| `SET-23` | Verge 高级 — 检查更新 (`Check Updates`) | 设置工作台 `/settings` (`advanced`) | Verge 高级第 6 项 | 异步调用 `checkUpdate()` 并更新时间戳；有新版打开 `UpdateViewer` (`SET-45`)，否则提示最新 | 检查期禁用转圈；异常 `showNotice.warning` | `✅ 已完成` |
| `SET-24` | Verge 高级 — DevTools / 轻量模式 / 退出应用 | 设置工作台 `/settings` (`advanced`) | Verge 高级第 7–9 项 | 打开开发者工具；滑开 `LiteModeViewer` (`SET-44`)；退出应用 `exitApp()` | 保持无确认直接退出逻辑（可选轻提醒或保持契约一致） | `✅ 已完成` |
| `SET-25` | Verge 高级 — 导出诊断信息 (`Export Diagnostics`) | 设置工作台 `/settings` (`advanced`) | Verge 高级第 10 项标题复制按钮 | 仅标题旁复制图标触发 `exportDiagnosticInfo()` 写剪贴板（整行不可点） | 成功 1s 提示 `copySuccess` | `✅ 已完成` |
| `SET-26` | Verge 高级 — 版本号展示与复制 | 设置工作台 `/settings` (`advanced`) | Verge 高级第 11 项 | 展示 `v{version}`；点击复制图标写入系统剪贴板 | 成功提示 `versionCopied` | `✅ 已完成` |
| `SET-27` | 弹窗面板：`AppProxyViewer`（8 组控件） | 设置工作台 -> `WorkbenchDrawer` | `SET-06` 或搜索穿透打开 | 完整承载：TUN 横幅、已加应用列表、已安装应用搜索(100条)、手动进程、进程目录、代理域名(+恢复默认)、直连条目、取消/保存 | 平台同 `RUL-05/06`；保存 loading `patchVerge` | `✅ 已完成` |
| `SET-28` | 弹窗面板：`TunViewer`（重置 + 10 字段） | `WorkbenchDrawer` (首页/设置共享) | `HOM-15` / `SET-04` 齿轮触发 | 保持「恢复默认（立即 `patchClash`）」及全部 10 字段（`stack`/`dnsMode`/`device`/`autoRoute`/`autoRedirect`/`strictRoute`/`autoDetectInterface`/`dnsHijack`/`mtu`/`routeExcludeAddress`） | **`autoRedirect` 仅 Linux 可见**；`!autoRoute` 禁用 `autoRedirect` 与 CIDR 编辑；校验 CIDR 阻断保存；保存触发 `enhanceProfiles` | `✅ 已完成` |
| `SET-29` | 弹窗面板：`SysproxyViewer`（状态+9 控件+PAC 编辑器） | `WorkbenchDrawer` + 内嵌 `EditorViewer` | `HOM-15` / `SET-05` 齿轮触发 | 保持状态面板、本机 IP 候选 `proxyHost`、PAC/Guard/Duration/DefaultBypass/BypassCheck/`BaseSplitChipEditor`/PAC 编辑（占位符替换） | 未启系统代理仅 `proxyHost` 可改；裸 IPv6 加 `[]`；关闭后微任务提交失败回滚 | `✅ 已完成` |
| `SET-30` | 弹窗面板：`NetworkInterfaceViewer` | `WorkbenchDrawer` (只读) | `SET-09` `LanRounded` 图标触发 | 顶栏切换 `IPv4`/`IPv6`；网卡/IP/MAC 列表 + 逐行复制按钮 | 加载转圈；空数据 `<BaseEmpty />` | `✅ 已完成` |
| `SET-31` | 弹窗面板：`DnsViewer`（24 字段+YAML+校验） | `WorkbenchDrawer` (加宽/全高) | `SET-10` 齿轮触发 | 保持 `initializing` (`data-search-ready`)、重置草稿、可视化 24 字段 <-> `MonacoEditor` YAML 切换、保存写盘 + `validateDnsConfig()` 内核校验 | 校验失败提取 `level=error/fatal` 报错并**阻断关闭**；已开覆写时立即 `applyDnsConfig(true)` | `✅ 已完成` |
| `SET-32` | 弹窗面板：`ClashPortViewer`（5 端口+防冲突） | `WorkbenchDrawer` | `SET-13` 点击输入框触发 | 5 行（输入+随机 `1025..65535`+开关）：`mixedPort`(锁开+偏移提示)、`socks`、`http`、`redir`、`tproxy` | **`redir` 仅 macOS/Linux；`tproxy` 仅 Linux**；校验 `1..65535`、不重复与端口占用 `conflict` 保持打开 | `✅ 已完成` |
| `SET-33` | 弹窗面板：`ControllerViewer` | `WorkbenchDrawer` | `SET-14` 外部控制整行触发 | 启用 `Switch`（关时禁用下两项）、`controller` + 复制、`secret` 明文 + 复制；保存两段提交 | 开启态地址/密钥非空校验；2s 复制 Snackbar | `✅ 已完成` |
| `SET-34` | 弹窗面板：`HeaderConfiguration` (CORS) | `WorkbenchDrawer` | `SET-14` 外部控制旁齿轮触发 | `allowPrivateNetwork` 开关 + 动态 `allowedOrigins` 增删行 + 3 个 `DEV_URLS` 说明；保存合并并自动 `restartCore()` | 保存自动重启内核并刷新 Clash | `✅ 已完成` |
| `SET-35` | 弹窗面板：`WebUIViewer` & `WebUIItem` | `WorkbenchDrawer` | `SET-14` Web UI 整行触发 | 新建（编辑禁用）、空态提示、打开（替换 `%host`/`%port`/`%secret` 校验 `clashInfo`）、行内编辑、直接删除 | 端口空回退 `9097`；`secret` URL 编码 | `✅ 已完成` |
| `SET-36` | 弹窗面板：`ClashCoreViewer` | `WorkbenchDrawer` | `SET-14` Clash 内核旁齿轮触发 | 顶栏更新内核（按 `report.upgraded` 提示）& 重启内核（互斥禁用）；`Mihomo` / `Mihomo Alpha` 切换先断连再切核+500ms 刷新 | 切换中禁用全部项；返回错误字符串中止并提示 | `✅ 已完成` |
| `SET-37` | 弹窗面板：`TunnelsViewer` | `WorkbenchDrawer` | `SET-15` 隧道转发整行触发 | 已有列表删行 + 折叠添加表（协议/本地与目标地址端口/代理组/代理节点）+ `probeListener` 端口占用探测 + 保存 `patchClash` | 无隧道自动展开添加；不可交互节点置灰 | `✅ 已完成` |
| `SET-38` | 弹窗面板：`ThemeViewer` | `WorkbenchDrawer` + 内嵌 CSS 编辑器 | `SET-21` 主题设置触发 | 8 颜色预览输入 + 字体（均支持 `Enter` 直存）+ `editCss` 打开内嵌 CSS `EditorViewer`（内保存更新草稿，外保存写 `patchVerge`） | 占位取当前模式默认配色 | `✅ 已完成` |
| `SET-39` | 弹窗面板：`LayoutViewer`（17 项即时保存） | `WorkbenchDrawer` (只读底栏) | `SET-21` 布局设置触发 | 完整保留全部 17 项 `GuardState` 即时保存控件（标题栏/流量/内存/组图标/失焦暂停/Toast 4 角/悬停导航与延迟/导航图标与折叠/托盘样式与网速/托盘组与内联/3 类自定义托盘图标） | **托盘图标样式与网速仅 macOS 可见**；首次打开才懒读自定义图标路径；关闭悬停禁用延迟 | `✅ 已完成` |
| `SET-40` | 弹窗面板：`MiscViewer`（13 字段） | `WorkbenchDrawer` | `SET-21` 杂项设置触发 | 一次性保存全部 13 字段：应用日志级/体积/文件数、自动断连、自动切组、自动更新、内置增强、代理列数(`6`/1..5)、自动清日志、自动延迟开关与间隔(`!enable`禁)、默认测速 URL 与超时 | 数值字段最小值边界钳制（如 `>=1`） | `✅ 已完成` |
| `SET-41` | 弹窗面板：`HotkeyViewer` & `HotkeyInput` | `WorkbenchDrawer` | `SET-21` 快捷键设置触发 | 全局快捷键开关（**修复每次打开抽屉同步 `enable_global_hotkey`**）+ 8 项组合键采集（`PLUS` 转义）+ 单项清空 + 保存 | `HotkeyInput` 阻止默认按键传播，`onKeyUp` 提交 | `✅ 已完成` |
| `SET-42` | 弹窗面板：备份与恢复 5 组件联动 | `WorkbenchDrawer` + 历史/WebDAV 二级抽屉或弹窗 | `SET-22` 备份设置 / 搜索穿透触发 | 完整保留 `BackupViewer`、`AutoBackupSettings`（3 即时项）、`BackupHistoryViewer`（Local/WebDAV Tab、8条分页、导出/确认删/确认恢复后 1s 自动 `restartApp()`）、`BackupWebdavDialog`+`BackupConfigViewer` | 注册全部 3 搜索 ID；共享 `webdav_status_cache`；WebDAV 未改显示备份+测试，已改显示保存（全空清空配置） | `✅ 已完成` |
| `SET-43` | 弹窗面板：`ConfigViewer` | 全屏/大模态 (`EditorViewer` 只读) | `SET-22` & `PRF-06` 共用 | 调 `getRuntimeYaml()` 只读 YAML 查看与窗口最大化切换 | 加载遮罩；失败显错误注释；禁编辑工具栏 | `✅ 已完成` |
| `SET-44` | 弹窗面板：`LiteModeViewer` | `WorkbenchDrawer` | `SET-24` 轻量模式设置触发 | 「立即进入」(`entry_lightweight_mode`) + 「自动进入」开关 + 「延迟分钟数」（仅开关开启可见）+ 动态分钟说明 | 非法数字回退 `1` | `✅ 已完成` |
| `SET-45` | 弹窗面板：`UpdateViewer` | 居中/抽屉更新面板 | TopBar `UpdateButton` & `SET-23` 共用 | 版本号+Release 外链+Markdown 日志（**保持仅 `activeLanguage === 'zh'` 渲染正文，余语言显通用提示**）+ 进度条 + 取消下载/安装中禁用取消 + 安装完成 `restartApp()` | 处理 `update_changed` 自动重查；共享全局 `UpdateStateProvider` | `✅ 已完成` |
