/**
 * 开发框架协调器
 * 
 * 用于自动化管理架构师、研发、测试三个 Agent 的协作流程
 */

import { sessions_spawn } from '@openclaw/tools';

const STATE_FILE = '/home/wcg/.openclaw/workspace/dev-framework/projects/{project}/state.yaml';
const TEMPLATES_DIR = '/home/wcg/.openclaw/workspace/dev-framework/templates';

// ==================== 阶段执行器 ====================

/**
 * 阶段 1: 启动架构师进行需求分析
 */
export async function runRequirementsPhase(projectName: string, userRequirements: string) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  
  return await sessions_spawn({
    task: `
# 角色：系统架构师

## 当前阶段：需求分析

状态文件：${stateFile}

用户需求：
${userRequirements}

请完成：
1. 读取并解析状态文件
2. 分析用户需求，拆分为具体需求项
3. 更新 state.yaml 的 requirements 部分
4. 将需求状态设为 approved
5. 将 current_phase 改为 "architecture"
6. 返回需求分析总结
`,
    label: `架构师 - ${projectName} - 需求分析`,
    cleanup: "keep"
  });
}

/**
 * 阶段 2: 启动架构师进行架构设计
 */
export async function runArchitecturePhase(projectName: string) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  
  return await sessions_spawn({
    task: `
# 角色：系统架构师

## 当前阶段：架构设计

状态文件：${stateFile}

请完成：
1. 读取已批准的需求
2. 设计技术架构（前端/后端/数据库）
3. 划分系统模块
4. 记录架构决策 (ADR)
5. 更新 state.yaml 的 architecture 部分
6. 将 architecture.status 设为 approved
7. 将 current_phase 改为 "development"
8. 返回架构设计总结
`,
    label: `架构师 - ${projectName} - 架构设计`,
    cleanup: "keep"
  });
}

/**
 * 阶段 3: 启动研发进行功能实现
 */
export async function runDevelopmentPhase(projectName: string, moduleNames?: string[]) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  
  const moduleFilter = moduleNames 
    ? `优先实现模块：${moduleNames.join(', ')}` 
    : '按架构设计的模块顺序依次实现';

  return await sessions_spawn({
    task: `
# 角色：高级软件工程师

## 当前阶段：功能实现

状态文件：${stateFile}

${moduleFilter}

请完成：
1. 读取架构设计和模块划分
2. 实现分配的功能模块
3. 编写单元测试（覆盖率>80%）
4. 记录实现细节
5. 更新 state.yaml 的 development 部分
6. 将所有任务状态设为 completed
7. 将 development.status 设为 completed
8. 将 current_phase 改为 "testing"
9. 返回实现总结
`,
    label: `研发 - ${projectName} - 功能实现`,
    model: "qwen3.5-plus",
    runTimeoutSeconds: 1800,
    cleanup: "keep"
  });
}

/**
 * 阶段 4: 启动测试进行功能验证
 */
export async function runTestingPhase(projectName: string) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  
  return await sessions_spawn({
    task: `
# 角色：测试工程师

## 当前阶段：功能测试

状态文件：${stateFile}

请完成：
1. 阅读已完成的功能
2. 设计测试用例（正常 + 异常场景）
3. 执行测试并记录结果
4. 报告 Bug（如有）
5. 更新 state.yaml 的 testing 部分
6. 如测试通过：
   - testing.status = "completed"
   - current_phase = "review"
7. 如有 Bug：
   - testing.status = "failed"
   - current_phase = "development"
8. 返回测试报告
`,
    label: `测试 - ${projectName} - 功能验证`,
    model: "qwen3.5-plus",
    runTimeoutSeconds: 1800,
    cleanup: "keep"
  });
}

/**
 * 阶段 5: 启动架构师进行代码审查
 */
export async function runReviewPhase(projectName: string) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  
  return await sessions_spawn({
    task: `
# 角色：系统架构师

## 当前阶段：代码审查

状态文件：${stateFile}

请完成：
1. 阅读已完成的开发任务
2. 审查代码质量、安全性、性能
3. 记录审查意见
4. 更新 state.yaml 的 review 部分
5. 如审查通过：
   - review.status = "approved"
   - current_phase = "done"
   - 完成所有里程碑
6. 如需修改：
   - review.status = "changes_requested"
   - current_phase = "development"
7. 返回审查报告
`,
    label: `架构师 - ${projectName} - 代码审查`,
    cleanup: "keep"
  });
}

// ==================== 完整流程 ====================

/**
 * 执行完整开发流程
 */
export async function runFullPipeline(projectName: string, userRequirements: string) {
  console.log(`🚀 启动项目：${projectName}`);
  
  // 阶段 1: 需求分析
  console.log('📋 阶段 1: 需求分析');
  const reqResult = await runRequirementsPhase(projectName, userRequirements);
  console.log('✓ 需求分析完成', reqResult);
  
  // 阶段 2: 架构设计
  console.log('🏗️  阶段 2: 架构设计');
  const archResult = await runArchitecturePhase(projectName);
  console.log('✓ 架构设计完成', archResult);
  
  // 阶段 3: 功能实现
  console.log('💻 阶段 3: 功能实现');
  const devResult = await runDevelopmentPhase(projectName);
  console.log('✓ 功能实现完成', devResult);
  
  // 阶段 4: 功能测试
  console.log('🧪 阶段 4: 功能测试');
  const testResult = await runTestingPhase(projectName);
  console.log('✓ 功能测试完成', testResult);
  
  // 阶段 5: 代码审查
  console.log('🔍 阶段 5: 代码审查');
  const reviewResult = await runReviewPhase(projectName);
  console.log('✓ 代码审查完成', reviewResult);
  
  console.log(`🎉 项目 ${projectName} 完成！`);
  
  return {
    projectName,
    phases: {
      requirements: reqResult,
      architecture: archResult,
      development: devResult,
      testing: testResult,
      review: reviewResult
    }
  };
}

// ==================== 工具函数 ====================

/**
 * 读取状态文件
 */
export async function readState(projectName: string) {
  const stateFile = STATE_FILE.replace('{project}', projectName);
  // 使用 read 工具读取
  return stateFile;
}

/**
 * 获取当前阶段
 */
export async function getCurrentPhase(projectName: string): Promise<string> {
  const state = await readState(projectName);
  // 解析 current_phase 字段
  return 'requirements'; // 占位实现
}

/**
 * 检查是否可以进入下一阶段
 */
export function canAdvanceToNextPhase(currentPhase: string): boolean {
  const phaseOrder = ['requirements', 'architecture', 'development', 'testing', 'review', 'done'];
  const currentIndex = phaseOrder.indexOf(currentPhase);
  return currentIndex < phaseOrder.length - 1;
}
