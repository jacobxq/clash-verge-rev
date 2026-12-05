# Clash Verge Rev UI 与交互重构设计方案 (`UI_REDESIGN_SPEC.md`)

> **Phase 1 交互设计方案（只出方案，不写实现）** — 本方案严格基于 [FUNCTION_INVENTORY.md](file:///Volumes/sandisk/tool/clash-verge-rev/FUNCTION_INVENTORY.md) 中的 **165 条功能契约** 设计，保证功能 100% 保真、业务逻辑/接口契约/数据结构/存储键零改动，仅对**表现层与交互层**进行彻底的架构级重构。

---

## 一、设计愿景与重构原则：为什么这不是“换肤”

新架构命名为 **ProxyDeck Workbench（命令优先的桌面网络工作台）**。

旧版 UI 虽然具备完整能力，但在信息架构与交互流程上存在明显的结构性债务；下表对比了旧结构与新工作台的核心范式跃迁：

| 维度 | 旧版 UI 结构痛点 | 新版 **ProxyDeck Workbench** 重构设计 |
|---|---|---|
| **导航与控制冗余** | 系统代理、TUN、代理模式在 Sidebar Quick Bar、Home Hero、Home 卡片、Settings 4 处重复堆叠；Sidebar 混合了导航、控制按钮与波形图（折叠后更新按钮与流量完全消失） | **三层工作台外壳**：顶部 44px「全局指挥与遥测条 (`Command & Telemetry TopBar`)」唯一承载全局保护状态、模式切换、`⌘K` 命令面板、实时速率微缩遥测与持久化更新胶囊；左侧 Rail 纯粹承担导航与核心健康指示 |
| **模态打断（Dialog Hell）** | 25+ 功能全部采用居中遮罩弹窗（连接详情、连接建规则、Proxy/Rule Providers、19 组设置弹窗等），遮挡底层实时表格与上下文，无法对照查看 | **右侧滑入检查器 (`WorkbenchDrawer`) + 居中编辑器分流**：连接详情/建规则、订阅检查器、Proxy/Rule Providers、19 个设置子面板全部迁入可并行对照的**右侧滑入抽屉/停靠面板**；仅危险确认、强制服务恢复 (`ServiceMigrationDialog`/`SysproxyPrivilegeDialog`) 与全屏 Monaco/可视化规则编辑器保留居中模态 |
| **隐藏交互与低发现性** | Profile 的 14 项能力藏在右键菜单；「点击更新时间看下次更新」无任何可点击提示；`Rule ProviderButton` 完整写好却未挂载；代理组 `delay<200` 过滤语法无人知晓 | **显性化工作台 + 保留肌肉记忆**：Profile/Proxy/Rule/Log 将高频操作显性提升到工作台 Inspector、工具提示条与快捷徽标中，**同时完整保留**原有右键菜单、双击与拖拽习惯 |
| **多视图割裂** | Proxies 的 `Split` / `List` / `Chain` 行为不一致（如 Split 不走虚拟列表且静默吞无效 URL、单列缺 `📌` 标记、Chain 失败用原生 `alert()`）；Connections 表格行不能直接断开 | **同构组件契约**：统一 Node Tile（单列/多列共享 `📌`、Timeout、能力徽章）、修复 Split 虚拟化与 URL 校验反馈、替换 Chain 原生 `alert()` 为内联 Alert + Notice、Connections 表格增加悬停断连 |
| **状态反馈碎片化** | 部分页面用 `alert()`、部分用 `Snackbar`、部分用 `NoticeManager`，长文本或网络错误缺乏一致的恢复路径 | **统一 6 态契约矩阵**：Loading / Empty / Error / Success / Disabled / Permission-Insufficient 全站收敛到一致的视觉与交互原语 |

### 严守边界声明（不臆造、不改契约）
- **零改动清单**：不新增业务功能；不修改 `src-tauri/` 后端、`src/services/bindings.ts` / `cmds.ts`、`src/store/` Reducer 与 `AppDataProvider` 数据契约、`useEventBus` 12 条事件监听、Verge/Clash 配置字段及全部 15 组 `localStorage` Key。

---

## 〇、实现现状（2026-12-04 入口收敛后，以本节为准）

本节记录已落地的最终入口分配；后文各章节中与本节冲突的「设计设想」均已废弃。

| 功能 | 唯一入口 | 已移除的重复入口 |
|---|---|---|
| 系统代理 / TUN 开关 | 顶栏保护状态胶囊 → 弹层开关 | Home Hero 两个 pill、Home「网络设置」卡、Settings 两个开关行、`⌘K` 命令、旧侧栏 Quick Bar |
| 代理模式（Rule / Global / Direct） | 顶栏分段控件（Proxies 页保留页内分段控件） | Home Hero、Home「代理模式」卡、`⌘K` 三条模式命令、顶栏弹层内的窄屏备用副本 |
| 实时流量 | 顶栏速率胶囊 → 流量图弹层；Home 流量统计卡 | Home Hero 速度条 |
| 轻量模式 | 顶栏图标 + Settings 详细设置 | Home 标题栏图标、`⌘K` |
| 主题 / 侧栏折叠 | 顶栏图标 / Rail 底部按钮 | `⌘K` 两条命令 |
| 页面导航 | 左侧 Rail | —（`⌘K` 保留导航作为快捷跳转） |

- **`⌘K` 范围已收窄**：仅承载「页面导航 + 重启内核」。不再消费代理模式、代理开关、主题、布局与 `settingsCatalog`；因此第四章 F2 / F8 与 7.2 中「`⌘K` 消费模式、代理开关与 `settingsCatalog`」的设想不成立，深层设置请用 Settings 页内 `SettingsSearch` + 右侧 `WorkbenchDrawer`。
- **Settings 页不再提供系统代理 / TUN 开关**，仅保留详细配置入口：`系统代理 → 设置`（PAC / bypass）、`虚拟网卡模式 → 设置`（stack / DNS 劫持等）、`卸载服务`（服务已安装时显示）。
- **回滚开关已删除**：`src/ui/workbench/feature-flags.ts`、`cv-workbench-legacy` 存储键、`isWorkbenchModuleEnabled` 与旧侧栏 `LayoutSidebar` 均已移除，7.3 的「新旧壳层可切换隔离边界」不再适用；各页面的 legacy 分支与旧侧栏样式（`.the-logo` / `.the-quick-bar` / `.the_titlebar`）一并清理。
- **Home 页结构**：Hero Banner 整块移除，页面从「流量卡 + 当前代理卡」开始，订阅卡独占一行；`home_cards` 的 `network` / `mode` 开关已从卡片设置抽屉移除（后端字段为 `serde_json::Value`，旧配置残留键不会报错）。

---

## 二、新的信息架构与导航模型（IA & Navigation）

### 2.1 三层工作台外壳架构图

```mermaid
flowchart TD
  Shell["ProxyDeck Workbench 外壳"] --> TopBar["1. 顶部全局指挥与遥测条 (44px, 可拖拽)"]
  Shell --> Rail["2. 左侧工作区导轨 (208px 展开 <-> 60px 折叠)"]
  Shell --> Stage["3. 主工作台舞台 + 右侧检查器"]

  TopBar --> TB1["OS 窗口控制区 (macOS 左 / Win+Linux 右)"]
  TopBar --> TB2["保护状态胶囊 (Sysproxy/TUN 快速弹出开关)"]
  TopBar --> TB3["全局代理模式 (Rule / Global / Direct)"]
  TopBar --> TB4["全局命令面板触发器 (⌘K / Ctrl+K)"]
  TopBar --> TB5["实时遥测胶囊 (↑/↓/Mem + 点击切迷你波形)"]
  TopBar --> TB6["持久化更新胶囊 + 主题切换 + 轻量模式"]

  Rail --> R1["分组路由导航 (Control / Configuration / Telemetry)"]
  Rail --> R2["右键上下文菜单 & DnD 排序模式 (verge.menu_order)"]
  Rail --> R3["底部 Core 与当前配置状态锚点"]

  Stage --> Pages["7 个核心工作台页面 (/, /proxies, /profile, /rules, /connections, /logs, /settings)"]
  Stage --> Drawer["右侧滑入/停靠检查器 (WorkbenchDrawer)"]
  Stage --> Modal["居中模态层 (仅危险确认 / 服务修复 / 全屏编辑器)"]
```

### 2.2 信息架构组织逻辑与改进点

1. **为什么拆出「顶部全局指挥与遥测条 (`44px`)」？**
   - **空间与功能解耦**：旧版把“代理模式 / Sysproxy / TUN / 流量波形”全塞进左侧边栏底部，一旦侧边栏折叠（`72px`），上述高频控件和更新按钮全部被 `display: none` 隐藏。新设计将全局实时状态与一键开关上移至常驻顶栏：无论侧边栏是否折叠、用户当前停留在哪个页面（看日志、查连接或改规则），**一键切换节点模式、查看速率、进入更新弹窗（`UpdateButton`）或唤起 `⌘K` 命令面板**始终 1 步可达。
   - **消除 `⌘K`/`Ctrl+K` 快捷键冲突**：经核对 `src/utils/disable-webview-shortcuts.ts`（`SHL-03`），拦截列表为 `F5/F7/Alt+Arrow/Ctrl+F/G/H/J/P/Q/R/U`，**`Cmd/Ctrl + K` 完全安全可用**。通过命令面板，用户可不切页面直接搜索路由、切换 Mode/Sysproxy/TUN、触发更新或直接跳转某一条 `settingsCatalog` 设置项。
2. **为什么左侧导航 Rail 采用「心智分组 + 自定义降级扁平列表」？**
   - 默认排序（`isDefaultOrder === true`）下，7 个路由按代理工程师的认知闭环分成 3 组：
     - **控制与运行（Control）**：概览工作台 `/`、节点与路由 `/proxies`
     - **配置与策略（Configuration）**：配置订阅 `/profile`、分流与应用规则 `/rules`
     - **观测与系统（Telemetry & System）**：连接监控 `/connections`、内核日志 `/logs`、系统设置 `/settings`
   - **完全兼容 `verge.menu_order`（`SHL-10`）**：一旦用户通过右键解锁并拖拽重排导航顺序（或配置文件中已有自定义 `menu_order`），Rail 自动切换为扁平可排序列表以忠实反映用户自定义的跨组顺序；点「恢复默认排序」即恢复三段心智分组。
3. **为什么将核心工作流从「居中遮罩弹窗」重构为「Master-Detail + 右侧检查器 (`WorkbenchDrawer`)」？**
   - 在连接排查（点击某行 -> 看 13 项详情 -> 创建规则）、配置管理（选订阅 -> 编辑规则/节点/脚本/预览详情）及设置搜索（搜到 `DNS` / `WebDAV` -> 边改边对照）中，居中大弹窗强行打断视觉上下文。`WorkbenchDrawer` 作为统一右侧抽屉/停靠面板，让列表与配置面板并排共处、无缝切换目标行而不必反复开关弹窗。

---

## 三、逐页面新布局草图（ASCII Wireframes & 组件形态）

### 3.0 全局外壳 (`Layout`) 与 `⌘K` 命令面板

```text
+---------------------------------------------------------------------------------------------------+
| [● ● ●]  [🟢 TUN 保护中 ▾]  [ Rule | Global | Direct ]   [ ⌘K 搜索页面/节点/设置... ]  ↑1.2M ↓8.4M [New] ☀ 🪶 |  <- 44px 可拖拽顶栏
+---------------+-----------------------------------------------------------------------------------+
| [Clash Verge] |                                                                                   |
|  CONTROL      |                                                                                   |
|  ▪ 概览       |                                                                                   |
|  ▪ 代理  [12] |                        <Active Workbench Page Canvas>                             |
|               |                                                                                   |
|  CONFIG       |                                                                                   |
|  ▪ 订阅   [4] |                                                     +---------------------------+ |
|  ▪ 规则 [320] |                                                     | [WorkbenchDrawer] (可选)  | |
|               |                                                     | 右侧停靠 / 滑入检查器      | |
|  TELEMETRY    |                                                     | (连接详情/建规则/设置表单/  | |
|  ▪ 连接       |                                                     |  Providers/Profile 面板)  | |
|  ▪ 日志       |                                                     +---------------------------+ |
|  ▪ 设置       |                                                                                   |
| ------------- |                                                                                   |
| 🟢 Core 运行中 |  [折叠 ◀]                                                                         |
+---------------+-----------------------------------------------------------------------------------+
```

- **OS 自适应细节**：
  - `decorated === false` 时渲染上述顶栏窗口控制按钮（`macOS` 居左红黄绿逻辑顺序；`Windows/Linux` 居右最小化/最大化/关闭）；`decorated === true` 时隐藏自定义窗口控制按钮，顶栏其余功能（保护胶囊、模式、`⌘K`、遥测、更新、主题、轻量模式）仍保留在工作台工具首行。
  - `Linux` 无边框非最大化态保留 8 向缩放手柄（`SHL-06`）与根容器 `10px` 圆角（`SHL-05`）。
  - 顶栏「遥测胶囊」点击可弹出/展开 **Traffic Telemetry Popover**（完整保留 `TrafficGraph` 30 点平滑/折线点击切换、上传/下载与内存占用的开关门控 `SHL-12`），因此即使折叠左侧 Rail，实时波形与内存监控依然随时可达。

---

### 3.1 概览工作台（Overview Workbench, `/`）

将原有 10 张平铺堆叠卡片重构为「**三区任务控制台（Mission Control Canvas）**」，严格遵循 `verge.home_cards` 的 9 个开关与 Bento 自适应网格：

```text
+---------------------------------------------------------------------------------------------------+
| 概览工作台                                                             [⚙ 定制卡片] [?] [🪶 轻量模式] |
+---------------------------------------------------------------------------------------------------+
| [ 状态中枢条 (HomeHeroBanner 升级版，始终可见) ]                                                    |
|  🟢 已通过 TUN 保护   当前订阅: Airport-Pro   主链路: [🚀 节点选择 → HK-01 ↗]    [Sysproxy] [TUN]  |
+---------------------------------------------------------------------------------------------------+
| ZONE 1: 实时遥测与路由舞台 (7 : 5 响应式双栏，单开自动撑满 12 列)                                    |
| +---------------------------------------------------+ +-----------------------------------------+ |
| | 实时流量舞台 (EnhancedTrafficStats)      [10m ▾] | | 活跃路由链 (CurrentProxyCard) [📶][⚡][⇅][↗] | |
| | [↑ 124KB/s] [↓ 3.4MB/s] [连接 42] [累计] [内存]   | | 节点: HK-01 (trojan) [UDP][TFO]  [48ms] | |
| | ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ | | 入口规则组: [🚀 节点选择 (Default · 18) ▾] | |
| | ~~~~~~ Canvas 流量曲线 (悬停十字准星 / 风格切换) ~ | | 跳板/叶级 : [HK-01 ·········· 48ms 📌 ▾] | |
| +---------------------------------------------------+ +-----------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
| ZONE 2: 控制与订阅条 (Operational Control Strip, 3 等分按开关自适应)                                |
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
| | 当前订阅 (HomeProfileCard)  | | 网络控制 (ProxyTunCard)     | | 出站模式 (ClashModeCard)      | |
| | Airport-Pro ↗   [管理订阅]  | | [系统代理 ●] | [TUN 模式 ●] | | [Rule]   [Global]   [Direct]  | |
| | 120GB / 500GB ████░ 24%     | | 说明文字 + [?]              | | 当前模式详细路由说明文案       | |
| | 到期 2027-01 · [↻ 5分钟前]  | | 开关 + [⚙设置] + [⚠/🗑服务] | |                               | |
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
+---------------------------------------------------------------------------------------------------+
| ZONE 3: 诊断与探测甲板 (Probe & Diagnostics Deck, 4 : 4 : 4 自适应)                                 |
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
| | 出口 IP 探测 (IpInfoCard)   | | 网站连通性 (TestCard) [⚡][+] | | 诊断甲板 (Clash / System Tab) | |
| | 🇭🇰 香港  [•••••• 👁] [↻]   | | [Apple] [GitHub] [Google]   | | 版本/代理地址/端口/时长/规则数 | |
| | ASN / ISP / 坐标 / [自动 5m] | | [YouTube] (可拖拽重排/右键)  | | OS / 自启Chip / [Sidecar→安装] | |
| +-----------------------------+ +-----------------------------+ +-------------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

- **核心交互改进**：
  1. `HomeProfileCard` 的更新时间由隐蔽纯文本升级为带刷新图标的显性可点击微胶囊 `[↻ 5分钟前]`（功能等价于点击刷新 `HOM-18`）；有 `home` 链接时标题旁显式展示外链小图标。
  2. `SystemInfoCard` 的 Sidecar 安装服务在保留点击文字触发的同时，额外展示紧凑 `[安装服务]` 动作胶囊（`HOM-23`），消除用户“不知道带下划线文字可以点”的发现性盲区。
  3. 修复 `EnhancedCanvasTrafficGraph` 三层嵌套点击冒泡导致边缘点击偶发抵消的问题（`HOM-07`），统一在图表根交互层处理。
  4. `IpInfoCard` 在保留原有隐私遮罩（`👁`）与四重门控倒计时基础上，支持点击 IP 文本或旁侧小按钮一键复制（`HOM-19`）。

---

### 3.2 代理节点与路由工作台（Routing & Proxies Studio, `/proxies`）

彻底重构三大子形态，消除 `Split`、`List` 与 `Chain` 之间的交互断层：

```text
+---------------------------------------------------------------------------------------------------+
| 代理节点工作台                      [模式: Rule | Global | Direct]  [分栏 | 列表]  [⛓ 链式]  [📦 集合] |
+---------------------------------------------------------------------------------------------------+
| (形态 A: Rule 分栏工作台 — Master-Detail, 默认态)                                                  |
| +-------------------------+ +-------------------------------------------------------------------+ |
| | 代理组目录 (256px)       | | 🚀 节点选择 (Selector)            [📍定位] [⚡测速] [⇅排序] [👁] [🌐URL] | |
| | 🔍 组内节点过滤...       | | [🔍 搜索节点或输入 delay<200 / type=ss ...  Aa | ab | .*]         | |
| | ----------------------- | | [可选自定义测速 URL 输入框 (当展开时显示)]                         | |
| | ▸ 🚀 节点选择   HK-01   | | +--------------------+ +--------------------+ +------------------+  | |
| |   📺 流媒体     SG-02   | | | HK-01     📌  42ms | | HK-02         85ms | | SG-01    Timeout |  | |
| |   🎮 游戏加速   JP-01   | | | trojan · UDP · TFO | | vless · UDP        | | ss               |  | |
| |   🤖 AI 服务    US-01   | | +--------------------+ +--------------------+ +------------------+  | |
| |                         | | (虚拟滚动自适应网格: 严格遵守 proxy_layout_column 或自动列数)       | |
| +-------------------------+ +-------------------------------------------------------------------+ |
|                                                                                                   |
| (形态 B: 经典列表/Global 视图 — StickyVirtualList)                                                |
| - 吸顶组头保留「拖拽手柄互换左右布局 (PRX-07)」并展示微弱手柄提示；右侧保留字母/Emoji 悬浮导航器       |
| - 修复单列 ProxyItem 缺失的 📌 固定标记与 Timeout(0ms) 展示，使其与多列卡片完全对等                     |
|                                                                                                   |
| (形态 C: 链式代理工作台 — 左源池 + 右可视化跳板流水线)                                              |
| +-----------------------------------------------+ +---------------------------------------------+ |
| | [选择来源代理组 ▾] (Rule 模式 Selector/URLTest) | | 跳板链构建器 (Entry → Relay → Exit) [清空][关闭] | |
| | 点击节点加入右侧链路（重复节点顶部提示）           | | [🟢 Entry] Node A (42ms)           [⋮⋮][🗑] | |
| |                                               | |                 ↓                            | |
| | +-------------------+ +-------------------+   | | [🟡 Exit ] Node B (88ms)           [⋮⋮][🗑] | |
| | | Node A            | | Node B            |   | | [内联 Alert 提示 / 失败错误]  [🔗 应用并连接]  | |
+-----------------------------------------------+ +---------------------------------------------+ |
```

- **右侧 `Proxy Providers` 抽屉**：点击顶栏 `[📦 集合]` 滑出 `WorkbenchDrawer`，展示所有代理集订阅流量、到期日、进度条与单条/全部更新（`PRX-14`）；`unavailable` 状态保持警告禁用态，空集合且可用时保持隐藏规则不变。
- **修复旧版差异**：`ProxySplitView` 接入虚拟滚动及 `proxy_layout_column` 列数策略，非法自定义测速 URL 统一弹出 `showNotice.warning`（与 `ProxyHead`/`ProxyGroupTools` 对齐），`ProxyChain` 错误提示统一由原生 `alert()` 改为内联 `Alert` + `showNotice.error`。

---

### 3.3 配置订阅工作台（Profiles Studio, `/profile`）

从“一排黑盒卡片 + 14 项右键隐藏菜单”重构为「**Omnibar 导入坞 + Master-Detail 配置检查器**」：

```text
+---------------------------------------------------------------------------------------------------+
| 配置订阅   [🔄 全部更新] [📄 运行时配置] [🔥 重新激活] [☑ 批量管理] [⚠ 紧急恢复(仅错误/陈旧时)]       |
+---------------------------------------------------------------------------------------------------+
| [URL 输入框: 粘贴订阅链接...               📋/✕]  [ 导入 ]  [ + 新建 ]  |  [📥 拖拽 .yaml/.yml 到此导入] |
+---------------------------------------------------------------------------------------------------+
| 订阅配置列表 (拖拽手柄可排序，支持批量多选)        | 选中配置检查器 (Docked Profile Inspector)        |
| +---------------------+ +---------------------+ |  当前选中: Airport-Pro (Remote)       [立即应用] |
| | ● Airport-Pro  [↻][⋮]| |   Backup-YAML  [↻][⋮]| |  来源: sub.example.com  [🌐 主页] [📱 二维码]    |
| | sub.example.com     | | local file          | |  流量: 120GB / 500GB  到期: 2027-01-01           |
| | 120G/500G 2027-01-01| | 3 天前               | |  更新周期: [↻ 上次: 5m前 ↔ 下次: 23h后] (显性切换)|
| | ████░░░░░ [5分钟前] | |                     | | ------------------------------------------------ |
| +---------------------+ +---------------------+ |  同步更新: [直连更新]  [通过代理更新]            |
|                                                 |  配置管线编辑 (Pipelines):                       |
|                                                 |   • [主配置文件 YAML]          (Edit File)       |
|                                                 |   • [规则覆写 Rules] [节点 Proxies] [组 Groups]  |
|                                                 |   • [单配置扩展 YAML]          [单配置脚本 JS]   |
|                                                 |  外部与危险: [系统打开文件]  [编辑信息]  [删除配置] |
+-------------------------------------------------+-------------------------------------------------+
| 全局增强管线 (Pinned Global Enhancement Strip)                                                     |
|  [⚙ 全局扩展配置 Merge (双击/点击编辑 | 右键菜单)]    [📜 全局扩展脚本 Script (🔴异常徽标 | 📋控制台日志)] |
+---------------------------------------------------------------------------------------------------+
```

- **关键交互跃迁**：
  - **显性化所有 14 项菜单动作**：用户选中任意配置卡片，右侧检查器立即平铺展示该配置的全部编辑管线与更新方式；**同时完整保留**卡片右键菜单与 `⋮` 按钮（支持对非当前选中卡片直接操作）。
  - **显性化“下次自动更新时间”切换**：不再只是无提示的纯文本点击，卡片右下与检查器中采用可交互状态芯片 `[↻ 上次 5m 前]`，点击即切换显示 `nextUp Xh Ym` / `autoUpdateDisabled` / `lastUpdateFailed`（`PRF-13`）。
  - **可见的 YAML 拖放提示区**：在 Omnibar 旁显式给出 `.yaml/.yml` 拖放指引（底层仍保持窗口级全屏 `onDragDropEvent` 监听 `PRF-02`）。
  - **批量删除安全增强**：进入批量选择后点击删除时，保留高效操作同时补充清晰确认条/弹窗防止误删，并保持三态全选与全部能力。

---

### 3.4 流量规则与应用分流中心（Rules & App Proxy Center, `/rules`）

将原有单列长表单升级为「**双栏分治 + 恢复 Rule Providers 抽屉**」：

```text
+---------------------------------------------------------------------------------------------------+
| 分流与规则中心     [ 分流域名与直连 (Domains) | 应用与进程分流 (Apps) | 生效规则总览 (Effective) ]     |
+---------------------------------------------------------------------------------------------------+
| 视角 1 (Domains): 双栏并列                                                                         |
| +----------------------------------------------+ +----------------------------------------------+ |
| | 代理域名 (Proxy Domains · 48)   [恢复默认]    | | 强制直连 (Force Direct · 12)                 | |
| | [批量输入域名 (空格/逗号)...]      [ 添加 ]   | | [输入域名 / IPv4 CIDR / IPv6 CIDR...] [ 添加 ]| |
| | [🔍 搜索已配置代理域名...]                    | | -------------------------------------------- | |
| | • google.com        (*.google.com / ...) [🗑] | | • 192.168.0.0/16  (IP-CIDR,...,DIRECT)  [🗑] | |
| +----------------------------------------------+ +----------------------------------------------+ |
|                                                                                                   |
| 视角 2 (Apps): 左已启用清单 + 右添加工作区                                                          |
| +----------------------------------------------+ +----------------------------------------------+ |
| | [⚠ 未开启 TUN 提示横幅 (一键开启/安装服务)]   | | [🔍 搜索已安装应用 (仅 macOS 扫描) / 手动进程] | |
| | 已纳管应用列表 (启停 Switch + 删除)           | | -------------------------------------------- | |
| |  • Cursor.app            [Toggle] [🗑]       | | 预设进程目录 (ProcessCatalogSection):         | |
| |  • curl                  [Toggle] [🗑]       | |  CLI 工具: git / node / python / brew / curl | |
| |                                              | |  共享进程 (macOS): com.apple.WebKit.Networking| |
| +----------------------------------------------+ +----------------------------------------------+ |
|                                                                                                   |
| 视角 3 (Effective): 生效规则表 + 恢复 Rule Providers                                                |
| [🔍 按规则内容 payload 搜索... (Aa | ab | .*)]   [📦 规则集 Providers (恢复 RUL-09 抽屉!)]  [↑回顶] |
| +-----------------------------------------------------------------------------------------------+ |
| | #0001  DOMAIN-SUFFIX        google.com                                            🚀 Proxy    | |
| | #0002  IP-CIDR              192.168.0.0/16                                        DIRECT      | |
+---------------------------------------------------------------------------------------------------+
```

- **修复孤立功能 `RUL-09`**：将仓库中已写好但未挂载的 `src/components/rule/provider-button.tsx` 正式挂载到 `Effective` 视角顶栏，并通过 `WorkbenchDrawer` 展现规则集更新与 `syncRuntimeProviders()`。

---

### 3.5 连接实时检查器（Connections Inspector, `/connections`）

彻底重构「看连接 -> 建规则」的遮罩打断问题，实现**主表与右侧详情/建规则抽屉联动**：

```text
+---------------------------------------------------------------------------------------------------+
| 连接检查器  总下载: 1.8 GB  总上传: 240 MB   [Active (48) | Closed (120)]  [List | Table] [关闭全部] |
+---------------------------------------------------------------------------------------------------+
| [协议: All | TCP | UDP]  [🔍 搜索 Host / 目标 IP / 进程... Aa|ab|.*]  [⚙ 列管理]  [🗑 清空已关闭]   |
+---------------------------------------------------------------------------------------------------+
| 连接主视图 (Table 12列虚拟滚动 / List 卡片)        | 右侧停靠检查器 (WorkbenchDrawer, 点击任意行即切换) |
| +-----------------------------------------------+ | +-------------------------------------------+ |
| | Host               DL↑/UL↓   Process     Rule | | | 连接详情 (13 项元数据) | 快速创建/修改规则 | |
| | api.github.com     1.2MB/s   git         Prox | | | ----------------------------------------- | |
| | ▸ openai.com       48KB/s    curl  [✕]   Prox | | | [Tab 1: 详情] Host, 进程, 链, 规则, IP... | |
| | 192.168.1.1        0B        mDNS        Dire | | |   [添加/修改规则]           [关闭此连接]     | |
| |                                               | | | [Tab 2: 内嵌规则编辑器 ConnectionRuleDialog]| |
| | (Table 行新增悬停快速关闭 [✕]，同时保留双击/单击 | | |   匹配维度: Domain / Process / Src / Dst  | |
| |  按单元格字段预设 preferredKind 切入右侧面板)   | | |   范围: DOMAIN / SUFFIX / ROOT-DOMAIN(tldts)| |
| +-----------------------------------------------+ | |   策略: [Proxy ▾]        [保存并应用规则]  | |
|                                                   | +-------------------------------------------+ |
+---------------------------------------------------+-----------------------------------------------+
```

- **核心交互突破**：
  1. **秒切对比**：旧版打开 `ConnectionDetail` 时再点其他行会被直接忽略（`if (open) return`）；新版右侧检查器支持点击主表任意行（甚至跨行按列点 `process`/`source`/`remoteDestination`）实时刷新右侧焦点，无需先关再开！
  2. **实时对照建规则**：`ConnectionRuleDialog` 直接内嵌为检查器第二个 Tab（或抽屉二步），用户可一边看着实时连接列表里的 `Host` / `Chains` / `Process`，一边选择 `ROOT-DOMAIN` / `PROCESS-PATH` 并应用，保留原有的配置变更竞态检测与 `,no-resolve` 保护。
  3. **Always-Reachable 清空已关闭**：清空已关闭记录按钮移入工具栏（当 `closedConnections.length > 0` 时始终可见可用，即使当前搜索过滤结果为 0 也能清空，解决 `CON-04` 边界盲区）。

---

### 3.6 内核日志控制台（Kernel Log Stream, `/logs`）

```text
+---------------------------------------------------------------------------------------------------+
| 内核日志控制台        [🟢 实时采集中 (点击暂停)]  [⇅ 升序 / 降序]  [🗑 清空日志]                        |
+---------------------------------------------------------------------------------------------------+
| [级别: All | Debug | Info | Warn | Error]   [内核级别: INFO · 若需 Debug 请点此调高 ↗]  [🔍 搜索日志] |
+---------------------------------------------------------------------------------------------------+
| 12-03 18:10:02  [INFO ]  Start Mihomo core listener on :7897                             [📋 复制] |
| 12-03 18:10:05  [WARN ]  Dialer proxy timeout for node HK-03                             [📋 复制] |
| 12-03 18:10:09  [ERROR]  TLS handshake failed ... (支持划词 + 悬停一键复制行)              [📋 复制] |
+---------------------------------------------------------------------------------------------------+
```

- **核心改进**：
  1. **内核 `logLevel` 联动指引胶囊**：明确显示当前内核订阅级别（读取 `useClashLog().logLevel`），当用户点选低于内核级别的筛选（例如内核是 `INFO` 但点击了 `Debug`）时，显示温和提示胶囊点击可直达设置 `log-level` 或触发快速调整（`LOG-04` / `SET-12`）。
  2. **修复 `matchCase` 缺陷**：移除过滤阶段强制 `.toLowerCase()` 导致的 `matchCase` 失效（`LOG-05`），使过滤与高亮完全一致。
  3. **悬停行一键复制**：在保持 `userSelect: 'text'` 划词复制基础上，行尾增加悬停复制图标按钮（`LOG-06`）。

---

### 3.7 系统与内核设置工作台（Preferences Workbench, `/settings`）

消除“4 个分区全套重复挂载 + 19 个居中弹窗遮挡主列表”的问题，采用「**全局搜索穿透 + 左侧分区锚点 + 右侧统一配置抽屉 (`WorkbenchDrawer`)**」：

```text
+---------------------------------------------------------------------------------------------------+
| 系统设置    [🔍 全局搜索设置 (支持中英文/别名/直达弹窗内部字段)...  ESC 返回结果]    [📖文档][✈TG][🐙GH] |
+--------------------+---------------------------------------------+--------------------------------+
| 分类导轨            | 主设置列表 (单分类 max 860px / All 全宽)     | 右侧配置抽屉 (WorkbenchDrawer) |
| ▸ 系统代理与接管    |  [系统设置]                                  |  <按需/搜索穿透挂载当前子面板>  |
|   Clash 内核配置    |   • TUN 模式开关            [⚙] [⚠/🗑] [●]  |  示例: DNS 配置 (24字段)       |
|   Verge 基础偏好    |   • 系统代理开关            [⚙]       [●]  |   [可视化表单 | YAML 代码]     |
|   Verge 高级运维    |   • 应用代理分流            [管理 ▸]       |   [恢复默认]      [校验并保存] |
|   全部设置 (All)    |   • 开机自启 / 静默启动      [●] / [●]     |                                |
|                    |  [Clash 设置] ...                           |  (保留全部 19 组弹窗 ID 注册与  |
|                    |  [Verge 基础] ...                           |   data-search-ready 5s 探测!)   |
+--------------------+---------------------------------------------+--------------------------------+
```

- **搜索穿透与去重挂载**：
  - 消除 `SettingVergeBasic` 与 `SettingVergeAdvanced` 各自重复挂载同一套 7 个弹窗的历史问题（改为在 `SettingsPage` 工作台级统一挂载一次）。
  - 全部 19 个子面板注册进 `SettingsSearchContext`（保持每个 `dialog` ID 如 `tun-viewer`、`dns-viewer`、`backup-webdav` 等不变），点击搜索结果自动切分类、滑开右侧 `WorkbenchDrawer` 并等待 `data-search-ready="true"` 后高亮聚焦目标控件；弹窗式编辑器（`Theme` 嵌套 CSS 编辑器、`Sysproxy` 嵌套 PAC 编辑器、`BackupHistoryViewer`）可从抽屉二级滑层或居中编辑器无缝衔接。

---

## 四、关键流程的新旧交互路径对比（8 条核心旅程）

| 旅程编号与场景 | 旧 UI 交互路径（步数与位置） | 新 UI 交互路径（步数与位置） | 核心体验跃迁 |
|---|---|---|---|
| **F1. 首次导入订阅并启用 TUN/系统代理** | 1. 切到 Profiles 页粘贴/输入 URL 点导入<br>2. 等待激活后切到 Proxies 选节点<br>3. 切回 Home 或展开 Sidebar Quick Bar 开 TUN<br>4. 若无权限弹窗 `SysproxyPrivilegeDialog` 装服务恢复<br>*（共 4 步，跨 3 页）* | 1. 在任意页按 `⌘K` 或进入 Profiles Omnibar 导入并自动高亮「设为当前」<br>2. 右侧 Profile 检查器/Hero 链路一键直达目标代理组选节点<br>3. 直接在**顶部全局指挥条**打开 Sysproxy/TUN 开关（若无权限自动由 `SysproxyPrivilegeDialog` 装服务并恢复）<br>*（共 3 步，任意页面可开闭代理）* | 减少来回切页；无论在哪个工作台，保护状态与开关始终在 44px 顶栏 1 次点击可达 |
| **F2. 任意页面切换代理模式或直达某深层设置** | 1. 折叠侧边栏后 Quick Bar 隐藏，必须先展开侧边栏或返回 Home/Proxies 才可切模式<br>2. 去设置需点侧边栏 Settings -> 输入 `SettingsSearch` -> 弹出居中大弹窗<br>*（折叠态需 3~4 步）* | 1. 直接点顶部指挥条分段控件 `Rule/Global/Direct`（1 步）<br>2. 或任意页按 `⌘K` 搜索设置项直接跳转并自动滑开右侧 `WorkbenchDrawer` 高亮目标控件<br>*（1~2 步，不依赖侧边栏展开状态）* | 彻底解除侧边栏折叠导致的控制瘫痪，`⌘K` 成为全局零距离入口 |
| **F3. Proxies 页选组、过滤低延迟节点、测速并解除 Pin** | 1. Split 下选组，无法看规则数；单列 `List` 下节点无 `📌` 标记、0ms 不显 `Timeout`<br>2. 用户不知可输 `delay<200`/`type=ss` 过滤<br>3. Split 下输错测速 URL 点测速毫无反应<br>*（易迷失、行为不一致）* | 1. Master-Detail 左侧目录固定展示组名与当前选中，右侧自适应网格严格遵守 `proxy_layout_column` 并虚拟化<br>2. 搜索框占位提示 `delay<200 / type=ss` 语法；所有节点形态统一展示 `📌`（点击可解固定）与 `Timeout`<br>3. 非法自定义 URL 统一弹 Warning 并高亮输入框 | 消除 Split / List / Chain 三态行为割裂，保留 100% 原有排序/过滤/组头拖拽互换能力 |
| **F4. Profiles 编辑单配置规则/节点/脚本与看下次更新** | 1. 在卡片网格中找到目标卡片<br>2. 右键打开 14 项菜单选 `Edit Rules`/`Extend Script`（或盲猜点击时间文本看下次更新）<br>3. 全局 `Script` 日志按钮在页底卡片角落<br>*（发现成本极高）* | 1. 点击选中卡片（或仍保留右键直接触达）<br>2. 右侧**配置检查器**直接平铺 14 项能力（同步更新、管线编辑、二维码、主页外链、打开文件、删除）及显性 `[↻ 上次 ↔ 下次更新]` 切换胶囊<br>3. 底部固定增强条清晰展示 `Merge` / `Script` 异常红点与日志按钮 | 新手零学习成本发现全部 14 项配置能力，老用户右键/双击肌肉记忆丝毫不减 |
| **F5. 从活跃连接排查并快速创建/修改分流规则（大改）** | 1. 在 Connections 点击某行弹出居中底部 `Snackbar` (`ConnectionDetail`)，**遮住表格，且点开后点另一行无反应**<br>2. 点「添加规则」再叠一层居中模态 `ConnectionRuleDialog`，完全看不见后面新连接变化<br>3. 保存关闭后需再手动关闭详情<br>*（4 步，双重模态遮挡，无法对比多行）* | 1. 点击任意行右侧滑开/停靠 **Connection Inspector Drawer**，主表自动让出空间保持实时刷新<br>2. 点击列表其他行直接切换右侧检查器内容，无缝对比<br>3. 检查器内切 Tab 2「快速规则」直接对照左侧实时 `Host`/`Process`/`Chains` 选维度并保存应用（含 `profileChanged` 防护与 `no-resolve` 保留）<br>*（2 步，零遮挡、连续对比）* | 彻底消除双重模态遮挡；排障与规则调优效率提升数倍 |
| **F6. 管理 App Proxy 规则并验证最终生效规则与规则集** | 1. 在 Rules 页 `Domains` 单列长列表上下翻找代理域名与强制直连<br>2. 切 `Apps` 搜索应用（Win/Linux 返回空但渲染空框）<br>3. 切 `Effective` 查看生效规则，但**无法更新 Rule Providers（按钮未挂载）**<br>*（规则集能力缺失）* | 1. `Domains` 双栏左右对照编辑代理域名与直连 CIDR<br>2. `Apps` 左右分治（左启停列表+TUN提示，右应用搜索+`ProcessCatalogSection`；非 macOS 提示仅支持手动/目录）<br>3. `Effective` 顶栏新增**挂载恢复的 `Rule Providers` 抽屉按钮 (`RUL-09`)**，一键更新规则集并刷新表格 | 补齐缺失的 Rule Providers 更新闭环，消除长页面反复上下滚动 |
| **F7. 在 Logs 页排查 Debug 日志** | 1. 在 Logs 点 `Debug` 过滤按钮，发现列表全空<br>2. 不知为何无数据，需自行回忆去 Settings -> Clash Settings 改 `Log Level` 再切回<br>3. `matchCase` 大小写过滤与高亮不一致；无法一键复制单行<br>*（排障断链）* | 1. Logs 工具栏常驻显示当前内核 `Log Level` 状态胶囊（如 `内核: INFO`）<br>2. 若用户选了 `Debug` 但内核高于 Debug，胶囊高亮提示并支持一键跳 Settings 调整或就地提示<br>3. 修复 `matchCase` 过滤逻辑，并在行尾悬停提供一键复制图标 | 消除日志过滤与内核级别之间的“静默黑洞” |
| **F8. Settings 搜索定位并修改复杂配置（如 DNS / WebDAV）** | 1. 在 Settings 搜索关键词后点击结果<br>2. 页面先切换分类，再弹出一个居中大模态框遮住后面全部设置<br>3. 如编辑主题 CSS / PAC / WebDAV 历史还会弹窗套弹窗 | 1. `SettingsSearch` 与 `⌘K` 统一接入 `SettingsSearchContext`（且 19 个面板统一去重挂载一次）<br>2. 选中后左侧锚点切分类，右侧滑开 `WorkbenchDrawer` 等待 `data-search-ready` 自动高亮目标控件<br>3. 关闭抽屉自动将焦点还给搜索框，保留原有键盘流畅导航 | 告别重复挂载与弹窗堆叠，搜索直达感更连贯 |

---

## 五、统一状态反馈设计规范（6-State Matrix）

| 状态类型 | 统一视觉与交互规范 | 覆盖的现有组件/契约（100% 映射） |
|---|---|---|
| **1. Loading（加载态）** | **三级渐进策略**：<br>• **启动首屏**：HTML `#initial-loading-overlay` 自适应系统明暗色（200ms 淡出，`SHL-01`）<br>• **区域/懒加载**：卡片骨架屏 `Skeleton`（`DiagnosticsDeck` / `IpInfoCard`）或 `<BaseLoading />`（`ProxyEmptyState`）<br>• **防闪烁遮罩**：高耗时操作（如 Profile 切换 `400ms` 延迟遮罩 `PRF-10`、备份恢复全遮罩 `SET-42`）使用 `BaseLoadingOverlay`（4px 毛玻璃）；按钮级异步统一用 `SettingItem`/`BaseDialog` 内置 `loading` 禁用态 | `SHL-01`, `SHL-18`, `SHL-20`, `HOM-03`, `HOM-19`, `PRX-04`, `PRF-10`, `PRF-17`, `SET-15`, `SET-42` |
| **2. Empty（空态）** | **可操作空态（Actionable Empty State）**：<br>统一使用升级版 `BaseEmpty`（主题自适应 SVG 插画 + 主说明 + **上下文恢复动作槽 `extra`**）。例如：无订阅/未激活/核心未运行展示 `ProxyEmptyState` 引导按钮（去 `/profile` / 重启核心 / 开日志）；搜索无匹配提示清空筛选或重置正则；`Connections` 已关闭空态与 `Rule Providers` 空态各有明确语义文案 | `SHL-20`, `PRX-04`, `PRX-05`, `PRX-06`, `PRF-23`, `CON-04`, `RUL-02`, `RUL-08`, `LOG-05`, `SET-30`, `SET-35` |
| **3. Error（错误态）** | **分层分级容错**：<br>• **组件级崩溃**：`<BaseErrorBoundary>` 包裹路由与流量卡片（`SHL-18`, `HOM-06`），提供局部错误信息展开与重置/刷新恢复<br>• **全局事件与指令错误**：统一经 `NoticeManager`（`SHL-14`）在 `verge.notice_position` 弹出，保留 500 字截断展示 + **右键复制完整原文** + 25 码去重 + 3 类特殊通知（残留双开 PID+`<details>` / 权限 FAQ 链接 / AppData 命令 `<code>`）<br>• **内联表单/面板校验**：如非法正则（`BaseSearchBox` 红框+Tooltip）、CIDR/端口/URL/规则校验失败、`Chain` 错误（去除原生 `alert()` 改为面板内联 `Alert` + `Notice`） | `SHL-14`, `SHL-15`, `SHL-18`, `SHL-19`, `HOM-06`, `HOM-19`, `PRX-17`, `PRF-17`, `PRF-18`, `CON-12`, `SET-31`, `SET-32` |
| **4. Success（成功态）** | **克制即时反馈**：<br>• 开关/模式/节点切换等高频动作优先通过界面即时状态变绿/脉冲点 `.cv-live-dot`/乐观更新反馈，避免冗余 Toast 轰炸<br>• 保存文件、复制文本、更新订阅/GeoData/规则集、创建规则等显式指令操作后通过 `showNotice.success` 给出 1s–3s 轻量提示 | `SHL-14`, `HOM-16`, `PRX-12`, `PRF-10`, `CON-11`, `RUL-02`, `SET-18`, `SET-25` |
| **5. Disabled（禁用态）** | **语义可解释的禁用**：<br>• 禁用的按钮/开关统一降低对比度并禁用指针事件，关键约束旁通过 Tooltip 或副标题解释原因（如 `Direct` 模式下禁用节点选择、`LoadBalance`/`Relay` 组只读、无当前 Profile 时禁用 `DNS` 开关与连接加规则、`Installing` 更新阶段禁用取消按钮、`ConnectionColumnManager` 仅剩 1 列时禁止取消勾选） | `HOM-09`, `HOM-11`, `HOM-12`, `PRX-12`, `CON-09`, `CON-10`, `CON-11`, `SET-10`, `SET-28`, `SET-29`, `SET-45` |
| **6. Permission / Privilege（权限不足与服务异常态）** | **不可绕过的引导与自动恢复闭环**：<br>• **阻塞级服务迁移**：`ServiceMigrationDialog`（`SHL-16`，不可遮罩/ESC 关闭）根据 `runState` 展示安装/修复/重装或条件允许的「继续 Sidecar」<br>• **按需提权与恢复**：开启 TUN / 系统代理无权限或触发 `SYSPROXY_PRIVILEGE_REQUIRED` / `SYSPROXY_SIDECAR_WHILE_SERVICE_READY` 时，弹出 `SysproxyPrivilegeDialog`（`SHL-17`），展示 4 步进度条，处理 Windows 管理员回退特例，并在成功后自动补应用 `restoring` 配置<br>• **降级常驻提示**：`outcome.status === 'sidecar'` 或 `SERVICE_SIDECAR_FAILED` 同步为常驻警告条附带 FAQ 外链 | `SHL-15`, `SHL-16`, `SHL-17`, `HOM-05`, `HOM-15`, `HOM-23`, `RUL-04`, `SET-04`, `SET-27` |

---

## 六、响应式断点、跨平台差异与可访问性策略

### 6.1 响应式断点适配（保留并增强现有 MUI 断点 `xs:0, sm:650, md:900, lg:1200, xl:1536`）

| 视口宽度 | 导航 Rail | 右侧 `WorkbenchDrawer` | 主页面布局自适应 |
|---|---|---|---|
| **`>= 1200px` (`lg/xl`)** | 默认展开 `208px`（受 `verge.collapse_navbar` 控制），顶栏全要素展开 | 默认采用**停靠并排模式（Docked Split, 380–440px）**，主列表自动收缩保持对照可见 | Home 三区 12 列网格；Profiles/Rules/Connections 呈 Master-Detail 双栏；Monaco 宽 `>= 1500px` 自动开启 Minimap |
| **`900px ~ 1199px` (`md`)** | 自动建议或紧凑展示 Rail，保持所有徽章与折叠切换可用 | 采用**滑入叠加抽屉模式（Overlay Slide-over）**，避免主列表表格被挤压过窄 | Home Zone 1 保持 7:5，Zone 2/3 自动转为 2 列；Settings 左侧分类导轨保持可见 |
| **`< 900px` (`xs/sm`)** | Rail 自动收窄或折叠为 `60px` 图标栏（遵守 `disable` 图标自动降级 `monochrome` 规则）；Settings 分类导轨转为顶部横向滚动胶囊 | 全屏或 `92vw` 抽屉覆盖（带明确关闭返回按钮与遮罩点击） | Home / Profiles / Rules 全部降为单列流式排布；Proxies `ProxySplitView` 组目录折叠为顶部横向组选择器；Connections 表格维持横向滚动 + 虚拟行 |

### 6.2 跨平台（OS）专属契约矩阵（100% 保留）

| 操作系统 | 专属交互与系统行为契约 |
|---|---|
| **`macOS`** | 无边框标题栏控制按钮居左 `[关闭, 最小化, 最大化]`（`SHL-05`）；主题切换同步调用原生 `appWindow.setBackgroundColor()`（`SHL-13`）；`Apps` 分流启用 `getInstalledApps()` 与 `WebKit` 共享进程目录（`RUL-05/06`, `SET-27`）；`LayoutViewer` 显式展示托盘图标样式与托盘网速开关（`SET-39`）；`ClashPortViewer` 显示 `Redir` 端口（`SET-32`）；`TunViewer` 默认网卡 `utun1024`（`SET-28`）；`SysproxyViewer` 绕过分隔符为 `,` |
| **`Windows`** | 无边框标题栏控制按钮居右 `[最小化, 最大化, 关闭]`（`SHL-05`）；根容器抑制非输入控件原生右键菜单（`SHL-04`，自定义菜单通过 `stopPropagation()` 放行）；显示 **UWP 回环豁免工具**（`SET-15`）；环境变量默认 `powershell`（`SET-18`）；`SysproxyViewer` 绕过默认分号 `;` 分隔（`SET-29`）；`SysproxyPrivilegeDialog` 保留管理员 Sidecar 回退特例（`SHL-17`）；`getInstalledApps` 隐藏空候选框并引导手动输入进程名 |
| **`Linux`** | 无边框窗口附加 `10px` 圆角（`SHL-05`）与非最大化态 **8 向边缘缩放手柄**（`SHL-06`）；隐藏「托盘点击事件」（`SET-17`）；`ClashPortViewer` 同时显示 `Redir` 与 **`TProxy` 端口**（`SET-32`）；`TunViewer` 显示 **`autoRedirect` 开关**（`SET-28`） |

### 6.3 可访问性与主题注入安全策略
1. **键盘可达与焦点环**：全局保留 `:focus-visible` 2px 主色光圈；`⌘K` 命令面板、`PersistentProxySelect`（`ArrowUp/Down/Tab/Esc`）、`SettingsSearch`（`ArrowUp/Down/Enter/Esc` 并在关闭抽屉后将焦点归还搜索框）、`@dnd-kit/react` `KeyboardSensor`（侧边栏/Proxies/Profiles/Connections 列管理/链式代理）全链路支持纯键盘操作。
2. **减弱动画偏好**：全局 `@media (prefers-reduced-motion: reduce)` 与 Canvas 波形动画均自动禁用/压平位移与滚动动画（`SHL-12`）。
3. **自定义主题与 `@scope` CSS 隔离**：保留 `useCustomTheme` 的调色板容错回退、`body[data-has-user-bg='true']::before` 独立背景层及 `@scope ([data-css-injection-root]) to (:is(.monaco-editor ...) > *)` 作用域隔离，确保用户自定义主题 CSS 不会破坏新版组件库或 Monaco 编辑器。

---

## 七、审计差异处置策略与 Phase 2–3 渐进演进及回滚方案

### 7.1 对 Phase 0 发现的 8 项现状问题处置方案

| 序号 | Phase 0 发现的问题 | Phase 1 处理决策 |
|---|---|---|
| 1 | `src/components/rule/provider-button.tsx` (`RUL-09`) 完整实现但未挂载 | **正式恢复挂载**：接入 Rules 页 `Effective` 视角工具栏并通过 `WorkbenchDrawer` 展示更新 |
| 2 | Proxies 单列 `ProxyItem` 缺 `📌` 与 `0ms -> Timeout`、`ProxySplitView` 忽略列数/无虚拟滚动/静默无效 URL、Tooltip 硬编码 | **统一契约修复**：重构统一 `NodeTile`（1 列与多列均渲染 `📌` 与 `Timeout` 及 `Direct` 语义）、`Split` 接入虚拟滚动+列数配置+Warning 提示+i18n |
| 3 | `ProxyChain` 连接/断开失败用原生 `alert()` | **替换为工作台内联 Alert + `showNotice.error`** |
| 4 | `LogsPage` 过滤强制 `.toLowerCase()` 破坏 `matchCase`；无行快捷复制按钮 | **修复大小写匹配一致**，并在 `LogRow` 行尾增加悬停一键复制图标（保留划词复制） |
| 5 | `Connections` 无手动暂停（仅 `pageVisible`）、Table 行无快捷关连接、清空 FAB 搜索为空时消失 | **增强而非删除**：Table 行悬停显 `[✕]` 快速断连；清空 FAB 改为顶栏按钮且只要 `closedConnections.length > 0` 即启用；保留 `pageVisible` 自动断流同时评估是否增加轻量暂停切换 |
| 6 | `Profiles` 批量删除无确认、单配置脚本无日志提示、校验失败 `EditorViewer` 仍关闭 | 批量删除增加轻量二次确认保护；`EditorViewer` 校验失败提示后保留编辑现场（不丢失刚改的内容）或明确状态反馈 |
| 7 | `SettingVergeBasic` 与 `SettingVergeAdvanced` 重复挂载 7 个弹窗、`Startup Script` 未捕异常、`HotkeyViewer` 打开未重同步 | 将 19 个配置面板统一提升到 `SettingsPage` 工作台单点按需挂载；补齐 `Startup Script` 错误提示与 `HotkeyViewer` 每次打开同步状态 |
| 8 | `Home` `home_cards.info` 遗留字段、`EnhancedCanvasTrafficGraph` 三重冒泡 `toggleStyle`、`IpInfoCard` 无复制按钮 | 清理三重绑定只保留单一 `onClick` 切换图表风格；`IpInfoCard` 增加点击复制 IP；对未暴露的遗留 `info` 字段保持类型兼容不破坏现有配置 |

### 7.2 Phase 2 设计系统架构规划（解耦原则）
- **Token 升级 (`src/styles/tokens.scss`)**：在保留现有 `--primary-main`、`--surface-*`、`--radius-*`、`--dur-*`、`--ease-*` 兼容变量的前提下，新增 Workbench 语义层 Token（`--wb-topbar-h: 44px`、`--wb-rail-w: 208px`、`--wb-rail-collapsed-w: 60px`、`--wb-drawer-w: 420px`、字号阶梯 `--text-xs..xl`、状态胶囊配色 Token）。
- **纯表现层基础组件库 (`src/ui/workbench/` + 重构 `src/components/base/`)**：
  - `WorkbenchTopBar` / `WorkbenchRail` / `WorkbenchDrawer`（右侧可停靠/滑入检查器）
  - `CommandPalette`（`⌘K` 全局命令面板框架，通过适配器接口消费路由、模式、代理开关与 `settingsCatalog`）
  - `SegmentedControl`、`StatusPill`（含 `.cv-live-dot`）、`MetricTile`、`NodeTile`、`SectionHeader`、`InlineAlert`
  - **严格解耦**：新组件库**禁止**直接导入 `services/cmds`、`useVerge`、`useProfiles` 等业务 Hook，仅接收纯 Props 与标准回调。

### 7.3 Phase 3 分模块替换顺序与可回滚机制
- **回滚安全策略**：在 Git 工作分支上实施，且为新旧壳层与每页模块保留可切换隔离边界（如 `src/ui/workbench/feature-flags.ts` 集中开关或保留旧页面组件直至 Phase 4 验收通过再清理），**每次只替换 1 个模块**并立即执行 `pnpm typecheck && pnpm lint && pnpm arch:check && pnpm test && pnpm web:build` 验证通过后再进下一模块：
  1. **Step 3.1**：Shell 外壳与导航（`Layout` + TopBar + Rail + `⌘K` 命令面板 + `Traffic` 弹层 + `NoticeManager`）
  2. **Step 3.2**：概览工作台（`/` `HomePage` + 三区布局 + `TestCard`）
  3. **Step 3.3**：代理节点工作台（`/proxies` `ProxyPage` + `Split`/`List`/`Chain`/`Providers` 抽屉）
  4. **Step 3.4**：配置订阅工作台（`/profile` `ProfilesPage` + Omnibar + 检查器 + 编辑器衔接）
  5. **Step 3.5**：分流与规则中心（`/rules` `RulesPage` + 双栏 + `Rule Providers` 抽屉）
  6. **Step 3.6**：连接实时检查器（`/connections` `ConnectionsPage` + 右侧停靠详情与内嵌规则编辑器）
  7. **Step 3.7**：内核日志控制台（`/logs` `LogsPage`）
  8. **Step 3.8**：系统设置工作台（`/settings` `SettingsPage` + 去重挂载 + `WorkbenchDrawer` 承载 19 组面板）
