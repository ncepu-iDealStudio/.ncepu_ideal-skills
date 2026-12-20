# database-schema-designer

从自然语言、已有库结构或静态原型，设计 PostgreSQL、MySQL、SQLite 或 MongoDB 的数据模型。一句话需求会先用少量选项问清会改变表结构的产品决定；详细规格说明书和原型设计稿则先读完，只确认没写清、而且会改变表结构的点。PostgreSQL 与 MySQL 各用自己的写法，可以只做一种，也可以两种各出一份脚本。

改编自 [OneWave AI 的 database-schema-designer](https://github.com/OneWave-AI/claude-skills/tree/main/database-schema-designer)（MIT）。署名见 `NOTICE` 和 `LICENSE`。

## 什么时候用

- 新应用或新功能要建表、选主键、选索引、做多租户
- 已有 SQL、Prisma、Drizzle 或迁移目录，要改表而不是另起一套
- 用户只描述了业务，问「这些数据该怎么存」
- 用户给出静态原型目录（HTML 页面、交互脚本、旁边的说明），要求先读原型再设计库

本技能不负责把数据从一个数据库产品搬到另一个。

## 怎么和用户把需求谈清楚

先看输入有多完整，不先问用户要多深的访谈。

一句话需求，例如「帮我设计一个技能交换 app 的后台数据库」，每次只问一个会改变表结构的产品决定，并给出针对这个产品的选项，最后一项是「其他，我补充」。默认最多 4 轮。人群、交换方式这类问题要拆开问，不要第一条消息就把所有问题列完。

用户另外给了详细的需求规格说明书时，先读说明书。已经写明的功能不再追问。只确认说明书没写清、而且不同答案会增减表或关系的点。默认最多 2 轮；没有这种缺口就直接设计。

用户给出静态原型（例如「读 `test/prototype/pc_web` 的页面和交互后再设计」）时，按规格说明书处理，不按一句话需求。阅读顺序是：原型旁边的说明、共享交互脚本、当前页面、样例数据。说明和脚本里已经实现的规则（计费、幂等、登录门禁）视为已决定，不再追问。一个页面是一次查询或一次写入，不是一张表。`legacy/`、`archive/` 以及用户没点名的其他端不读。只确认会增减表或关系的缺口，默认最多 2 轮；没有这种缺口就直接设计。设计文档用「Prototype trace」记下读了哪些文件、跳过了哪些、每张表对应哪一屏或哪个存储键、哪些规则来自交互而不是页面标题。不另写一份需求说明书当作交付物。

用户说「直接设计」就不再提问，把没问到的内容写成假设，然后给出建表脚本和设计文档。`shallow` / `medium` / `deep` 只在用户自己说出这些词时才加问查询量、保留和合规。

## 交付什么

新建库：

- 一种引擎：`schema.sql`（MongoDB 为 `schema.js`）
- PostgreSQL 和 MySQL 都要：`schema.postgres.sql` 与 `schema.mysql.sql`
- `database-design.md`：假设、关系、每张表的用途和索引。输入是原型时，另有 Prototype trace（读过的文件、跳过的文件、表与页面或存储键的对应、来自交互的规则）

脚本里**每张表、每个字段都要带注释**，用用户的语言写业务含义（含单位与取值范围），不能只写表注释。MySQL 用字段 `COMMENT '...'` + 表 `COMMENT='...'`；PostgreSQL 用 `COMMENT ON COLUMN` + `COMMENT ON TABLE`；SQLite 用字段上方的 `--` 注释；MongoDB 用 `$jsonSchema` 里每个属性的 `description`。

命名与类型约定：表名用**单数**（`city`、`order_item`），主键叫**表名 + id**（`city_id`），外键直接用被引用表的主键名（`city_id`）；同一张表被引用两次时加角色前缀（`assignee_app_user_id`）。`created_at` / `updated_at` 用 `TIMESTAMP` 存 UTC，不用 `DATETIME`：MySQL 用 `TIMESTAMP` 并把会话时区固定为 `+00:00`，PostgreSQL 用 `timestamptz`。`status`、`is_deleted` 这类状态位用整数（MySQL `TINYINT UNSIGNED`、PostgreSQL `smallint`），注释里写清码表（如 `0=禁用；1=启用`），并加 `CHECK` 约束。默认**不生成外键约束**：引用列只写 `<表名>_id`，类型与被引用主键一致（MySQL 含 `UNSIGNED`），单独建索引，`ON DELETE` 的意图写进 `database-design.md`、由服务层执行；只有用户明确要求时才补 `FOREIGN KEY` 迁移。非空约束从宽：只有业务上不能缺、或者已给 `DEFAULT` 的字段才 `NOT NULL`，其余保持可空，避免插入时必须凑齐所有字段。

已有库：先读现有定义，交付差异清单和 up/down 迁移。只有用户明确要求重建时才给全量 `schema.sql`。

## 引擎注意

- 未知引擎且问完仍不知道时，默认 PostgreSQL，并写进假设。接下来要用本仓库的 `sql-to-fastapi`、`sql-to-flask`、`sql-to-gin` 或 `sql-to-springboot` 生成后端时，改为 MySQL：那些技能吃的是 MySQL `CREATE TABLE`，而且不执行 DDL。不要把 PostgreSQL 脚本交给它们。
- Supabase 不等于 PostgreSQL 18。先看项目的主版本，再决定能不能用 `uuidv7()`。`auth.uid()` 只写在 Supabase 的行级安全策略里。
- MySQL 没有部分索引。用生成列代替时，查询必须按该列过滤和排序。`utf8mb4_0900_ai_ci` 的唯一约束同时忽略大小写和重音，和 PostgreSQL 的 `lower(email)` 不一样。
- 时间列统一存 UTC：MySQL `TIMESTAMP`（整秒，不带小数位；会话时区 `+00:00`），PostgreSQL `timestamptz`。`TIMESTAMP` 到 2038 年为止，只有远超这个日期的截止时间才用 `DATETIME`，并在设计文档里写明。状态位一律用整数，注释写码表，不要用字符串状态。
- MongoDB 按访问模式嵌入或引用，不写关系型外键。

## 装到 AI 工具

把本目录整份复制到工具的 skills 目录，目录名保持 `database-schema-designer`。需要带上 `SKILL.md` 和 `references/`。

- Cursor：`.cursor/skills/database-schema-designer/`
- Claude Code：`.claude/skills/database-schema-designer/`
