# 软件开发框架 - Subagent 协作模式

基于 OpenClaw Subagent 的多角色协作开发框架，通过 `state.yaml` 实现信息流转。

---

## 角色定义

| 角色 | 职责 | 输出物 |
|------|------|--------|
| **架构师** | 需求分析、技术选型、架构设计、代码审查 | 架构文档、ADR、模块划分 |
| **研发** | 功能实现、单元测试、代码优化 | 源代码、单元测试、实现文档 |
| **测试** | 测试计划、用例执行、Bug 追踪 | 测试报告、Bug 列表 |

---

## 阶段流转

```
┌─────────────┐
│ requirements │ ← 架构师分析需求
└──────┬──────┘
       │ state.requirements → approved
       ▼
┌─────────────┐
│ architecture │ ← 架构师设计技术方案
└──────┬──────┘
       │ state.architecture → approved
       ▼
┌─────────────┐
│ development  │ ← 研发实现功能
└──────┬──────┘
       │ state.development → completed
       ▼
┌─────────────┐
│   testing    │ ← 测试验证功能
└──────┬──────┘
       │ state.testing → passed
       ▼
┌─────────────┐
│    review    │ ← 架构师审查代码
└──────┬──────┘
       │ state.review → approved
       ▼
┌─────────────┐
│     done     │ ← 项目完成
└─────────────┘
```

---

## 快速开始

### 1. 初始化项目

```bash
cd /home/wcg/.openclaw/workspace/dev-framework
cp state.yaml projects/my-project/state.yaml
```

### 2. 启动架构师 Agent

```typescript
await sessions_spawn({
  task: `
作为架构师，请分析需求并设计技术方案。
状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-project/state.yaml

当前阶段：requirements
请完成：
1. 分析用户需求
2. 更新 state.yaml 的 requirements 部分
3. 设计系统架构
4. 更新 state.yaml 的 architecture 部分
5. 将 current_phase 改为 "architecture"
`,
  label: "架构师 - 需求分析与架构设计",
  cleanup: "keep"
});
```

### 3. 启动研发 Agent

```typescript
await sessions_spawn({
  task: `
作为研发工程师，请根据架构设计实现功能。
状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-project/state.yaml

当前阶段：development
请完成：
1. 阅读 state.yaml 的 architecture 部分
2. 实现分配的模块
3. 编写单元测试
4. 更新 state.yaml 的 development 部分
5. 将 current_phase 改为 "testing"
`,
  label: "研发 - 功能实现",
  cleanup: "keep"
});
```

### 4. 启动测试 Agent

```typescript
await sessions_spawn({
  task: `
作为测试工程师，请验证功能并报告问题。
状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-project/state.yaml

当前阶段：testing
请完成：
1. 阅读 state.yaml 的 development 部分
2. 执行测试用例
3. 记录测试结果和 Bug
4. 更新 state.yaml 的 testing 部分
5. 将 current_phase 改为 "review" (如通过) 或 "development" (如有 Bug)
`,
  label: "测试 - 功能验证",
  cleanup: "keep"
});
```

---

## State.yaml 字段说明

### 核心字段

| 字段 | 说明 | 读写角色 |
|------|------|----------|
| `current_phase` | 当前阶段 | 所有角色 |
| `requirements` | 需求池 | 架构师写，研发/测试读 |
| `architecture` | 架构设计 | 架构师写，研发/测试读 |
| `development` | 开发任务 | 研发写，架构师/测试读 |
| `testing` | 测试任务 | 测试写，架构师/研发读 |
| `review` | 审查记录 | 架构师写，研发读 |
| `blockers` | 阻塞问题 | 所有角色可写 |

### 状态值约定

```yaml
# 需求状态
status: pending | approved | rejected

# 架构状态
status: not_started | in_progress | reviewed | approved

# 开发状态
status: pending | in_progress | completed | blocked

# 测试状态
status: pending | in_progress | passed | failed

# 审查状态
status: pending | approved | changes_requested
```

---

## 协作模式

### 顺序模式（推荐新手）

```
架构师 → 研发 → 测试 → 架构师 → Done
```

每个阶段完成后才启动下一个 agent。

### 并行模式（进阶）

```
架构师 → 研发模块 A ─┬─→ 测试模块 A
                   ├─→ 研发模块 B ──→ 测试模块 B
                   └─→ 研发模块 C ──→ 测试模块 C
```

多个模块并行开发和测试。

---

## 最佳实践

1. **每次只修改一个阶段** - 避免并发冲突
2. **更新后记录时间戳** - 便于追踪变更历史
3. **阻塞问题及时记录** - 写入 `blockers` 数组
4. **代码审查必须通过** - `review.status = approved` 才能交付
5. **保留所有 agent 会话** - `cleanup: "keep"` 便于追溯

---

## 目录结构

```
dev-framework/
├── README.md              # 本文档
├── state.yaml             # 状态模板
├── templates/             # 任务模板
│   ├── architect.yaml
│   ├── developer.yaml
│   └── tester.yaml
├── scripts/               # 辅助脚本
│   └── validate-state.sh
├── examples/              # 示例项目
│   └── todo-app/
│       └── state.yaml
└── projects/              # 实际项目 (gitignore)
    └── .gitkeep
```

---

## 扩展

### 添加新角色

1. 在 `state.yaml` 添加对应字段
2. 创建角色任务模板
3. 更新阶段流转逻辑

### 集成 CI/CD

```yaml
# 在 testing 阶段后添加 ci 阶段
ci:
  status: not_started
  pipeline:
    - lint
    - build
    - deploy
```
