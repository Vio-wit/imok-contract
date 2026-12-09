# imok-contract

IMOK 合同生成器。给团队内部用：选一套模板，填达人信息，生成单页 A4 的中韩双语 PDF。

不面向达人注册，不做电子签名，不做审批流。

## 为什么单独一个仓库

从 `imok-platform` 拆出来，不继续放在里面。三个理由：

| 原因 | 具体冲突 |
|---|---|
| 技术栈不同 | 主站是 Nuxt SSR；这里是 uni-app（编译到 WXSS）+ Node PDF 服务 |
| 发布节奏不同 | 主站随时部署；小程序每次要过微信审核，1–7 天 |
| 权限模型不同 | 主站 Keycloak + 组织 + Postgres；小程序是微信 openid + 手机号 |

另外 `imok-platform` 已有 10 个 worktree，继续往里加东西只会让以后的拆分更贵。

## 仓库结构

```
packages/
  core/     模板 schema、i18n 字典、渲染逻辑、类型（纯 TS，不依赖框架）
  mini/     uni-app 小程序
  server/   PDF 生成（Playwright 执行 page.pdf）
templates/  模板 JSON + 多语言文案（数据，不是代码）
docs/       来源说明、环境、决策记录
```

`core` 单独成包，是为了让小程序、PDF 服务、以及将来主站的 Web 版共用同一套渲染逻辑，`import` 即可，不复制。

## 与 imok-platform 的关系

- 来源：`imok-platform` 仓库，分支 `feat/contract-dewyd-1to1`，提交 `3ab02b27`
- **模板以本仓库为准。** `imok-platform` 里那份是历史快照，不再新增模板。
- `imok-platform` 的 `apps/api/src/modules/contracts/`（45 个端点）与 `AgreementStudioPage.vue`（108.6KB）冻结，不再演进。

详见 [docs/00-来源与迁移.md](docs/00-来源与迁移.md)。

## 当前阶段

骨架。能用的现状版本还在 `imok-platform` 的 `feat/contract-dewyd-1to1`：本地起 dev server 后打开 `/studio/contracts`，左填表右预览，`Ctrl+P` 出 PDF。

## 文档

- [docs/00-来源与迁移.md](docs/00-来源与迁移.md) — 从哪来、搬了什么、什么没搬
- [docs/01-开发环境与工具链.md](docs/01-开发环境与工具链.md) — 装什么、微信开发者工具怎么用、跑通顺序