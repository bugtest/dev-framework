# 快速开始指南

## 1. 创建新项目

```bash
cd /home/wcg/.openclaw/workspace/dev-framework
mkdir -p projects/my-app
cp examples/todo-app/state.yaml projects/my-app/state.yaml
```

## 2. 启动架构师（需求分析）

```typescript
await sessions_spawn({
  task: `
# 角色：系统架构师

状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-app/state.yaml

用户需求：我想做一个个人博客系统，支持文章发布、分类、评论功能。

请完成：
1. 分析需求并拆分为具体需求项
2. 更新 state.yaml 的 requirements 部分
3. 将 current_phase 改为 "architecture"
`,
  label: "架构师 - 需求分析",
  cleanup: "keep"
});
```

## 3. 启动架构师（架构设计）

```typescript
await sessions_spawn({
  task: `
# 角色：系统架构师

状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-app/state.yaml

请完成：
1. 设计技术架构
2. 划分系统模块
3. 更新 state.yaml 的 architecture 部分
4. 将 current_phase 改为 "development"
`,
  label: "架构师 - 架构设计",
  cleanup: "keep"
});
```

## 4. 启动研发（功能实现）

```typescript
await sessions_spawn({
  task: `
# 角色：高级软件工程师

状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-app/state.yaml

请完成：
1. 根据架构设计实现功能
2. 编写单元测试
3. 更新 state.yaml 的 development 部分
4. 将 current_phase 改为 "testing"
`,
  label: "研发 - 功能实现",
  runTimeoutSeconds: 1800,
  cleanup: "keep"
});
```

## 5. 启动测试（功能验证）

```typescript
await sessions_spawn({
  task: `
# 角色：测试工程师

状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-app/state.yaml

请完成：
1. 设计并执行测试用例
2. 报告 Bug（如有）
3. 更新 state.yaml 的 testing 部分
4. 将 current_phase 改为 "review" (通过) 或 "development" (有 Bug)
`,
  label: "测试 - 功能验证",
  runTimeoutSeconds: 1800,
  cleanup: "keep"
});
```

## 6. 启动架构师（代码审查）

```typescript
await sessions_spawn({
  task: `
# 角色：系统架构师

状态文件：/home/wcg/.openclaw/workspace/dev-framework/projects/my-app/state.yaml

请完成：
1. 审查代码质量
2. 更新 state.yaml 的 review 部分
3. 将 current_phase 改为 "done" (通过) 或 "development" (需修改)
`,
  label: "架构师 - 代码审查",
  cleanup: "keep"
});
```

---

## 验证状态文件

```bash
# 运行验证脚本
bash scripts/validate-state.sh projects/my-app/state.yaml
```

---

## 查看项目状态

```bash
# 查看当前阶段
grep "current_phase" projects/my-app/state.yaml

# 查看需求
yq '.requirements[] | {id, title, status}' projects/my-app/state.yaml

# 查看开发任务
yq '.development.tasks[] | {id, title, status}' projects/my-app/state.yaml

# 查看 Bug
yq '.testing.test_plans[].bugs[]' projects/my-app/state.yaml
```

---

## 常用命令

```bash
# 初始化新项目
mkdir -p projects/<项目名>
cp examples/todo-app/state.yaml projects/<项目名>/state.yaml

# 验证状态
bash scripts/validate-state.sh projects/<项目名>/state.yaml

# 查看阶段流转
grep -E "(current_phase|status:)" projects/<项目名>/state.yaml
```

---

## 提示

1. **每次只运行一个 Agent** - 避免 state.yaml 并发冲突
2. **等待 Agent 完成后再启动下一个** - 确保状态一致性
3. **保留所有会话历史** - `cleanup: "keep"` 便于追溯
4. **定期检查 state.yaml** - 确保状态正确更新
5. **遇到问题记录到 blockers** - 便于后续解决
