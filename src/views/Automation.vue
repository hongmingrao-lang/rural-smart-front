<!-- eslint-disable vue/multi-word-component-names -->
<!-- src/views/Automation.vue -->
<template>
  <div class="automation-page">
    <h2>自动化规则</h2>
    
    <!-- 头部操作栏 -->
    <div class="header-bar">
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加规则
      </el-button>
      <el-button @click="refreshRules">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>
    
    <!-- 规则统计 -->
    <div class="stats-grid">
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6" v-for="stat in ruleStats" :key="stat.name">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 自动化规则列表 -->
    <el-card class="rules-card" shadow="hover">
      <el-table
        :data="automationRules"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="name" label="规则名称" width="200" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="conditionType" label="条件类型" width="120">
          <template #default="scope">
            <el-tag size="small">
              {{ getConditionTypeName(scope.row.conditionType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="actionType" label="动作类型" width="120">
          <template #default="scope">
            <el-tag :type="getActionTypeTagType(scope.row.actionType)" size="small">
              {{ getActionTypeName(scope.row.actionType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="triggerCount" label="触发次数" width="100" />
        <el-table-column prop="lastTriggered" label="最后触发" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.lastTriggered) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.enabled"
              @change="toggleRuleStatus(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="editRule(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="deleteRule(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="rule-form"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入规则名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="规则描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入规则描述"
            maxlength="500"
            show-word-limit
            :rows="3"
          />
        </el-form-item>
        
        <!-- 条件配置 -->
        <el-form-item label="条件类型" prop="conditionType">
          <el-select
            v-model="form.conditionType"
            placeholder="请选择条件类型"
            style="width: 100%"
            @change="handleConditionTypeChange"
          >
            <el-option label="传感器数值" value="sensor" />
            <el-option label="时间范围" value="time" />
            <el-option label="组合条件" value="combination" />
          </el-select>
        </el-form-item>
        
        <el-form-item
          v-if="form.conditionType === 'sensor'"
          label="传感器条件"
          prop="sensorCondition"
        >
          <div class="condition-editor">
            <el-row :gutter="10" class="condition-row">
              <el-col :span="8">
                <el-select
                  v-model="form.sensorCondition.sensorType"
                  placeholder="传感器类型"
                  style="width: 100%"
                >
                  <el-option label="温度" value="temperature" />
                  <el-option label="湿度" value="humidity" />
                  <el-option label="土壤湿度" value="soil_moisture" />
                </el-select>
              </el-col>
              <el-col :span="8">
                <el-select
                  v-model="form.sensorCondition.operator"
                  placeholder="比较符"
                  style="width: 100%"
                >
                  <el-option label="大于" value="gt" />
                  <el-option label="大于等于" value="gte" />
                  <el-option label="小于" value="lt" />
                  <el-option label="小于等于" value="lte" />
                  <el-option label="等于" value="eq" />
                </el-select>
              </el-col>
              <el-col :span="8">
                <el-input-number
                  v-model="form.sensorCondition.threshold"
                  :min="0"
                  :max="100"
                  :step="0.1"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-col>
            </el-row>
            <div class="condition-preview">
              条件预览: 当{{ getSensorTypeName(form.sensorCondition.sensorType) }}
              {{ getOperatorName(form.sensorCondition.operator) }}
              {{ form.sensorCondition.threshold }}{{ getSensorUnit(form.sensorCondition.sensorType) }}
            </div>
          </div>
        </el-form-item>
        
        <!-- 动作配置 -->
        <el-form-item label="动作类型" prop="actionType">
          <el-select
            v-model="form.actionType"
            placeholder="请选择动作类型"
            style="width: 100%"
            @change="handleActionTypeChange"
          >
            <el-option label="设备控制" value="device_control" />
            <el-option label="灌溉控制" value="irrigation" />
            <el-option label="发送通知" value="notification" />
          </el-select>
        </el-form-item>
        
        <el-form-item
          v-if="form.actionType === 'device_control'"
          label="设备控制"
          prop="deviceControl"
        >
          <div class="action-editor">
            <el-row :gutter="10" class="action-row">
              <el-col :span="12">
                <el-select
                  v-model="form.deviceControl.deviceId"
                  placeholder="选择设备"
                  style="width: 100%"
                >
                  <el-option
                    v-for="device in controlDevices"
                    :key="device.id"
                    :label="device.name"
                    :value="device.id"
                  />
                </el-select>
              </el-col>
              <el-col :span="12">
                <el-select
                  v-model="form.deviceControl.command"
                  placeholder="控制指令"
                  style="width: 100%"
                >
                  <el-option label="打开" value="on" />
                  <el-option label="关闭" value="off" />
                </el-select>
              </el-col>
            </el-row>
          </div>
        </el-form-item>
        
        <el-form-item label="启用规则" prop="enabled">
          <el-switch
            v-model="form.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { automationApi, deviceApi } from '@/api'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)
const automationRules = ref([])
const controlDevices = ref([])

// 表单数据
const form = ref({
  id: null,
  name: '',
  description: '',
  conditionType: 'sensor',
  sensorCondition: {
    sensorType: 'temperature',
    operator: 'gt',
    threshold: 28
  },
  actionType: 'device_control',
  deviceControl: {
    deviceId: null,
    command: 'on'
  },
  enabled: true
})

// 验证规则
const rules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  conditionType: [
    { required: true, message: '请选择条件类型', trigger: 'change' }
  ],
  actionType: [
    { required: true, message: '请选择动作类型', trigger: 'change' }
  ]
}

// 计算属性
const dialogTitle = computed(() => {
  return form.value.id ? '编辑规则' : '添加规则'
})

const ruleStats = computed(() => {
  const total = automationRules.value.length
  const enabled = automationRules.value.filter(r => r.enabled).length
  const triggered = automationRules.value.filter(r => r.triggerCount > 0).length
  
  return [
    { label: '规则总数', value: total },
    { label: '启用规则', value: enabled },
    { label: '触发规则', value: triggered },
    { label: '今日触发', value: 3 } // 模拟数据
  ]
})

// 方法
const loadAutomationRules = async () => {
  loading.value = true
  try {
    const res = await automationApi.getRules()
    if (res.data) {
      automationRules.value = res.data
    }
  } catch (error) {
    console.error('加载自动化规则失败:', error)
    // 使用模拟数据
    automationRules.value = [
      {
        id: 1,
        name: '高温自动开空调',
        description: '当温度超过28度时自动打开空调',
        conditionType: 'sensor',
        actionType: 'device_control',
        triggerCount: 3,
        lastTriggered: '2026-01-15T10:30:00',
        enabled: true
      },
      {
        id: 2,
        name: '土壤干燥自动灌溉',
        description: '当土壤湿度低于30%时自动灌溉10分钟',
        conditionType: 'sensor',
        actionType: 'irrigation',
        triggerCount: 5,
        lastTriggered: '2026-01-15T09:15:00',
        enabled: true
      },
      {
        id: 3,
        name: '夜间自动关闭空调',
        description: '晚上10点到早上6点自动关闭空调',
        conditionType: 'time',
        actionType: 'device_control',
        triggerCount: 12,
        lastTriggered: '2026-01-15T22:00:00',
        enabled: false
      }
    ]
  } finally {
    loading.value = false
  }
}

const loadControlDevices = async () => {
  try {
    const res = await deviceApi.getDevicesByType('actuator')
    if (res.data) {
      controlDevices.value = res.data
    }
  } catch (error) {
    console.error('加载控制设备失败:', error)
    // 使用模拟数据
    controlDevices.value = [
      { id: 4, name: '智能空调' },
      { id: 5, name: '灌溉水泵' },
      { id: 6, name: '智能灯光' }
    ]
  }
}

const refreshRules = () => {
  loadAutomationRules()
}

const showAddDialog = () => {
  resetForm()
  dialogVisible.value = true
}

const editRule = (rule) => {
  resetForm()
  // 这里简化处理，实际应该解析conditionConfig和actionConfig
  Object.assign(form.value, {
    id: rule.id,
    name: rule.name,
    description: rule.description,
    conditionType: rule.conditionType,
    actionType: rule.actionType,
    enabled: rule.enabled
  })
  dialogVisible.value = true
}

const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    description: '',
    conditionType: 'sensor',
    sensorCondition: {
      sensorType: 'temperature',
      operator: 'gt',
      threshold: 28
    },
    actionType: 'device_control',
    deviceControl: {
      deviceId: null,
      command: 'on'
    },
    enabled: true
  }
}

const handleConditionTypeChange = (type) => {
  // 根据条件类型初始化配置
  console.log('条件类型变更:', type)
}

const handleActionTypeChange = (type) => {
  // 根据动作类型初始化配置
  console.log('动作类型变更:', type)
}

const getConditionTypeName = (type) => {
  const typeMap = {
    'sensor': '传感器',
    'time': '时间',
    'combination': '组合'
  }
  return typeMap[type] || type
}

const getActionTypeName = (type) => {
  const typeMap = {
    'device_control': '设备控制',
    'irrigation': '灌溉',
    'notification': '通知'
  }
  return typeMap[type] || type
}

const getActionTypeTagType = (type) => {
  switch (type) {
    case 'device_control': return 'primary'
    case 'irrigation': return 'success'
    case 'notification': return 'warning'
    default: return 'info'
  }
}

const getSensorTypeName = (type) => {
  const typeMap = {
    'temperature': '温度',
    'humidity': '湿度',
    'soil_moisture': '土壤湿度'
  }
  return typeMap[type] || type
}

const getOperatorName = (operator) => {
  const operatorMap = {
    'gt': '大于',
    'gte': '大于等于',
    'lt': '小于',
    'lte': '小于等于',
    'eq': '等于'
  }
  return operatorMap[operator] || operator
}

const getSensorUnit = (type) => {
  const unitMap = {
    'temperature': '°C',
    'humidity': '%',
    'soil_moisture': '%'
  }
  return unitMap[type] || ''
}

const formatTime = (time) => {
  if (!time) return '从未触发'
  return new Date(time).toLocaleString('zh-CN')
}

const toggleRuleStatus = async (rule) => {
  try {
    // 模拟API调用
    console.log('切换规则状态:', rule.id, rule.enabled)
    ElMessage.success(`规则已${rule.enabled ? '启用' : '禁用'}`)
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    // 如果失败，恢复原始状态
    rule.enabled = !rule.enabled
    ElMessage.error('操作失败')
  }
}

const deleteRule = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除此规则吗？', '提示', {
      type: 'warning'
    })
    
    // 模拟删除
    automationRules.value = automationRules.value.filter(rule => rule.id !== id)
    ElMessage.success('规则已删除')
    
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const submitForm = async () => {
  const formRef = ElForm
  if (!formRef) return
  
  await formRef.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      // 构建条件配置
      let conditionConfig = {}
      if (form.value.conditionType === 'sensor') {
        conditionConfig = {
          type: 'sensor_value',
          sensorType: form.value.sensorCondition.sensorType,
          operator: form.value.sensorCondition.operator,
          threshold: form.value.sensorCondition.threshold
        }
      }
      
      // 构建动作配置
      let actionConfig = {}
      if (form.value.actionType === 'device_control') {
        actionConfig = {
          type: 'device_control',
          deviceId: form.value.deviceControl.deviceId,
          command: form.value.deviceControl.command
        }
      }
      
      const ruleData = {
        name: form.value.name,
        description: form.value.description,
        conditionType: form.value.conditionType,
        conditionConfig: JSON.stringify(conditionConfig),
        actionType: form.value.actionType,
        actionConfig: JSON.stringify(actionConfig),
        enabled: form.value.enabled
      }
      
      if (form.value.id) {
        // 更新规则
        await automationApi.updateRule(form.value.id, ruleData)
        ElMessage.success('规则更新成功')
      } else {
        // 添加规则
        await automationApi.createRule(ruleData)
        ElMessage.success('规则添加成功')
      }
      
      dialogVisible.value = false
      loadAutomationRules()
      
    } catch (error) {
      console.error('保存规则失败:', error)
      // 模拟保存成功
      if (!form.value.id) {
        form.value.id = automationRules.value.length + 1
        automationRules.value.push({
          ...form.value,
          triggerCount: 0,
          lastTriggered: null
        })
        ElMessage.success('规则添加成功（模拟）')
      } else {
        const index = automationRules.value.findIndex(r => r.id === form.value.id)
        if (index !== -1) {
          automationRules.value[index] = { ...form.value }
          ElMessage.success('规则更新成功（模拟）')
        }
      }
      dialogVisible.value = false
    } finally {
      submitting.value = false
    }
  })
}

onMounted(() => {
  loadAutomationRules()
  loadControlDevices()
})
</script>

<style scoped>
.automation-page {
  padding: 20px;
}

.header-bar {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-bottom: 20px;
}

.stats-grid {
  margin-bottom: 30px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  text-align: center;
  padding: 20px 0;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.rules-card {
  margin-top: 20px;
}

.rule-form {
  padding: 0 20px;
}

.condition-editor,
.action-editor {
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.condition-row,
.action-row {
  margin-bottom: 10px;
}

.condition-preview {
  margin-top: 10px;
  padding: 10px;
  background-color: #fff;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
}
</style>