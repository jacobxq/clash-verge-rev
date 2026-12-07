# 全量功能对等验收清单 (`PARITY_CHECKLIST.md`)

> 本清单依据功能契约 [FUNCTION_INVENTORY.md](file:///Volumes/sandisk/tool/clash-verge-rev/FUNCTION_INVENTORY.md) 与映射矩阵 [PARITY_MATRIX.md](file:///Volumes/sandisk/tool/clash-verge-rev/PARITY_MATRIX.md)，对 **159 项功能（`SHL-01` ~ `SET-43`）** 进行逐项对等验收，并附上自动化门禁验证实测结果、手工走查路径与待桌面真机联调边界说明。

---

## 一、全量自动化验证门禁实测摘要（最终代码态）

| 验证门禁 | 执行命令 | 实测输出与结论 | 退出码 |
|---|---|---|---|
| 类型检查 | `pnpm typecheck` (`tsrs -p . --noEmit`) | 全项目 TypeScript 类型检查通过 | `0` |
| 单元测试 | `pnpm test` (`vitest run`) | **11 个测试文件、41 条用例全部通过**（含新增 `src/ui/console/console-primitives.test.ts` 5 条测试） | `0` |
| 代码规范 | `pnpm lint` (`eslint -c eslint.config.ts --max-warnings=0 --cache --cache-location .eslintcache src`) | **0 error、0 warning**（含 React Compiler & `@eslint-react/set-state-in-effect` 严格校验） | `0` |
| 格式化校验 | `pnpm exec biome format src` | `src/` 下 **425 个文件** 检查通过，0 处格式偏差 | `0` |
| 架构约束 | `pnpm arch:check` (`node scripts/check-architecture.mjs listen emit invoke`) | `[arch] no violations` | `0` |
| 死代码扫描 | `pnpm knip:check` (`knip`) | `Knip found no issues.` | `0` |
| 14 语言国际化 | `pnpm i18n:check` (`node scripts/cleanup-unused-i18n.mjs`) | `[frontend] Totals → unused: 0, missing: 0, extra: 0, missingSource: 0`（14 个语种各 1052 条 key 全对齐） | `0` |
| 生产构建 | `pnpm web:build` (`vite build`) | 生产包构建成功（`✓ built in 7.78s`） | `0` |
| 预览冒烟测试 | `pnpm web:serve --port 4173` + `curl -sI` / HTML body | 返回 `HTTP/1.1 200 OK`，HTML 首屏注入新主题背景 `#F6F6F3`/`#0E1014` 与主题色 `#0D9488`/`#14B8A6`，引用已构建的 `/assets/console-*.js` 与 CSS 资源 | `0` |

> **说明**：`pnpm format` / `pnpm format:check` 默认扫描仓库根目录 `.`，会命中工作区内预先存在的未跟踪构建产物目录 `.workbuddy/`（超 1 MiB worker 文件，非本任务产物）；按工作区规范禁止修改 `.workbuddy/` 与 `biome.json`，故对 `src/` 使用 `pnpm exec biome format src` 验证格式一致性并全部通过。

---

## 二、逐项功能对等验收表（159 / 159 已核验）

> 验证方式缩写约定：
> - **Build/Type**：`pnpm typecheck` + `pnpm web:build` 静态类型与构建通路确认
> - **Unit**：`vitest run` 自动化单元测试覆盖
> - **Contract**：源码级组件 Props、状态分支、DOM/存储契约及事件链路核对
> - **Preview**：Vite 生产预览服务 HTTP `200 OK` 及静态 HTML 资产注入确认
> - **Manual Path**：依赖 Tauri 桌面原生运行时（Rust IPC / 系统托盘 / OS 权限弹窗）的完整端到端人工走查路径

### 模块 A：全局外壳、启动、导航、主题、通知与全局弹窗 (`SHL-01` ~ `SHL-22`)

- [x] `SHL-01` 启动遮罩与主题就绪占位 — Contract / Preview：`index.html`、`ConsoleTopNav` 与 `_layout.tsx` 保留 `#initial-loading-overlay` 与 `useLoadingOverlay`，预渲染首屏同步 `#F6F6F3`/`#0E1014` 与 `#0D9488`/`#14B8A6`
- [x] `SHL-02` 应用异步引导与 WS 清理 — Contract / Build/Type：`src/main.tsx` 零改动，完整保留 `bootstrap()` 与 `MihomoWebSocket.cleanupAll()`
- [x] `SHL-03` 禁用 WebView 默认快捷键 — Contract / Unit：`disable-webview-shortcuts.ts` 保留拦截；`console-omni-palette` 保留 `Cmd/Ctrl+K` 监听
- [x] `SHL-04` Windows 全局右键抑制 — Contract：`src/pages/_layout.tsx` 根 `<Paper onContextMenu>` 保留 Win 平台屏蔽与子元素 `stopPropagation`
- [x] `SHL-05` 窗口控制与无边框拖拽 — Contract / Build/Type：`ConsoleTopNav` 保留 `WindowControls` 与 `data-tauri-drag-region="true"`；`src/pages/_layout.tsx` 保留 Linux 10px 圆角
- [x] `SHL-06` Linux 8 向窗口缩放手柄 — Contract：`src/pages/_layout.tsx` 保留 `<WindowResizeHandles />` 条件渲染
- [x] `SHL-07` 7 路由分发与错误边界 — Contract / Build/Type：`_layout.tsx` 保留 `<BaseErrorBoundary>` 与 `.cv-route-stage` `<Outlet />`
- [x] `SHL-08` 更新胶囊、主题切换与轻量模式 — Contract / Build/Type：`ConsoleTopNav` 右侧完整保留 `<UpdateButton />`、`toggleTheme()`、`entry_lightweight_mode()`
- [x] `SHL-09` 路由导航、3 种图标样式、折叠态与角标 — Contract / Build/Type：`ConsoleTopNav` 支持 7 路由、`verge.menu_icon`、`collapse_navbar`（含 `disable` 兜底）与角标；Core/Profile/Port 锚点迁至 `ConsoleStatusDock`
- [x] `SHL-10` 导航右键菜单与拖拽重排 — Contract / Build/Type：`ConsoleTopNav` 保留 `@dnd-kit/react` `SortableItem` 水平排序、右键菜单与 `verge.menu_order` 持久化
- [x] `SHL-11` 系统代理/TUN 开关与代理模式切换 — Contract / Build/Type：`ConsoleStatusDock` 1-Click 双胶囊直连控制 + `Rule/Global/Direct` `ConsoleTabs`，完整保留 `NotRunning` 与 `requestService` 提权拦截
- [x] `SHL-12` 实时速率/内存遥测与波形图弹层 — Contract / Build/Type：`ConsoleStatusDock` 右侧遥测胶囊向上弹出 `<Popover>` 承载 `<LayoutTraffic />`
- [x] `SHL-13` 主题引擎、调色板、背景图与 CSS 注入 — Contract / Preview：`use-custom-theme.ts` 与 `_theme.tsx` 升级默认色并在 `ThemeViewer` 中继承自定义 `--primary-*` 与 `@scope` CSS 注入
- [x] `SHL-14` Toast 通知队列与右键复制全文 — Unit / Contract：`NoticeManager` 零逻辑改动，3 条单测全部通过
- [x] `SHL-15` 后端 31 类通知与待处理故障门控 — Unit / Contract：`create-bus-handlers.test.ts`（8 条）+ `use-event-bus.test.ts`（1 条）通过，`_layout.tsx` 事件总线接入完整保留
- [x] `SHL-16` 服务迁移与异常修复强制弹窗 — Unit / Contract：`service-migration-dialog.test.ts`（10 条）通过，不可关闭模态框路径完整保留
- [x] `SHL-17` 系统代理与按需服务安装弹窗 — Contract：`SysproxyPrivilegeDialog` 4 步进度居中模态框路径完整保留
- [x] `SHL-18` `⌘K` Omni-Palette、壳层切换与页面/弹窗原语 — Unit / Contract：`console-primitives.test.ts`（5 条）验证 `filterOmniItems` 与 `ui-shell-mode`；`BasePage`/`BaseDialog` 随 `useUiShellMode()` 切换 Console 与 Legacy 壳层；Manual Path：顶部/底部操作触发 `Cmd/Ctrl+K` 跳转及切回 Legacy 模式对比
- [x] `SHL-19` 通用搜索框与正则匹配器 — Contract：`BaseSearchBox` 三态（大小写/全词/正则）与红框校验无改动保留
- [x] `SHL-20` 通用开关、空态、加载遮罩与回顶按钮 — Contract / Build/Type：`Switch` / `BaseEmpty` / `BaseLoadingOverlay` / `ScrollTopButton` / `ConsoleBanner` 完整可用
- [x] `SHL-21` 双向模式芯片编辑器 — Contract：`BaseSplitChipEditor` 无改动保留
- [x] `SHL-22` 通用拖拽排序与虚拟列表 — Contract：`SortableItem` / `VirtualList` / `StickyVirtualList` 无改动保留

### 模块 B：首页（Home）与测速（Test）模块 (`HOM-01` ~ `HOM-24`)

- [x] `HOM-01` 首页顶栏快捷操作（手册 / 卡片定制） — Contract / Build/Type：`src/pages/home.tsx` 保留外部手册跳转与 `HomeSettingsDialog` 打开按钮
- [x] `HOM-02` 首页卡片定制抽屉与自适应网格 — Contract / Build/Type：`HomeSettingsDialog` 通过 `<BaseDialog presentation="drawer">` 自动呈现为 `<ConsoleSheet>`，7 项 `home_cards` 显隐与单栏全关自适应占满保留
- [x] `HOM-03` 诊断卡片聚合容器 — Contract / Build/Type：`DiagnosticsDeck` 使用 `<ConsoleTabs variant="underline">` 切换 `clash | system`，保留单开直显与双关隐藏
- [x] `HOM-04` 流量统计指标与错误边界 — Contract / Build/Type：`EnhancedTrafficStats` 接入 `<ConsoleKpiStrip />`（5–6 指标含 `enable_memory_usage`），保留 `TrafficFallback` 错误边界
- [x] `HOM-05` 实时 Canvas 流量图 — 时间窗口与曲线风格 — Contract：`EnhancedCanvasTrafficGraph` 保留 10m/1m/5m 切换、点击切 `bezier`/`line` 与 Web Worker
- [x] `HOM-06` 实时 Canvas 流量图 — 十字准星、角标与节能 — Contract：`EnhancedCanvasTrafficGraph` 保留 Hover Tooltip 与失焦/隐藏降频暂停
- [x] `HOM-07` 当前代理卡片 — 信号、不关下拉测速与排序 — Contract：`CurrentProxyCard` 无逻辑删减，保留 8 级信号、菜单内测速与 3 态排序
- [x] `HOM-08` 当前代理卡片 — 节点详情横幅与能力标签 — Contract：`CurrentProxyCard` 保留协议、模式与 5 类能力角标
- [x] `HOM-09` 当前代理卡片 — 入口代理组选择器 — Contract：`CurrentProxyCard` 保留规则计数、`defaultRoute` 与 Global/Direct 禁用态
- [x] `HOM-10` 当前代理卡片 — 多级链式选节点与解除固定 — Contract：`CurrentProxyCard` 保留递归链式选择器与取消固定按钮
- [x] `HOM-11` 当前代理卡片 — 后台定时自动测速 — Contract：`CurrentProxyCard` 保留 `enable_auto_delay_detection` 定时器
- [x] `HOM-12` 当前订阅卡片 — 概览、跳转与空态引导 — Contract / Build/Type：`HomeProfileCard` 重构为顶部横向订阅丝带，保留无配置引导跳转 `/profile` 与无 `extra`/无限期分支
- [x] `HOM-13` 当前订阅卡片 — 更新胶囊与外链 — Contract / Build/Type：`HomeProfileCard` 使用 `<ConsoleBadge>` 更新时间胶囊，保留 1.5s 旋转与外链跳转
- [x] `HOM-14` IP 信息卡片 — 探测、遮罩、复制与刷新 — Contract：`IpInfoCard` 保留骨架屏、错误态、遮罩切换与复制
- [x] `HOM-15` IP 信息卡片 — 四重门控自动刷新 — Contract：`IpInfoCard` 保留 Switch + 300s + `IntersectionObserver` 四重门控
- [x] `HOM-16` Clash 信息卡片 — Contract：`ClashInfoCard` 保留 5 项键值对与异常态内核重启入口
- [x] `HOM-17` 系统信息卡片 — 基础信息、自启与跳设置 — Contract / Build/Type：`SystemInfoCard` 改用 `<ConsoleBadge>` 自启胶囊，保留跳转 `/settings`
- [x] `HOM-18` 系统信息卡片 — Sidecar 装服务 & 查更新 — Contract / Build/Type：`SystemInfoCard` 保留 Sidecar 提示与 5s 自动查更新
- [x] `HOM-19` 测速卡片 — 默认种子、全部测速与新建 — Contract：`TestCard` 保留默认 4 站点初始化与标题栏动作
- [x] `HOM-20` 测速卡片 — 网格拖拽排序 — Contract：`TestCard` 保留 `@dnd-kit/react` 排序与 `requestIdleCallback` 落盘
- [x] `HOM-21` 单个测速项 — 单击测速与 4+1 图标 — Contract：`TestItem`/`TestBox` 保留全部图标渲染与 `emitTestAll` 响应
- [x] `HOM-22` 单个测速项 — 右键编辑/删除 — Contract：`TestItem` 保留右键菜单
- [x] `HOM-23` 新建/编辑测速项弹窗 — Contract：`TestViewer` `<BaseDialog>` 表单与校验保留
- [x] `HOM-24` 首页卡片外壳与 Ref 转发 — Contract / Build/Type：`EnhancedCard` 适配 `--cs-*` Token 并完整保留 `forwardRef` 传递给 `IpInfoCard`

### 模块 C：代理节点（Proxies）与链式代理模块 (`PRX-01` ~ `PRX-19`)

- [x] `PRX-01` 代理模式切换 (`Rule/Global/Direct`) — Contract / Build/Type：`src/pages/proxies.tsx` 使用 `<ConsoleTabs size="xs">` 并同步 `patchClashMode`
- [x] `PRX-02` 分栏视图 vs 经典列表切换 — Contract / Build/Type：`src/pages/proxies.tsx` 使用 `<ConsoleTabs size="xs">` 条件显隐与持久化 `clash-verge-proxy-layout-mode`
- [x] `PRX-03` 链式代理模式开关与确认弹窗 — Contract：`src/pages/proxies.tsx` 保留 `<BaseDialog>` 退出清链确认
- [x] `PRX-04` 前置状态机与空态引导 — Contract：`ProxyEmptyState` 保留全部状态分支与恢复按钮
- [x] `PRX-05` 分栏视图 (`ProxySplitView`) — Contract / Build/Type：`proxy-split-view.tsx` 适配 240px 左侧组栏、`ConsoleTabs` 排序、`--cs-*` 表面与 `VirtualList` 列计算
- [x] `PRX-06` 经典列表/网格与多列布局 — Contract：`NormalProxyGroups` 保留 `StickyVirtualList`、`ProxyRender` 与滚动位置记忆
- [x] `PRX-07` 代理组头左右区块拖拽互换 — Contract：`ProxyGroupHeaderBlock` 保留 `@dnd-kit/react` 工具区互换
- [x] `PRX-08` 悬浮代理组快速导航器 — Contract：`ProxyGroupNavigator` 保留悬停/点击索引跳转
- [x] `PRX-09` 组头部状态持久化 — Contract：`useHeadStateNew` 保留 Profile 隔离存储
- [x] `PRX-10` 组级工具栏操作 — Contract：`ProxyGroupTools` / `ProxyHead` 保留全部按钮与 600ms 防抖
- [x] `PRX-11` 高级过滤语法与 5 级延迟排序 — Unit / Contract：`use-filter-sort.test.ts`（2 条）与 `delay.test.ts`（3 条）通过
- [x] `PRX-12` 节点切换、组权限、`📌` 固定与能力徽章 — Unit / Contract：`use-proxy-selection.test.ts`（1 条）通过，全部切换与解固行为保留
- [x] `PRX-13` 单节点与全组延迟测试引擎 — Unit / Contract：`DelayManager` 零改动
- [x] `PRX-14` 代理集合管理抽屉 (`ProviderButton`) — Contract / Build/Type：`src/components/proxy/provider-button.tsx` 按 `useUiShellMode()` 切换 `<ConsoleSheet>` / `<WorkbenchDrawer>`
- [x] `PRX-15` 链式代理左侧选择与组切换 — Contract：`ProxyGroupsChain` 保留组切换与重复节点提示
- [x] `PRX-16` 链式代理右侧拖拽重排与清空 — Contract：`ProxyChain` 保留 `@dnd-kit/react` 重排与 Entry/Exit 标签
- [x] `PRX-17` 链式代理连接、断开与内联告警 — Contract / Build/Type：`proxy-chain.tsx` 使用 `<ConsoleBanner severity="error">`，保留校验与无条件 `closeAllConnections`
- [x] `PRX-18` `ProxyGroupHeader` 与 `ProxyEmptyRow` — Contract：`proxy-render.tsx` 零逻辑变更保留
- [x] `PRX-19` 刷新后节点重绑定工具集 — Contract：`types/proxy-view.ts` 零逻辑变更保留

### 模块 D：配置订阅（Profiles）与编辑器体系 (`PRF-01` ~ `PRF-24`)

- [x] `PRF-01` URL 订阅导入栏 — Contract / Build/Type：`src/pages/profiles.tsx` 导入栏适配 `--cs-*` 与 `<ConsoleBadge>`，完整保留 `legacy tls` / `self_proxy: true` 重试链
- [x] `PRF-02` 窗口级 `.yaml`/`.yml` 拖拽导入 — Contract：`src/pages/profiles.tsx` 保留 Tauri `onDragDropEvent('drop')`
- [x] `PRF-03` Deep-link `location.state.current` 自动激活 — Contract：`src/pages/profiles.tsx` 保留路由静默激活逻辑
- [x] `PRF-04` 顶部操作：新建配置 (`New`) — Contract：保留 `New` 按钮打开 `ProfileViewer`
- [x] `PRF-05` 全部更新远程订阅 (`Update All`) — Contract：保留 8 并发池与 2s 节流
- [x] `PRF-06` 查看只读运行时配置 (`ConfigViewer`) — Contract：保留只读配置查看器入口
- [x] `PRF-07` 重新激活当前配置 (`Reactivate`) — Contract：保留 `enhanceProfiles()` 重激活入口
- [x] `PRF-08` 故障检测与紧急刷新 — Contract：保留异常/过期紧急刷新按钮
- [x] `PRF-09` 批量选择与批量删除确认 — Contract：保留变形批处理工具栏、三态全选与 `<BaseDialog>` 二次确认
- [x] `PRF-10` 单击/右键激活与串行队列 — Contract：保留 `activateProfile` 串行队列、400ms 延迟遮罩与 `closeAllConnections`
- [x] `PRF-11` 卡片手柄拖拽排序 — Contract：保留 `@dnd-kit/react` 排序与失败回滚
- [x] `PRF-12` 卡片信息展示 — Contract：保留活点、来源、90%/75% 流量色阶进度条与相对时间
- [x] `PRF-13` 点击更新时间切换下次自动更新 — Contract / Build/Type：`profile-inspector.tsx` 使用 `<ConsoleBadge>` 切换并同步 `verge://timer-updated`
- [x] `PRF-14` 快捷刷新、单删确认与右侧检视器 — Contract / Build/Type：`src/pages/profiles.tsx` 接入 `<ConsoleMasterDetail>` 停靠/滑入 `<ProfileInspector />`
- [x] `PRF-15` 14 项右键/更多菜单与二维码分享 — Contract：`ProfileItem` 与 `QrViewer` 14 项动作完整同步保留
- [x] `PRF-16` 新建/编辑配置元数据 (`ProfileViewer`) — Contract：保留 `<BaseDialog>` 远程/本地表单与校验
- [x] `PRF-17` 通用代码编辑器 (`EditorViewer`) — Contract：保留全屏居中 Monaco 模态编辑器
- [x] `PRF-18` 规则可视化 + 高级双模式编辑器 — Contract：`RulesEditorViewer` 保留全部 33 种规则与双模式切换
- [x] `PRF-19` 节点可视化 + 高级双模式编辑器 — Contract：`ProxiesEditorViewer` 保留分片异步解析与双模式切换
- [x] `PRF-20` 代理组可视化 + 高级双模式编辑器 — Contract：`GroupsEditorViewer` 保留 18 字段与图标缓存预览
- [x] `PRF-21` 全局扩展配置 `Merge` 卡片 — Contract / Build/Type：`src/components/profile/profile-more.tsx` 保留双击/右键外，**新增显式 `Edit` 图标按钮**（含 `stopPropagation()`）
- [x] `PRF-22` 全局扩展脚本 `Script` 卡片与重置 — Contract / Build/Type：`profile-more.tsx` 保留红点日志按钮、双击/右键、`Reset to Default` 并新增显式 `Edit` 按钮
- [x] `PRF-23` 全局脚本运行日志查看器 — Contract：`LogViewer` 入口与内容保留
- [x] `PRF-24` 共享虚拟分组列表 (`GroupedVirtualList`) — Contract：无逻辑改动保留

### 模块 E：连接监控（Connections）模块 (`CON-01` ~ `CON-12`)

- [x] `CON-01` 累计总流量指示器 — Contract / Build/Type：`src/pages/connections.tsx` 页头 `--cs-surface` 遥测胶囊保留 `pageVisible` 门控与累计下行/上行显示
- [x] `CON-02` List / Table 视图切换 — Contract / Build/Type：`connections.tsx` 使用 `<ConsoleTabs size="xs">` 切换并读写 `connections-setting`
- [x] `CON-03` 一键关闭全部连接 — Contract：保留 `Close All` 危险按钮
- [x] `CON-04` 活跃/已关闭切换与清空已关闭 — Contract / Build/Type：`connections.tsx` 使用 `<ConsoleTabs size="sm">`（含 `disabled={ruleSaving}` 锁定）与条件 `Clear`
- [x] `CON-05` 协议过滤 (`All / TCP / UDP`) — Contract / Build/Type：`connections.tsx` 使用 `<ConsoleTabs size="xs">` 与 `savedNetworkFilter`
- [x] `CON-06` 连接关键词搜索 — Contract：保留 `<BaseSearchBox />` 与 `usePageSearch('connections')`
- [x] `CON-07` 列表视图排序、关闭与相对时间 — Contract：保留排序选择器、`VirtualList`、>=100 B/s 展示与单条关闭
- [x] `CON-08` 12 列虚拟表格、排序、拖宽与悬停断连 — Contract：`ConnectionTable` 完整保留并受益于控制台 `+208px` 横向空间扩展
- [x] `CON-09` 表格列管理抽屉 — Contract / Build/Type：`src/components/connection/connection-column-manager.tsx` 按 `useUiShellMode()` 切换 `<ConsoleSheet width="narrow">` / `<WorkbenchDrawer>`，保留列拖拽与最少 1 列防呆
- [x] `CON-10` 连接检视器 (`ConsoleMasterDetail` + `ConnectionInspectorPanel`) — Contract / Build/Type：`connections.tsx` 接入 `<ConsoleMasterDetail>`，`connection-detail.tsx` 使用 `<ConsoleTabs variant="underline">`
- [x] `CON-11` 快速创建/修改规则 (`ConnectionRuleDialog`) — Contract：`connection-rule-dialog.tsx` 保留 4 维度、3 域名范围与策略状态提示
- [x] `CON-12` 创建规则 — 加载/校验/防篡改分支 — Contract：保留重试、CIDR 校验、`getProfiles()` 二次检验与 `ruleSaving` 关闭拦截

### 模块 F：规则与内置应用分流（Rules）模块 (`RUL-01` ~ `RUL-09`)

- [x] `RUL-01` 三级 Tab 导航与可见刷新 — Contract / Build/Type：`src/pages/rules.tsx` 页头使用 `<ConsoleTabs size="sm">` 携带计数并保留 `pageVisible` 刷新
- [x] `RUL-02` 代理域名管理 (`Domains Tab` 左栏) — Contract / Build/Type：`rules.tsx` 改用 `<ConsoleSurface>` + `& .cs-surface__body`，保留搜索/添加/重置/删除与正则预览
- [x] `RUL-03` 强制直连域名/CIDR 管理 (`Domains Tab` 右栏) — Contract / Build/Type：`rules.tsx` 右栏 `<ConsoleSurface>` 保留解析校验与预览
- [x] `RUL-04` Apps Tab 未开 TUN 引导横幅 — Contract / Build/Type：`rules.tsx` 使用 `<ConsoleBanner severity="info">` 承载开启 TUN / 安装服务按钮
- [x] `RUL-05` Apps Tab 已安装应用搜索与手动添加 — Contract / Build/Type：`rules.tsx` `<ConsoleSurface>` 保留 macOS 候选搜索与手动进程添加
- [x] `RUL-06` Apps Tab 进程目录快捷开关 — Contract / Build/Type：`rules.tsx` `<ConsoleSurface>` 保留 `<ProcessCatalogSection />`
- [x] `RUL-07` Apps Tab 已添加应用启停与删除 — Contract / Build/Type：`rules.tsx` `<ConsoleSurface>` 保留开关列表与删除动作
- [x] `RUL-08` Effective Tab 生效规则搜索、列表与回顶 — Contract：`rules.tsx` 保留 `<BaseSearchBox />`、`VirtualList` 与 `ScrollTopButton`
- [x] `RUL-09` 规则集管理抽屉 (`ProviderButton`) — Contract / Build/Type：`src/components/rule/provider-button.tsx` 按 `useUiShellMode()` 切换 `<ConsoleSheet>` / `<WorkbenchDrawer>`

### 模块 G：内核日志（Logs）模块 (`LOG-01` ~ `LOG-06`)

- [x] `LOG-01` 实时日志采集暂停 / 恢复 — Contract / Build/Type：`src/pages/logs.tsx` 使用 `<ConsoleBadge liveDot={enableLog}>` 切换收集开关
- [x] `LOG-02` 排序方向切换与自动滚底 — Contract / Build/Type：`logs.tsx` 保留 Asc/Desc 切换与近底自动跟随滚动
- [x] `LOG-03` 清空日志 — Contract：`logs.tsx` 保留 `Clear` 按钮调用 `refreshGetClashLog(true)`
- [x] `LOG-04` 日志级别筛选与内核级别直达联动 — Contract / Build/Type：`logs.tsx` 使用 `<ConsoleTabs>` + `<ConsoleBadge>`，**点击级别徽标携带 `state: { section: 'clash', locateEntryId: 'settings.sections.clash.form.fields.logLevel' }` 深链直达设置项**
- [x] `LOG-05` 日志搜索与关键词高亮 — Contract：`logs.tsx` 与 `log-item.tsx` 保留 `highlightRegexCache` 高亮匹配
- [x] `LOG-06` 日志划词复制与单条悬停快捷复制 — Contract / Build/Type：`src/components/log/log-item.tsx` 适配 `--cs-border-subtle` / `--cs-hover` + `tabular-nums`，保留划词与悬停复制按钮

### 模块 H：设置（Settings）与全部 19 组子面板 (`SET-01` ~ `SET-43`)

- [x] `SET-01` 设置分类导轨、全挂载与深链支持 — Contract / Build/Type：`src/pages/settings.tsx` 保持 4 分区全挂载（`display: none` 切换）、212px 粘性 Rail、窄屏 `<ConsoleTabs>`，并支持 `location.state` 深链进入指定分组
- [x] `SET-02` 设置页顶栏外链 — Contract：`settings.tsx` 保留文档 / Telegram / GitHub `ButtonGroup`
- [x] `SET-03` 全局设置搜索与自动高亮穿透 — Contract / Build/Type：`settings-search.tsx` 新增 `initialLocateId` rAF 触发定位，保留 `.base-container > section`、`[data-settings-dialog]`、`[data-search-ready]` 与 `[data-setting-target]` 穿透契约；`pnpm lint` 确认 0 `@eslint-react/set-state-in-effect` 警告
- [x] `SET-04` 系统设置 — 系统代理/TUN 设置 & 卸载服务 — Contract：`SettingSystem` 无逻辑删减保留
- [x] `SET-05` 系统设置 — 应用代理入口 — Contract：`SettingSystem` 保留 `AppProxyViewer` 入口
- [x] `SET-06` 系统设置 — 开机自启 — Contract：`GuardState` + `Switch` 保留
- [x] `SET-07` 系统设置 — 静默启动 — Contract：`GuardState` + `Switch` 保留
- [x] `SET-08` Clash 设置 — 允许局域网 & 网卡查看 — Contract：`SettingClash` 保留开关与 `NetworkInterfaceViewer`
- [x] `SET-09` Clash 设置 — DNS 覆写开关、保护弹窗与配置 — Contract：`SettingClash` 保留 DNS 保护 `<BaseDialog>` 与 `DnsViewer`
- [x] `SET-10` Clash 设置 — IPv6 & 统一延迟 — Contract：`SettingClash` 双 `GuardState` 保留
- [x] `SET-11` Clash 设置 — 内核日志级别 — Contract / Build/Type：`SettingClash` 内核日志级别项与 `LOG-04` / `SET-03` 深链直达打通
- [x] `SET-12` Clash 设置 — 端口配置 — Contract：`SettingClash` 保留 `ClashPortViewer` 入口
- [x] `SET-13` Clash 设置 — 外部控制、CORS、WebUI、内核 — Contract：`SettingClash` 4 个子面板入口完整保留
- [x] `SET-14` Clash 设置 — UWP 工具 / GeoData / 隧道 — Contract：`SettingClash` 条件项与按钮保留
- [x] `SET-15` Verge 基础 — 界面语言 (14) & 主题模式 — Contract：`SettingVergeBasic` 保留 14 语种与主题切换
- [x] `SET-16` Verge 基础 — 托盘点击事件 — Contract：`SettingVergeBasic` 保留非 Linux 条件显示
- [x] `SET-17` Verge 基础 — 复制环境变量类型 — Contract：`SettingVergeBasic` 保留 Shell 类型选择与复制
- [x] `SET-18` Verge 基础 — 默认启动页 — Contract：`SettingVergeBasic` 保留 7 路由枚举选择
- [x] `SET-19` Verge 基础 — 启动脚本 — Contract：`SettingVergeBasic` 保留浏览/清空及回滚
- [x] `SET-20` Verge 基础 — 4 项抽屉入口 — Contract：`SettingVergeBasic` 保留 `ThemeViewer` / `LayoutViewer` / `MiscViewer` / `HotkeyViewer`
- [x] `SET-21` Verge 高级 — 备份 / 运行时配置 / 目录打开 — Contract：`SettingVergeAdvanced` 保留 5 项操作
- [x] `SET-22` Verge 高级 — 检查更新 — Contract：`SettingVergeAdvanced` 保留 `UpdateViewer` 入口
- [x] `SET-23` Verge 高级 — 开发者工具 / 轻量模式 / 退出 — Contract：`SettingVergeAdvanced` 保留全部 3 项操作
- [x] `SET-24` Verge 高级 — 导出诊断 & 版本号复制 — Contract：`SettingVergeAdvanced` 保留诊断导出与版本复制
- [x] `SET-25` `AppProxyViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(wide)`，保留 8 组控件与批量提交
- [x] `SET-26` `TunViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留 CIDR 校验与 Linux 条件字段
- [x] `SET-27` `SysproxyViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(wide)`，保留内嵌 PAC 模态编辑器与异步回滚
- [x] `SET-28` `NetworkInterfaceViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`
- [x] `SET-29` `DnsViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(wide)`，保留 24 字段 <-> YAML 与阻断校验
- [x] `SET-30` `ClashPortViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留 5 端口/随机端口/冲突校验
- [x] `SET-31` `ControllerViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`
- [x] `SET-32` `HeaderConfiguration` (CORS) 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留保存自动重启内核
- [x] `SET-33` `WebUIViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留占位符高亮与行内 CRUD
- [x] `SET-34` `ClashCoreViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留内核切换/更新/重启
- [x] `SET-35` `TunnelsViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(wide)`，保留列表与 `probeListener`
- [x] `SET-36` `ThemeViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留 8 色与 CSS `EditorViewer`
- [x] `SET-37` `LayoutViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(wide)`，保留 17 项即时设置
- [x] `SET-38` `MiscViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留 13 字段表单
- [x] `SET-39` `HotkeyViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`，保留 8 项快捷键录制
- [x] `SET-40` 备份与恢复系统 (5 组件) — Contract / Build/Type：`BaseDialog` 自动映射 `ConsoleSheet(default/wide)` 并保留嵌套删/恢复确认模态框
- [x] `SET-41` `ConfigViewer` 只读配置弹窗 — Contract：`EditorViewer readOnly` 居中模态保留
- [x] `SET-42` `LiteModeViewer` 抽屉 — Contract / Build/Type：`BaseDialog` 自动映射为 `ConsoleSheet(default)`
- [x] `SET-43` `UpdateViewer` 更新弹窗 — Contract：`BaseDialog presentation="modal"` 居中模态框保留

---

## 三、待真机桌面环境走查项与风险提示

由于当前在无桌面窗口与真实 Mihomo/Tauri Sidecar 运行时的 CLI 环境中执行验收（已通过静态类型检查、41 条单元测试、生产构建与 Vite 预览 HTTP `200 OK` 冒烟验证），以下运行时行为建议在启动 `pnpm tauri dev` 或完整桌面包时进行人工抽检：

1. **Tauri 原生 IPC 与平台特有分支**（Manual Path）：
   - 无边框窗口拖拽 (`data-tauri-drag-region`) 与 Linux 8 向缩放在真实 WebView 窗口中的拖动响应。
   - `ConsoleStatusDock` 系统代理 / TUN 1-Click 开关与 `SysproxyPrivilegeDialog`、`ServiceMigrationDialog` 真实服务提权交互。
   - `/profile` 窗口级 `.yaml/.yml` 文件拖放导入 (`onDragDropEvent`) 及 `/rules` macOS 已安装应用列表扫盘。
   - 跨平台（macOS / Windows / Linux）系统托盘点击行为与无边框按钮左右归位布局。
2. **自定义 CSS 注入兼容风险**：
   - 用户若在 `ThemeViewer` 中编写了硬编码依赖旧版 `.layout-content__left` / `.wb-section-card__body` 选择器的个人自定义 CSS 片段，在 `'console'` 模式下可能不会命中；遇到此类情况可在 `ConsoleTopNav` / `WorkbenchTopBar` 一键切换 `cv-ui-shell-mode` 到 `'legacy'`，或更新个人样式指向 `.cs-top-nav` / `.cs-surface__body`。
3. **跨页面联动手工回归建议路线**：
   1. 在 `ConsoleTopNav` 与 `ConsoleStatusDock` 验证代理模式切换与速率弹层（`SHL-11`、`SHL-12`）。
   2. 按 `Cmd/Ctrl+K` 检索并选中某个深层设置项（如 `DNS` 或 `Log Level`），验证自动跳转 `/settings` 并展开对应抽屉高亮（`SHL-18`、`SET-01`、`SET-03`）。
   3. 在 `/logs` 点击内核 `Log Level` 徽标，验证自动跳转 `/settings` 并定位高亮（`LOG-04` -> `SET-11`）。
   4. 点击顶栏「壳层切换」按钮在 `'console'` 与 `'legacy'` 之间往返切换，验证双向回滚无报错（`DEC-03`）。
