# Kill Team Field Guide / 杀戮小队战地指南

## v1.31 · Favorites and saved rosters / 收藏特工与编成

- **Windows and Android** now start even if the saved favorites list is damaged. The app skips invalid operative references and keeps valid favorites, language settings and loadout choices.
- **Saved** opens even when a named roster is damaged. The app skips the affected copy as a whole. Other rosters and unfinished drafts remain available to load and edit.
- **Recovery** keeps the first affected collection under its original key with `.invalid` appended when local storage permits. Existing backups stay intact. Android version code is now 32.

- **Windows 和 Android** 在收藏列表损坏时仍可启动。应用会跳过无效的特工记录，保留有效收藏、语言设置和武器配置。
- **「收藏」页** 在已保存的编成中有损坏记录时仍可打开。应用会跳过整份受影响的编成副本，其他编成和未完成的草稿仍可载入和编辑。
- **数据备份** 在本地存储空间允许时，应用会在原键名后加上 `.invalid`，保存该组数据首次出现异常时的原始内容。已有备份不会被覆盖。Android 版本代码升至 32。

## v1.30 · Safer loading of saved data / 改进本地存档读取

- **Windows and Android** now check saved preferences, games, battle setups, opponent drafts, named rosters, pinned rules and recent teams when loading them. If a collection contains unreadable JSON or has the wrong top-level type, the app uses defaults for that collection and keeps loading the others.
- **Backup behavior** — When storage permits, the app keeps the first unreadable value under the original key with `.invalid` appended. Later failures leave that copy intact. The app does not automatically repair or restore it.
- **Known limitation (fixed in v1.31)** — Individual entries can still be invalid. Malformed favorites can prevent startup, and an invalid roster entry can stop **Saved** from opening.
- **Development** — Added saved-data recovery tests and documented Windows and Android build, signing and verification steps. Android version code is now 31.

- **Windows 和 Android** 现在会在读取时检查偏好设置、进行中的对战、对战准备、对手编成草稿、已命名的编成、置顶规则和最近使用的小队。如果某组数据的 JSON 无法解析或最外层类型不符，应用会对该组使用默认值，继续加载其他数据。
- **备份方式** — 本地存储允许时，应用会在原键名后加上 `.invalid`，保存首次读取失败的原始数据。后续读取失败不会覆盖这份备份，应用也不会自动修复或还原它。
- **已知限制（已在 v1.31 修复）** — 单条记录仍可能格式异常。收藏的特工数据异常可能导致应用无法启动，编成记录异常可能导致「收藏」页无法打开。
- **开发与构建** — 新增存档异常处理测试，并补充 Windows 和 Android 的构建、签名与验证说明。Android 版本代码升至 31。

## v1.29 · Approved Ops 2024 and 2025 / 历年认证行动

Go to **Missions → Approved Ops 2024 or 2025 → Deployment maps**. The two seasons offer 24 and 36 selections respectively, including the six Octarius layouts from the 2025 Tournament Companion. The six Gallowdark and six open boards are shared, giving 48 distinct diagrams. Choose a board in mission setup to use it during a game. In **Map tool**, switch between inspecting a piece and placing markers. Tap a pin to remove it. Save before leaving. Measurements are approximate. Use the tabletop for exact wall faces, positions, water boundaries and movement.

Open **Card rules** to browse the sequence, nine Crit Ops, twelve Tac Ops, Kill Op, Primary Op and either scouting or initiative cards. The guides summarize the rules in our own words. Compare rolls or scouting choices, check primary bonuses, open errata or start a Crit Op. During play, reveal your Tac Op when appropriate to activate its scoring fields. Confirm board conditions and exceptions at the table. Existing blank planners, saved pins, corrected Bheta-Decima reference boards and alternative Descent boards remain usable.

进入「任务 → 认证行动 2024 或 2025 → 部署地图」。两季分别有 24 和 36 个选项，其中包括 2025 锦标赛手册的 6 张奥克塔琉斯地图。加洛暗域与通用地形各 6 张为两季共用，共 48 张独立示意图。在准备任务时选择布局，对战中即可查看。在「地图工具」中可切换查看地形和放置标记。点按已有标记可移除，离开前请保存。图上距离为估计值，精确墙面朝向、位置、水域边界与移动距离请以桌面实测为准。

「卡牌规则」每季包含对战流程、9 项关键行动、12 项战术行动、击杀行动、主要行动及侦察或先手卡。可比较侦察选择或先手掷骰结果，查询主要行动奖励，查看勘误，或从关键行动直接准备任务。对战中按时公开战术行动即可启用相应计分栏。场面条件和特殊限制请在桌面确认。旧存档中的空白规划板、标记、修正地图与深入地下布局仍可用。

References / 参考资料 · [Warhammer Community](https://www.warhammer-community.com/en-gb/downloads/kill-team/) · [English update log / 英文更新日志](https://assets.warhammer-community.com/eng_02-12_kt_key_downloads_approved_ops_update_log-rceka2kege-xjccqr1ikd.pdf) · [Octarius / 奥克塔琉斯](https://assets.warhammer-community.com/eng_06-05_kt_approved_ops_2025_tournament_companion-9yxtdulpgd-ktlq8bvdto.pdf) · [BattleKit](https://battlekit.killteam.ru/) · [KT 中文助手](https://killteam.cn/rules) · [2024](https://www.scribd.com/document/832483891/KT3E-2024-ApprovedOpsMissionDeck-KTbay-DIY-v1) · [2025](https://wahapedia.ru/kill-team3/the-rules/approved-ops-2025/) · [KT Companion](https://www.ktcompanion.com/rules/missions)

## v1.28 · Missions / 任务

Open **Missions** or the mission selector in **Game**. Choose a pack, scenario, team and roster. All 16 [Warhammer Community mission downloads](https://www.warhammer-community.com/en-gb/downloads/kill-team/) are available offline in both languages. Twelve contain missions, campaign or supplementary rules. Two cover killzones and two are update logs. Use **Read rules** to search a publication or switch languages in place. Check the linked English errata when a translation differs.

Use **Map** to place objective, friendly, hostile or exploration markers. Save markers before leaving the board. The 54 boards include campaign maps and six Descent layouts, alongside the existing 24 Approved Ops 2026 maps. In Joint Ops, share one roster and tap P1/P2 to assign operatives. Use **NPOs** to record wounds and readiness. Resolve NPO decisions at the table, confirm board conditions in **Track objective**, and use **Finish** when the mission ends. Apply each tracker edit before leaving. A team can keep one active game at a time.

**Approved Ops 2024 and 2025** include nine Crit Op and twelve Tac Op scoring aids per season, tournament guidance, and official updates. Select your Tac Op privately and reveal it when instructed, then enter the relevant scoring events. Use your own season cards for full restrictions, setup and original layouts. A blank planner, alternative Descent boards and the corrected 2025 Bheta-Decima map 5 are available. The original commercial decks are not included.

打开「任务」或「对战」中的任务选择器，选择任务包、情景、小队与编成。16 份官方资料均支持离线中英双语阅读，包括 12 份任务、战役或附加规则、2 份杀戮区指南及 2 份更新日志。选择「查看规则」可在本册中搜索、原位切换语言。译文如有差异，请以英文规则及关联勘误为准。

点击「地图」放置目标、友军、敌方和探索标记，离开前保存。新增的 54 张地图包含战役地图与 6 张深入地下布局，另保留认证行动 2026 的 24 张部署地图。合作模式共用一支小队，点击 P1/P2 可分配特工。在「非玩家特工」中记录耐伤和就绪状态。请在桌面判定非玩家特工行为，在「记录目标」中确认战场条件并应用修改，满足终局条件后点击「结束」。每支小队可保留一场进行中的对战。

「认证行动 2024」与「认证行动 2025」每季各提供 9 项关键行动、12 项战术行动的计分辅助，以及赛事指引和官方更新。秘密选择战术行动，在规定时机公开并输入计分事件。完整限制、准备流程及原始布局请核对自备的当季卡组。可使用空白规划板、深入地下布局或 2025 年贝赫塔-狄希玛 5 号修正地图。应用未收录完整商业卡组。

Official tournament guidance / 官方赛事指引 · [2024](https://assets.warhammer-community.com/eng_03-06_kill_team_approved_ops_2024_tournament_companion-h3mxeldiki-pnicmvbv66.pdf) · [2025](https://assets.warhammer-community.com/eng_28-01_kill_team_key_downloads_approved_ops_2025_tournament_companion-ow1mucx9p1-jk7rmolmfe.pdf)

Historical scoring cross-checks / 历史计分辅助核对资料 · [2024](https://www.scribd.com/document/780007452/Kill-Team-24-Op-Cards) · [2025](https://www.wahapedia.ru/kill-team3/the-rules/approved-ops-2025/)

## v1.27 · Physical dice and auto-roll / 实体骰与自动掷骰

In **Game → Dice** or an attack, tap faces or enter several results such as `6431` or `6 4 3 1` and select **Add**. **Roll remaining** fills only the empty slots. Choose **Manual** under **Re-rolls & effects** for both teams’ automatic checks, including D3 effects. Enter D3 results as 1, 2 or 3. Review the results before confirming. **Auto-roll** remains the default for these checks. Your choice is saved on this device.

在「对战 → 骰子」或攻击结算中，点选骰点，或输入 `6431`、`6 4 3 1` 等多个点数后点击「添加」。选择「掷剩余骰子」可保留已输入的点数并自动补齐。要为双方手动输入重掷与效果检定的结果，请在「重掷与效果」中选择「手动输入」。D3 请填写换算后的 1、2 或 3，核对后确认。默认使用「自动掷骰」，本机会记住你的选择。

## v1.26 · Markers & tokens / 标识与指示物

Select **Markers & tokens** in a team for its reference or under **Rules** for the general key. Use **Tokens** during a game to switch between the active team, opponent and general guide without changing the game. Select an entry to enlarge it and follow its reference. Search works in both languages. The 41 teams with illustrated sheets have 359 entries including templates. The nine teams without sheets use clearly labelled suggestions. The general guide has 20 entries with isolated illustrations from the supplied marker key. No PDF or complete book page is included.

Weapon rules on datacards have individual controls, including Chinese lists separated with ， or 、. Select a standard keyword for its explanation. Team-specific rules link to the operative’s card.

在小队或「规则」中选择「标识与指示物」查看小队图鉴或通用图鉴。对战时点击「指示物」可在双方小队与通用图鉴间切换，不影响对战进度。点选图案即可放大或查看相关规则，支持中英文搜索。41 支小队共收录 359 项图示（含模板）。另外 9 支没有官方图表的小队使用明确标注的建议编号。通用图鉴含 20 项，图案取自本机提供的标识图例。安装包不含 PDF 或整页核心书图像。

数据卡上用中文逗号或顿号分隔的武器规则均可单独点选。标准关键词可查看释义，专属规则可前往对应特工的数据卡。

## v1.25 · Offline reference / 离线手册

All 50 team guides, Lite Rules, universal equipment, core updates and Approved Ops use searchable bilingual pages. Choose **Full page** to see nearby cards, select a page number to jump, or switch languages in the viewer. The English reading guide on Sanctifiers pages 13–17 is adapted from the Chinese appendix. Both releases exclude PDFs. The optional personal reader opens local files only. The original catalogue remains on the development PC.

全部 50 支小队的手册、简化规则、通用装备、核心规则更新与认证行动均可离线搜索和阅读。选择「整页」查看相邻卡片，点击页码跳转，或在阅读时切换中英文。净化者第 13 至 17 页的英文导读根据中文附录整理。两个发布包均不含 PDF。私人阅读器仅打开本地文件。原始资料保留在开发电脑上。

## v1.24 · Useful links / 常用链接

Choose **Links** after **Saved** to open [Warhammer Community downloads](https://www.warhammer-community.com/en-gb/downloads/kill-team/), [BattleKit](https://battlekit.killteam.ru/) or [Killteam.cn](https://killteam.cn/) in your browser. On phones the tabs are at the bottom. The websites require internet access.

在**收藏**后的**链接**页面，可以使用浏览器打开 Warhammer Community 的杀戮小队下载页、BattleKit 或 Killteam.cn。手机上的导航栏位于屏幕底部。访问网站需要网络连接。

## v1.23 · Rules, team filters and game setup / 规则、小队筛选与对战准备

- **Kill teams → All teams** combines bilingual search with faction, season and Classified filters. The English [2026 Tournament Companion](https://assets.warhammer-community.com/eng_09-12_kill_team_approved_ops_2026_key_downloads_tournament_companion-vhztk7wb6x-msxmxtfjb5.pdf#page=3) lists 28 Classified teams, including both Nemesis Claw and Mandrakes. Requisition exceptions still apply.
- **Rules → Reference** has six categories and an all-topics view. Search in either language, expand the summaries or tap an underlined term to open its procedure. Use **Appendix** for the bilingual terminology list and **Approved Ops 2026** for the nine Crit Op scoring reminders.
- **Game → Set up game** opens four steps for a team without an active game. Choose a Crit Op or draw one at random. Record setup initiative and choose a map. Select checked roster copies for both players, lock each Tac Op privately and choose your drop zone. Closing setup saves a draft for that team. The deployment diagram remains available in the game. Open **Mission scoring** to reveal an individual Tac Op and apply the changes. Hidden choices are for passing the device between players and are stored locally without encryption.
- **Deployment maps** offers six Hivesprawl sketches with links to the original free maps on pages 10–12. Use the official pages for exact positions. Volkus, Tomb World and Armageddon each have six interactive diagrams based on [killteam.cn’s battle planner](https://killteam.cn/battle). Tap a piece, rotate the board, zoom in or hide terrain. Tomb World uses tile intersections. The other maps use an inch grid. The diagrams are approximate. Check your [Approved Ops 2026 cards](https://www.warhammer-community.com/en-gb/articles/kgxjgcwa/shake-up-your-games-with-kill-team-approved-ops-2026/) for precise measurements. Existing games retain their scores and roster. A warning appears when a saved game originally used a practice layout.
- In **Rules → Reference → Core rules**, search for Ploys, Precedence, Roll-offs or Visibility & valid targets. Visibility includes three illustrated cases. Searching 拼骰 also finds 对掷.
- The normal Rules library contains written summaries and interactive diagrams. The separate personal PDF viewer stays hidden at launch. Both installers exclude private books. The organization and search flow draw on [killteam.cn](https://killteam.cn/rules). The [English downloads](https://www.warhammer-community.com/en-gb/downloads/kill-team/) take precedence if a translation conflicts.

- 在**杀戮小队 → 所有小队**中，可组合阵营、赛季、分类模式与中英文名称进行搜索。以英文锦标赛手册为准，28 支分类小队同时包含复仇之爪和曼德拉，征用特例仍适用。
- **规则 → 实战速查**提供六个分类和全部主题视图。可展开摘要、点击下划线术语查看详细步骤。在**附录**查看中英术语对照，在**认证行动 2026**查看九个关键行动的计分提示。
- 选择尚无进行中对战的小队，进入**对战 → 开始准备**。先选择或随机抽取关键行动，记录布置先手、选择地图，再选择双方编成副本、分别秘密锁定战术行动并分配降落区。关闭后会为该小队保留草稿。对战中可重新打开部署图，在**任务计分**中逐一公开战术行动并应用结果。秘密选择仅在界面中隐藏，本机存档未加密。
- **部署地图**包含六张巢城节区示意图，准确位置请查看锦标赛手册第 10–12 页。沃库斯、墓穴世界与哈米吉多顿各有六张交互示意图，参照 [killteam.cn 对战助手](https://killteam.cn/battle) 绘制。可点选地形、旋转、放大或隐藏地形。墓穴世界以地板交点为基准，其余为英寸网格。准确位置请核对认证行动 2026 地图卡。原先使用练习图的存档会显示提示，比分和编成保持不变。
- 在**规则 → 实战速查 → 核心规则**中搜索「计谋」「规则冲突与优先级」「对掷」「可见性与有效目标」。可见性提供三种图解，搜索「拼骰」也可找到「对掷」。
- 常规规则库提供文字摘要与交互图解。私人 PDF 阅读器启动时默认隐藏，两个发布包均不含私人书籍。界面组织与搜索流程参考 killteam.cn，译文冲突时以官方英文规则为准。

## Folders / 文件夹

| Folder / 文件夹 | Contents / 内容 |
| --- | --- |
| Windows | Windows launcher and runtime files / Windows 启动程序及运行库 |
| Android | Copy only **Kill Team Guide.apk** to your phone / 仅需将 APK 安装包传至手机 |
| PDFs | [Search by team name / 按小队名称搜索](PDFs/Index.html) · English / 英文 · Chinese / 中文 · Reference / 原始参考文件 |
| Guides | [Rule locations / 规则位置](Guides/Rule%20locations.md) · [Loadouts / 武器配置](Guides/loadout-photos.md) · [Photo sources / 图片来源](Guides/photo-sources.md) |

The local release folder `D:\Codex\Kill team\Release` contains a Windows transfer ZIP, the Android installer, guides and shortcuts for this PC. Screenshots are grouped under `Guides/Previews` by Teams, Game and Rules. The local project keeps shared interface files in `app`, logo artwork in `Reference`, private PDFs in `PDFs/Reference`, maintenance scripts in `tools` and build files in `tmp`.

本机发布文件夹 `D:\Codex\Kill team\Release` 包含 Windows 迁移压缩包、安卓安装包、指南和本机快捷方式。截图在 `Guides/Previews` 中按小队、对战和规则分类。本地项目的 `app` 为共用界面，`Reference` 存放标志原图，`PDFs/Reference` 存放私人参考文档，`tools` 存放维护脚本，`tmp` 存放构建文件。

## Windows

**Another Windows PC** — Copy the ZIP from the local Release\Windows folder, choose **Extract All**, then run **Windows/Kill Team Guide.exe** inside the extracted folder. The ZIP includes the offline bilingual pages and illustrations. The shortcuts in Release only work on the original PC. Rosters, favorites, settings and games are stored locally per Windows user and do not sync. See [transfer instructions](Windows/START%20HERE.txt).

**另一台 Windows 电脑** — 将 本机 Release\Windows 文件夹中的 ZIP 复制到新电脑，右键选择「全部解压缩」，再打开解压目录中的 **Windows/Kill Team Guide.exe**。压缩包内含可搜索的双语页面与插图。Release 中的快捷方式仅限原电脑使用。编成、收藏、设置及对战存档保存在本机 Windows 用户资料中，不会自动同步。参阅[迁移说明](Windows/START%20HERE.txt)。

Open **Windows/Kill Team Guide.exe** or the shortcut in Release\Windows. Keep the three DLLs beside the executable and the Windows and app folders together in the project directory. Windows x64 uses Microsoft Edge WebView2 Runtime. This PC has that runtime. The Windows app uses local files and works offline.

打开 **Windows/Kill Team Guide.exe** 或 Release\Windows 中的快捷方式。请将三个 DLL 文件保留在启动程序旁，并将 Windows 和 app 文件夹保留在同一个项目目录下。Windows x64 版依赖 Microsoft Edge WebView2 运行时，可离线使用。

## Android

Transfer **Android/Kill Team Guide.apk** to an Android 8 or newer device with an up-to-date Android System WebView. Install as a local test build. No account is required. All teams are available at first launch without a network connection. Clearing app data removes local saves.

将 **Android/Kill Team Guide.apk** 传至 Android 8 或更高版本的设备，保持 Android System WebView 为新版，然后安装本地测试版。无需账号。首次打开即能离线查阅全部小队。清除应用数据会移除本机存档。

## Team reference / 小队速查 · 1.17

Open **Kill teams → Tac Ops** to compare the selected team's objectives. Tap an archetype to filter the cards, then **Steps & tactics** to open the bilingual reference. The team selection link opens the source sheet. Three recent teams appear beside **All teams** and keep the same tab when you switch.

在「杀戮小队 → 战术行动」中对比当前小队可选的战术行动。点击类型筛选卡片，点击「步骤与战术」打开双语速查。「小队编成」可查看来源页。「所有小队」旁显示最近访问的另外三支小队，点击切换时保留当前标签页。

In **Mission scoring**, each side's matching archetypes appear first. Other choices remain available with a warning for custom scenarios. Inquisitorial Agents can choose any archetype. For Blades of Khaine, the eight operative roster determines the most common Aspect, including ties. While building a partial roster, the guide shows all possible options. A game uses the roster saved at game start.

在「任务计分」中，双方各自的可选类型优先显示。自定义场景仍可选其他类型，应用会提示。审判庭特工可选任意类型。凯恩之刃按八名特工中人数最多的武道计算，并列时保留各项选择。尚未选满时显示全部可能选项。对战中以开局时的编成为准。

For any of the 50 teams, open **Ploys** or **Equipment** to read offline summaries of four strategy ploys, four firefight ploys and four faction equipment options. Switch between EN and 中文 on the same tab. TP means turning point. The usual 1 CP cost is before discounts or exceptions.

50 支小队均可在「计谋」和「装备」页离线查看 4 项战略计谋、4 项交战计谋和 4 项阵营装备的速查摘要。点击 EN 或中文可在当前页切换语言。TP 即转折点。通常所需的 1 CP 未计入减免或例外情况。

These unofficial summaries follow the English team PDFs and their updates on [Warhammer Community](https://www.warhammer-community.com/en-gb/downloads/kill-team/). When language versions differ, the English rule takes priority. Tap a card title to see its source or a reviewed ruling. In the ruling view, **Full source card** opens the original card. Check the English wording for edge cases.

速查摘要由本应用整理，以 [Warhammer Community](https://www.warhammer-community.com/en-gb/downloads/kill-team/) 的英文小队规则及更新为准。中英文有差异时，摘要采用英文规则。点击卡名查看来源或现行裁定。在裁定窗口中点击「原始完整卡面」即可查看原卡。特殊情况请核对英文原文。

[English ploy preview](Guides/Previews/Teams/Quick-en.png) · [中文装备预览](Guides/Previews/Teams/Quick-zh.png)

[Tac Ops / 战术行动](Guides/Previews/Teams/Tac-Ops-en.png) · [Mobile / 手机版](Guides/Previews/Teams/Tac-Ops-zh.png) · [Ploys / 计谋](Guides/Previews/Teams/Ploys-en.png) · [Equipment / 装备](Guides/Previews/Teams/Team-equipment-zh.png)

## Rules / 规则

Choose **Rules → Reference → Diagrams** to find 48 illustrated examples across 18 topics. In a game, open **Rules reference → Diagrams**. Tap the buttons above each picture to compare cases. Switch between English and Chinese to see the same example in the other language. The drawings are schematic. Use the marked distances, not the grid, for measurements. Changing examples leaves your game untouched.

打开「规则 → 实战速查 → 图解」，即可浏览 18 个主题下的 48 个图例。对战中也可打开「规则速查 → 图解」。点选图上方的按钮对比不同情况。切换中英文会保留当前图例。示意图不按比例绘制，请以标注距离为准。切换图例不会影响对战。

[Terrain / 地形](Guides/Previews/Rules/Terrain-en.png) · [Cover / 掩护](Guides/Previews/Rules/Diagram-cover-zh.png) · [Visibility / 可见性](Guides/Previews/Rules/Visibility-en.png) · [Obscured / 遮挡](Guides/Previews/Rules/Obscured-en.png) · [Climbing / 攀爬](Guides/Previews/Rules/Climb-zh.png)

Android · [Partial sight / 局部可见](Guides/Previews/Rules/Android-visibility-zh.png) · [Blocked sight / 视线受阻](Guides/Previews/Rules/Android-blocked-en.png)

Open **Rules → Reference** to browse 121 offline topics. Start with the Strategy or Firefight shortcut, or search either language. Each topic separates the orange conditions from the teal tactical note. Bookmark a rule to pin it. On a flowchart, tap a numbered step to jump to its instructions. Tap a branch to highlight the outcome. The links underneath open related rules.

打开「规则 → 实战速查」，可离线浏览 121 个主题。点击「战略阶段」或「交战阶段」快捷入口，或用中文、英文搜索。橙色框表示条件与限制，青色框提供战术提示。点击书签加入常用。在流程图中点击编号跳至详解，点击分支高亮结果，下方链接打开相关规则。

In a guided game use **Phase guide** during Initiative, Gambits or Firefight. In **Mission scoring**, select a Tac Op and open **Reveal & scoring rules**. During an attack use **Rules reference**. Closing the overlay returns to your unfinished roll or scoring selections. Branches are for reference and have no effect on game state. Changing the overlay language leaves your game language unchanged.

引导对战的先手、战略计划与交战步骤可点击「阶段流程」。在「任务计分」中选择战术行动后，点击「公开与计分规则」。攻击时可用「规则速查」。关闭面板即可继续原掷骰或计分选择。流程分支仅供查阅，不会修改对战记录。面板语言可以独立切换。

Source labels distinguish printed page references, official updates, Universal Equipment and the supplied BattleKit Terrain and Tac Ops snapshots. The Actions and Weapons exports contained the same weapon pages. Action procedures use the supplied rules and English corrections. Consult the relevant publication for original maps, exact text and exceptions. The Windows ZIP and Android APK exclude private PDFs, page images of private books and the Core Book OCR index. Local PDFs stay on the device. Keep personal reference folders separate when sharing files.

出处标注区分印刷页码、官方更新、通用装备以及提供的 BattleKit 地形与战术行动快照。行动和武器导出文件的内容均为武器规则。行动流程依据提供的规则及英文勘误编写。原始地图、准确原文及例外请核对相应出版物。Windows 压缩包和安卓安装包均不包含私人 PDF、其页面图像或核心书 OCR 索引。本机 PDF 仅在设备上读取。分享文件时请单独保管私人参考资料。

[Windows overview / Windows 总览](Guides/Previews/Rules/Reference.png) · [中文示例 / Chinese example](Guides/Previews/Rules/Cover-zh.png) · [During an attack / 攻击中速查](Guides/Previews/Rules/Guard.png)

[Strategy flowchart / 战略流程](Guides/Previews/Rules/Strategy.png) · [Firefight / 交战阶段](Guides/Previews/Rules/Firefight-zh.png) · [Conditions and tactics / 条件与战术](Guides/Previews/Game/Stun-zh.png)

## Using the guide / 使用方法

- Select **All teams** to switch teams. Search by either language, including weapon and ability names. The slash key opens search on Windows.
- Open **Roster** on any of the 50 teams and use **Load example** for an editable starting team. You can also choose a loadout in **Operatives** and select **Add to roster**. Change individual copies separately. Tap a roster member’s name to see their selected weapon profiles and the original card link.
- Choose faction and universal equipment together in **Roster**. Changes update the selection check immediately. The counter uses selection slots, so the number of models can differ. Expand upgrades or choose additional options such as free ploys where applicable. Add requisitioned operatives from the Inquisitorial Agents picker.
- Each team keeps an editable working roster and multiple named copies. **Clear** removes only the working roster and equipment after confirmation. Bookmarks and operative preview choices are independent. The Windows and Android apps save separately.
- The checks use the included team selection cards, equipment rules and updates for standard pre-battle selection. Check scenario restrictions, tournament changes and in-game effects separately. Only Wrecka Krew Extra Armour adjusts the displayed stats. The latest Hand of the Archon PDF omits the Archsybarite card. Its base stats and weapons come from page 8 of the supplied October 2024 English booklet. Use the current errata on page 10 for abilities.
- **Full card** opens the complete native card. **Full page** shows adjacent panels. Check original documents where profiles differ between languages. The Chinese Battleclade Transfer Power correction appears on page 10.

- 在「所有小队」切换队伍，中英文均可搜索，包括武器和技能名称。在 Windows 中按 / 搜索。
- 50 支小队均可在「编成」中「载入示例」并编辑。也可在「特工」中选择武器配置，点击「加入编成」。同类型的特工可单独配置。点击编成中的特工姓名，查看所选武器的数据及原卡链接。
- 在「编成」中选择阵营和通用装备。每次修改都会自动检查。名额按编成规则计算，可能与模型数量不同。部分小队还可选升级、免费计谋等。审判庭小队可从添加特工列表中征用其他小队的特工。
- 每台设备可为每支小队保存一份当前编成和多份命名副本。「清空」经确认后仅移除当前编成和装备，保留收藏和特工预览配置。Windows 和 Android 分别保存。
- 检查依据当前收录的标准战前编成、装备规则及勘误。请另行核对任务限制、赛事更新及对战中的效果。仅破坏专队的附加装甲会自动修正显示属性。执政官之手现行 PDF 未提供阴谋团大享乐者的独立数据卡。基础属性与武器数据来自所提供的 2024 年 10 月英文版第 8 页，技能请查阅最新勘误第 10 页。
- 「完整数据卡」可查看原卡，「整页」可查看相邻卡片。中英文数据有差异时请核对原文。战斗支队「转移功率」中文勘误见第 10 页。

## Game / 对战

### Named rosters / 多份编成 · 1.11

1. Go to **Kill teams → Roster → Save roster**. Give the lineup a unique name within the team. You can save incomplete lists. Equipment, variants, marks, tactics, upgrades and weapon choices are included.
2. Use **Saved → Rosters** to load, rename, update or delete a copy. **Overwrite** takes the current working roster of that team. Loading a copy replaces the working draft after confirmation. An active game keeps its own snapshot.
3. Open **Game** in the main navigation. Pick your team and a saved roster. Choose an opponent, then an example, a saved copy or a custom edit. Each team may have one ongoing game as the home team. Named rosters are local to each installation.

1. 在「杀戮小队 → 编成 → 保存编成」中输入本队唯一的名称。可保存未完成的编成。副本包含装备、变体、印记、战术、升级和武器配置。
2. 在「收藏 → 编成」中载入、重命名、覆盖或删除副本。覆盖使用该队当前编成，载入需确认替换当前草稿。已开始的对战保留开局阵容。
3. 在主导航打开「对战」，选择我方小队与收藏编成，再选择对手小队及示例、收藏或自定义编成。每支小队可作为我方保留一局对战。不同设备分别保存。

### Ability prompts / 能力提示 · 1.12

[Coverage for all 50 teams / 50 支小队支持清单](Guides/Abilities.md) · [Rescue prompt / 救援提示](Guides/Previews/Game/Rescue.png) · [Operative abilities / 特工能力](Guides/Previews/Game/Abilities-zh.png)

1. In **Game**, select a side. In a guided game, open **Check this phase** for suggested cards. Switch sides to check the other team. Tap **Abilities** on a living operative to read a card or use an action. Confirm the cost, target and printed restrictions. An action marked **Track AP only** leaves its effects to you.
2. Choose **Start activation** when offered to expire old effects or resolve ongoing damage. Mark the operative **Expended** at the end of its activation. Check the next group activation before switching players.
3. Use **Attack** for combat prompts. Confirm visibility, support and positioning at the table. The app pauses for supported choices, including rescues and blocks. If a medic is out of range, choose the ineligible option. Declining an eligible first opportunity can consume that opportunity. Review both sides before **Apply result**. Undo restores the entire exchange.
4. The English card index suggests possible timings. Reminders can miss effects or include irrelevant ones. Movement, terrain, unusual sequences and any effects beyond the ones shown still need the card. In particular, check other reactions manually for area damage or wounds entered outside Attack.

1. 在「对战」选择一方。引导对战中展开「本阶段提示」查看相关卡片，切换阵营查看另一方。点击存活特工的「能力」，查看卡片或使用行动。请确认费用、目标和原卡限制。「仅记录 AP」的行动效果请自行结算。
2. 出现提示时点击「开始激活」，清除到期效果或结算持续伤害。激活结束时将特工标记为「待机」。交给对手前请检查成组激活提示。
3. 点击「攻击」进行战斗结算，确认可见性、支援和位置。遇到已支持的救援、格挡等选择时，应用会暂停。若医疗兵超出距离请选择不符合条件。符合条件时放弃首次救援机会，可能消耗本次机会。确认双方结果后点击「应用结果」，「撤销」可还原整次结算。
4. 时机提示根据英文卡片生成，可能遗漏或多报。移动、地形、特殊流程及未列出的效果请按原卡处理。范围伤害或在「攻击」之外手动扣除耐伤时，请另行检查适用反应。

### Resolving combat / 战斗结算

Select either side and tap **Attack** on an operative or a weapon in its game preview. Confirm the opponent, weapon, cover, ploys and other conditions. Choose a melee weapon for retaliation. Enter physical results or roll in the app. Expand **Re-roll options** to spend CP or use eligible abilities. Choose how to cancel hits or alternate melee strikes and blocks. **Apply result** commits the exchange. Closing it first discards the preview. **Undo** reverses the whole exchange.

切换至任意一方，点击特工的「攻击」或对战预览中的武器。确认目标、武器、掩体、计谋和其他条件，近战时选择反击武器。可输入实际骰点或在应用中掷骰。展开「重掷选项」使用 CP 或适用能力。选择抵消方式，或交替进行出击和格挡。「应用结果」同时更新双方，提前关闭则放弃预览。「撤销」还原整次结算。

- Supported effects include injury, armour, Hardy, Lethal, Piercing, Severe, Rending, Punishing, Accurate, Shock, Stun, Hot, Devastating, Wrecka points, Poison, Frenzy, Living Metal, shared equipment limits and selected faction abilities. Strategy ploys marked **Combat modifier** carry into eligible attacks for the current turning point. Check required positioning and action conditions. Other ploys can still be recorded for CP.
- Confirm range, visibility, order, free actions and legal activation at the table. Resolve secondary targets, unusual damage expressions and unlisted special effects from the cards. The app rolls secondary checks such as damage reduction automatically. Use manual wound and score controls for exceptions. The generic **Dice** tool is independent of the game.
- 支持受创、装甲、强健、致命、穿刺、严重、撕裂、重击、精准、震荡、震慑、过热、毁灭、破坏点、中毒、狂暴、活体金属、装备共享次数及部分阵营能力。标注「战斗修正」的战略计谋在本转折点内作用于适用的攻击。需确认位置和行动条件，其余计谋可记录 CP 消耗。
- 由玩家确认射程、视线、命令、免费行动与激活合法性。次要目标、特殊伤害表达式及未列出的效果按原卡处理。减伤等附加检定由应用自动掷骰。特殊情况可手动修正耐伤与得分。单独的「骰子」工具与对战记录相互独立。

### Mission scoring / 任务计分

In a guided game, open **VP → Mission scoring** each turning point. Choose a shared Crit Op and each revealed Tac Op. Record the eligible events or marker owners for this turning point. Applying the calculation replaces the selected columns for the turn. Manual entries remain available. With **Targeted for Elimination**, mark the two chosen enemies before resolving attacks. Kill grades, casualty reversals and endgame bonuses use the saved battle state.

在引导对战中，每个转折点打开「VP → 任务计分」，选择双方共用的关键行动及各自已公开的战术行动。记录本回合符合条件的事件或目标归属。应用后替换本回合已选项目的得分，仍可手动更正。使用「定点清除」时，请在攻击前标记选定的两名敌人。击杀等级、复活扣分和终局奖励按已保存的战况计算。

[Game / 对战](Guides/Previews/Game/Match.png) · [Saved / 收藏](Guides/Previews/Teams/Android-saved.png) · [Combat / 战斗](Guides/Previews/Game/Combat.png) · [Scoring / 计分](Guides/Previews/Game/Scoring.png)

### Two rosters and dice / 双方编成与骰子

[Dice check / 骰子检定](Guides/Previews/Game/Dice.png)

1. Open **Roster → Game → Opponent team** before starting. Choose any team, including your own. The app copies its saved lineup or loads an example. **Edit opponent roster** changes a separate copy. Choose **Done**, then start either mode. An existing game keeps its original format until you choose **New game**.
2. Tap either team above the operative list to switch sides. Tap the note icon to set wounds to zero immediately. Healing above zero reverses a casualty. For a special case such as Fellgor Frenzy, mark the operative as counting toward Kill Op while it still has wounds.
3. Each Kill row shows your grade and eligible enemy losses over the eligible starting size. Expendable models are flagged and excluded from both counts. Tap the row for thresholds or to override a grade. The [Approved Ops 2026 table](https://wahapedia.ru/kill-team3/the-rules/approved-ops-2026/) covers 5–14 eligible operatives. Choose a grade manually outside that range. In manual mode enter **Other VP** only. The total includes Kill Op and the endgame lead point.
4. Tap **Dice** for a standalone check. Enter physical D6 faces or roll in the app. Tap any result to remove it. Fixed attack profiles prefill dice, target and Lethal where available. Check modifiers, re-rolls, special rules and damage separately.

1. 开局前进入「编成 → 对战 → 对手小队」。可选择同一支小队。系统复制已存编成，或载入示例。「编辑对手编成」只修改独立副本。点击「完成」后选择对战模式。已有对战保留原模式，选择「新对战」可重新设置。
2. 点击特工列表上方的小队标签切换双方。点击备注图标可直接将耐伤归零，恢复到零以上会撤销击杀。狂暴等特殊情况可勾选仍有耐伤时计入击杀。
3. 击杀栏显示己方等级、敌方计入的损失及开局人数。消耗品等不计分特工会被标记，并从两项人数中排除。点击击杀栏可查看门槛或手动修正等级。认证行动 2026 的表格适用于 5 至 14 名计分特工，超出范围须手动设定。手动对战只需填写「其他 VP」，总分已包含击杀和终局领先奖励。
4. 点击「骰子」进行独立检定，可输入实际骰点或随机掷骰。点击结果可移除。固定攻击属性会预填骰数、门槛和适用的致命值。请另行处理修正、重掷、特殊规则和伤害。

**Battleclade** has updated bilingual cards for Noospheric Network and all four faction equipment options. Neurocyclic Reserve Cells allows one 0 AP Transfer Power per turning point without rolling. Tap the use marker to track it. The original cards and update log remain available.

**战斗支队**的智慧圈网络和四项阵营装备已按英文版更新中英双语卡面。神经循环后备电源每个转折点可让一次转移功率消耗 0 AP，无需掷骰。可点击按钮记录使用状态。原卡和勘误仍可查看。

### Guided game / 引导对战

Choose **Roster → Game → Guided · Approved Ops 2026**. Start with terrain and objectives, choose the initial initiative player and deploy. Roll for initiative each turning point, resolve initiative cards at the table, then tap the chosen player and confirm **Ready & gain CP**. This grants the normal CP once and readies survivors. Apply other modifiers manually.

In the first Gambit step, pass the device for private Primary Op selections. Choices are hidden in the UI until the end. Open ploys for the current phase. In Firefight, set orders and mark activations. If your team has no ready survivors, eligible expended operatives with Engage can record a Counteract after you confirm the opponent still has a ready operative. Use notes for exceptions.

Tap **VP** to enter the new Crit and Tac points each turning point. Enter Kill grades only when tracking one roster. Use your mission cards to determine awards. At the end of TP4 the tracker compares kill grades, adds the extra point to the higher grade and calculates each primary bonus. Resume to correct the score. The tracker does not determine objectives or validate the board state.

选择「编成 → 对战 → 引导对战 · 认证行动 2026」。确认地形和目标，选择初始先手并部署。每个转折点掷骰并在桌面上处理先手卡，再点击获得先手的玩家，确认「就绪并获得 CP」。系统会结算一次常规 CP 并让存活特工就绪。其他修正请手动处理。

第一次战略计划时，轮流使用本机秘密选择主要行动，界面在终局前隐藏选择。可随时查看当前阶段的计谋。交战时切换命令并记录激活。己方没有就绪特工时，确认对手仍有就绪特工后，可为符合条件的交战待机特工记录一次反应。特殊情况请用备注记录。

点击 VP，按任务卡填写每个转折点新增的关键行动和战术行动得分。仅记录我方编成时，需同时填写新增击杀等级。第四个转折点结束时，系统比较击杀等级，给较高方加 1 分，再计算主要行动奖励。可恢复对战以更正记录。系统不判断战场状态或目标是否达成。

### Manual game / 手动对战

1. Choose **Roster**, then **Game → Manual game**. The tracker keeps a separate copy of the lineup, weapons and equipment. Tap an operative’s name for their weapons or the page icon to write a status note.
2. Tap a player to set initiative. Adjust both players’ CP and any VP outside automatic scoring. Both begin with 2 CP before first-turn gains. Apply mission rules, CP gains and special abilities yourself.
3. Adjust remaining wounds and AP. Tap the order or activation token to change it. Marking an operative expended sets AP to zero. Below half wounds the tracker flags injury. At zero it marks the operative incapacitated. The datacard still shows base values.
4. **Next turn** readies survivors and restores AP. Orders, wounds, notes and scores carry over. Finish after the fourth turning point or resume to make corrections. Up to 20 changes can be undone during a session. **New game** clears that team’s game after confirmation and preserves the roster.

Each device saves one game per team. Reopen **Game** to continue after a restart. Undo history clears when the app restarts.

1. 在「编成」中组队，选择「对战 → 手动对战」。本场使用独立保存的阵容、武器和装备。点击特工姓名查看武器，点击文档图标记录状态。
2. 点击玩家标记先手。手动调整双方的 CP 和自动计分以外的 VP。双方初始各有 2 CP，尚未计入首回合收益。任务规则、CP 收益和特殊技能需手动处理。
3. 调整剩余耐伤和行动点，点击命令或就绪状态进行切换。进入待机时行动点归零。耐伤低于一半时标记为受创，降至零时标记为残废。数据卡仍显示基础值。
4. 「下一转折点」使存活特工恢复就绪和行动点，保留命令、耐伤、备注和比分。第四个转折点后可以结束对战，也可恢复对战并修改记录。可撤销本次使用期间的最近 20 次操作。「新对战」经确认后清除该队对战进度并保留编成。

每台设备为每支小队保存一场对战。重启后进入「对战」即可继续，撤销历史会随重启清空。

## Figures and editions / 模型与版本

Choose a weapon loadout to change the miniature preview. Each roster member keeps their own selection. Tap the miniature on a datacard, in the roster or in a roster preview to enlarge it. If the pictured model is an example, the number identifies the selected loadout. A separate panel shows a weapon close-up or equipment symbols. A close-up may show that weapon on another model in the same team. Where available, open **Source page**, **Original photo** or **Article photo**. The 469 profile references include shared miniatures and individual views of group photos. Some drone photos omit the clear flight stand. The loadout and weapon table are the reference for a particular build.

Of 409 selectable loadouts, 194 have full miniature photos matched by visible weapons. The other 215 show a reference model with a weapon detail (91) or symbols (124). Open **Original photo** to see an uncropped store or hobby photo. The guide avoids vintage miniatures and uses team references if the sculpt is uncertain. Some pictures show unpainted models or conversions, and secondary gear may be out of sight.

For team rules, the latest reviewed English edition and its amendments govern both languages. Other documents use revision dates, with English preferred on a tie. The guide labels the version and lets you switch languages. Corrected stats and weapons appear in both languages. Original PDFs remain unchanged. For unstructured text, use the preferred source in the viewer to resolve any wording differences.

切换武器配置时，模型预览会自动更新。编成中的每名特工会独立保存配置。点击数据卡、编成列表或编成预览中的模型即可放大。标有「参考模型」时，数字表示配置序号，附图显示武器特写或装备图标。特写可能取自同小队使用该武器的其他模型。部分模型可查看「图片来源页」「原图」或「专题照片」。469 个特工条目的参考图中，部分共用模型或取自合照。有些无人机未显示透明支架。具体配置请以所选武器和数据表为准。

409 种可选配置中，194 种配有按可见武器匹配的全身照。其余 215 种采用参考模型，并显示武器特写（91 种）或图标（124 种）。点击「原图」可查看商店或玩家发布的完整照片。不使用老款模型照片，版本不明时采用小队参考图。部分为未涂装或改造模型，副武器可能未展示。

小队规则的中英文版本均以已核查的最新英文版及其勘误为准。其他文件按官方更新日期比较，同日优先采用英文。两种语言均显示修正后的属性和武器数据，PDF 原文保持不变。阅读器标明优先版本并可切换语言。规则文字有歧义时请核对优先版本。

## Team errata / 小队勘误 · 1.10

Open a team’s **Updates** tab and select a rule or operative. The corrected passage appears on the card and in game previews. The English log and native cards remain available for context. See the [bilingual team index](Guides/Errata.md) for 197 rulings, clarifications and card checks covering 213 cards across the 49 teams in addition to Battleclade. Legion of the Damned and Nobz Mob have only card checks. These notes cover changed passages. Consult the source cards for all remaining conditions. The guide does not enforce every rule automatically.

打开小队的「更新」页，选择规则或特工。卡片与对战预览均显示修订条款，可查看英文更新日志和完整卡片。[双语小队索引](Guides/Errata.md)收录战斗支队以外 49 支小队的 197 条裁定、注解与卡面核对，涉及 213 张卡片。咒缚军团和强蛮人暴群仅有卡面核对。其余条件请参阅原卡，部分规则需要手动执行。

For Murderwing’s Warp Talon, the amendment on page 12 overrides the printed card. Hand of the Archon still uses a marked older Archsybarite profile because the English download omits its card. Existing Gellerpox rosters with duplicate Vermin selections are flagged for review and left intact.

屠戮之翼的亚空间利爪以第 12 页英文勘误为准。执政官之手英文文件缺少大享乐者卡片，应用保留并标注旧版资料。盖勒痘魔编成如重复选择变异害虫，应用会提示检查并保留已保存的选择。

[Desktop example / 电脑示例](Guides/Previews/Teams/Updates-en.png) · [Phone example / 手机示例](Guides/Previews/Teams/Updates-zh.png)

## Rules updates / 规则更新

Use **Errata** during guided play, or **Updates** in the team tabs. The Approved Ops update log covers the 2025 and 2024 decks. The 2026 tournament companion is separate. Selected operative reminders link to their update pages. Core corrections include Counteract, cover, combat resolution and Severe. Other rules and exceptions require consulting the linked reference pages. Existing games keep their original mode.

引导对战中点击「勘误」，或在小队中点击「更新」。认证行动更新日志适用于 2025 和 2024 卡包，2026 锦标赛手册单独列出。部分特工的提示可直接打开相应更新页。核心规则提示已修正反应、掩护、近战结算和严重。其他规则及例外请查看相应手册页面。已有对战保留原模式。

## Sources and maintenance

### Local updates and automatic cleanup / 本地更新与自动清理

Set `versionName` and increment `versionCode` in `Android/AndroidManifest.xml` for a new version. From the project root, use PowerShell 7.2 or later to run `pwsh -File .\tools\release.ps1`. This builds and verifies both packages before replacing local releases. For a single platform use `Windows/package.ps1` or `Android/build.ps1`. Use `Windows/build.ps1` for the launcher alone.

Each build cleans its own temporary folder under `tmp`. Once the Windows package is installed, cleanup removes older guide ZIPs in `Release/Windows` only when the filename and embedded version agree. Android replaces its fixed-name APK. A failed build leaves previous releases in place. If rollback fails, keep the recovery folder shown in the warning. Preserve `PDFs`, source files, `Android/local-test.p12`, `tmp/deps` and catalogue snapshots. Never empty the whole `tmp` directory. Run `pwsh -File .\tools\release-check.ps1` to test the workflow with a disposable project and key.

发布新版本时，在 `Android/AndroidManifest.xml` 中更新 `versionName` 并递增 `versionCode`。在项目根目录使用 PowerShell 7.2 或以上版本运行 `pwsh -File .\tools\release.ps1`。两个安装包均验证通过后才会更新本地发布文件。单独打包可运行 `Windows/package.ps1` 或 `Android/build.ps1`。`Windows/build.ps1` 仅生成启动程序。

每次构建结束时自动清理本次临时目录。Windows 打包成功后，仅删除 `Release/Windows` 中名称和内置版本号一致的本应用旧版压缩包。Android 会替换同名 APK。构建失败时保留上一版。如果回滚失败，请保留警告中指定的恢复目录。请保留原始 PDF、源代码、签名密钥、开发工具和资料快照，切勿清空整个 `tmp` 目录。

After checking the PDF revisions, run `python tools/weapon-types.py` to regenerate the ranged and melee map from English card symbols. Review any unmatched weapon rows before packaging the app. The combat and mission tests run from `tools/play-check.cjs` as part of `node tools/check.cjs`.

Run `node tools/verify-catalog.cjs` with Playwright and Edge to refresh the official English list. Run `python tools/revisions.py` to verify the reviewed file hashes, dates and card references and regenerate the bilingual index. If a publication changes, review the PDF, update `tools/revisions.txt` and renew the corresponding hashes in `tools/reviewed-files.json` before rebuilding. Run `node tools/check.cjs` to exercise the localized links and previews.

Workflow references include [KTDash](https://ktdash.app/) and [BattleKit](https://battlekit.killteam.ru/). The guided mode follows the [2026 sequence and scoring reference](https://wahapedia.ru/kill-team3/the-rules/approved-ops-2026/) with the local English and Chinese official updates from [Warhammer Community](https://www.warhammer-community.com/en-gb/downloads/kill-team/). Run `python tools/ops.py` to refresh the additional document metadata and check the team update pages after rebuilding the catalogue.

The main miniature galleries are in the team PDFs. The Chinese Sanctifiers edition contains the gallery missing from the English copy. Additional reference images come from [Warhammer Community’s Sanctifiers feature](https://www.warhammer-community.com/en-gb/articles/touklxnz/the-sanctifier-kill-team-spreads-faith-with-fire-and-shouting/), [Ashes of Faith](https://www.warhammer-community.com/en-gb/articles/DjILdLCU/join-the-inquisition-to-hunt-a-mutating-chaos-cult-in-a-new-kill-team-campaign-expansion/) [Death Korps Gunners](https://www.warhammer-community.com/en-gb/articles/hDxuxE7U/veteran-guardsmen-show-us-how-kill-team-tactics-must-change-on-a-space-hulk/) and the October 2024 Chaos Cult and Pathfinders PDFs in PDFs/Reference. Additional photographs are credited in Guides/photo-sources.md and Guides/loadout-photos.md. The latter lists the 245 combinations checked against store and hobby galleries. Check the loadout indices and viewports in app/variants.js when updating the catalogue. Run `python tools/figures.py` after importing a new catalogue and reviewing the PDF page and image indices in tools/figures.txt. Check the full-build matches and equipment insets in tools/details.txt and the same-team weapon views in tools/weapon-views.txt. The latter uses percentages from the top left of each original photograph.

The loadout mappings in app/selection.js use profile and weapon positions in app/data.js. Check them against both language editions after changing the catalogue. Run `node tools/rosters.cjs` from the project root for bilingual selection tests. Run `node tools/check.cjs` with Playwright and Edge to test the shared interface directly from `app`. Packaging checks the bundled assets against the source files.

This unofficial personal reference uses the supplied Reference folder and [Warhammer Community downloads](https://www.warhammer-community.com/en-gb/downloads/kill-team/). Games Workshop owns the original publications and official imagery. Hobby photographs belong to their respective creators. The index is a snapshot from 28 December 2026. It does not automatically fetch new editions. Both languages have separate PDF filenames and revision dates in app/data.js. Changes on the publisher’s site may invalidate remote links.

The Windows wrapper is in Windows/Guide.cs and the Android shell is in Android/MainActivity.java. Local build tools are under tmp/deps. The APK uses a local test key, unsuitable for public releases. The UI is HTML, CSS and JavaScript in app/. PDF.js, Barlow Condensed and WebView2 license notices are under app/vendor and Windows. For private builds, preserve the originals in PDFs/Reference and the paired catalogue snapshots. The ingestion scripts use Python 3, pypdfium2 and Pillow. Run tools/fetch.py, tools/extract.py, tools/art.py, tools/banners.py and tools/data.py in order. Regenerate the local directory with `python tools/pdf_index.py`. Review new layouts and pairings before rebuilding. With PyMuPDF installed, run python tools/native_pages.py --refresh from the project root after updating the public catalogue. Review changed card geometry, illustrations and translations. Normal builds use app/native-data.js and app/img/reference, with no access to the source archive.

## Downloads and building

Download the Android APK or Windows x64 ZIP from [GitHub Releases](https://github.com/Polar-Slater/KT-ref/releases). For build prerequisites, signing and checks, see [BUILDING.md](BUILDING.md).
