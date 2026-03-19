#!/bin/bash
# 验证 state.yaml 文件的完整性和一致性

set -e

STATE_FILE="${1:-state.yaml}"

echo "🔍 验证状态文件：$STATE_FILE"

# 检查文件存在
if [ ! -f "$STATE_FILE" ]; then
    echo "❌ 文件不存在：$STATE_FILE"
    exit 1
fi

# 检查 YAML 语法
if command -v yq &> /dev/null; then
    echo "✓ 检查 YAML 语法..."
    yq eval '.' "$STATE_FILE" > /dev/null 2>&1 || {
        echo "❌ YAML 语法错误"
        exit 1
    }
else
    echo "⚠️  跳过 YAML 语法检查（需要 yq 工具）"
fi

# 检查必需字段
echo "✓ 检查必需字段..."

check_field() {
    local field=$1
    # 移除末尾的冒号用于 grep 匹配
    local field_clean=${field%:}
    if ! grep -q "^${field_clean}:" "$STATE_FILE"; then
        echo "❌ 缺少必需字段：$field"
        exit 1
    fi
}

check_field "project"
check_field "current_phase"
check_field "requirements"
check_field "architecture"
check_field "development"
check_field "testing"
check_field "review"

# 检查阶段值有效性
echo "✓ 检查阶段值..."
CURRENT_PHASE=$(grep "^current_phase:" "$STATE_FILE" | cut -d'"' -f2)
VALID_PHASES=("requirements" "architecture" "development" "testing" "review" "done")

if [[ ! " ${VALID_PHASES[@]} " =~ " ${CURRENT_PHASE} " ]]; then
    echo "❌ 无效的阶段值：$CURRENT_PHASE"
    echo "   有效值：${VALID_PHASES[*]}"
    exit 1
fi

# 检查时间戳格式
echo "✓ 检查时间戳格式..."
if grep -q "created_at:" "$STATE_FILE"; then
    CREATED_AT=$(grep "created_at:" "$STATE_FILE" | head -1 | sed 's/.*: *"\?\([^"]*\)"\?/\1/')
    if [ -n "$CREATED_AT" ] && [ "$CREATED_AT" != "null" ] && [ "$CREATED_AT" != "" ]; then
        if ! [[ "$CREATED_AT" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T ]]; then
            echo "⚠️  时间戳格式可能不正确：$CREATED_AT"
        else
            echo "✓ 时间戳格式正确"
        fi
    fi
fi

# 检查状态一致性
echo "✓ 检查状态一致性..."

# 如阶段是 development，architecture 应该是 approved
if [ "$CURRENT_PHASE" = "development" ]; then
    ARCH_STATUS=$(grep -A5 "^architecture:" "$STATE_FILE" | grep "status:" | head -1 | awk '{print $2}' | tr -d '"')
    if [ "$ARCH_STATUS" != "approved" ]; then
        echo "⚠️  警告：阶段是 development 但 architecture.status 不是 approved"
    fi
fi

# 如阶段是 testing，development 应该是 completed
if [ "$CURRENT_PHASE" = "testing" ]; then
    DEV_STATUS=$(grep -A5 "^development:" "$STATE_FILE" | grep "status:" | head -1 | awk '{print $2}' | tr -d '"')
    if [ "$DEV_STATUS" != "completed" ]; then
        echo "⚠️  警告：阶段是 testing 但 development.status 不是 completed"
    fi
fi

echo ""
echo "✅ 验证通过！"
echo ""
echo "📊 当前状态摘要:"
echo "   阶段：$CURRENT_PHASE"
echo "   文件：$STATE_FILE"
