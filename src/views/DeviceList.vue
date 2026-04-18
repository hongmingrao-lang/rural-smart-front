<template>
  <div class="device-list">
  
    <h2>设备管理</h2>
  
    
    <div class="search-bar">
      <el-input
        v-model="searchText"
        placeholder="搜索设备..."
        clearable
        style="width: 300px"
        @input="handleSearch"
      />
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加设备
      </el-button>
    </div>
    
    <!-- 设备表格 -->
    <el-table :data="filteredDevices" v-loading="loading">
      <el-table-column label="设备名称" width="150">
        <template #default="scope">
          <div class="device-name">
            <el-icon>
              <Cpu />
            </el-icon>
            <span>{{ scope.row.name }}</span>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="deviceType" label="类型" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.deviceType === 'sensor' ? 'primary' : 'success'">
            {{ scope.row.deviceType === 'sensor' ? '传感器' : '执行器' }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column prop="location" label="位置" width="120" />
      
      <el-table-column label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.online ? 'success' : 'danger'">
            {{ scope.row.online ? '在线' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button type="primary" link @click="editDevice(scope.row)">
            编辑
          </el-button>
          <el-button type="danger" link @click="deleteDevice(scope.row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="设备名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="form.deviceType" style="width: 100%">
            <el-option label="传感器" value="sensor" />
            <el-option label="执行器" value="actuator" />
          </el-select>
        </el-form-item>
        <el-form-item label="位置">
          <el-select v-model="form.location" style="width: 100%">
            <el-option label="客厅" value="living_room" />
            <el-option label="卧室" value="bedroom" />
            <el-option label="菜地" value="garden" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDevice">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Cpu } from '@element-plus/icons-vue'
import { deviceApi } from '@/api'

// 响应式数据
const loading = ref(false)
const devices = ref([])
const searchText = ref('')
const dialogVisible = ref(false)
const form = ref({
  id: null,
  name: '',
  deviceType: '',
  location: ''
})

// 计算属性
const filteredDevices = computed(() => {
  if (!searchText.value) return devices.value
  return devices.value.filter(device =>
    device.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
    device.location.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const dialogTitle = computed(() => {
  return form.value.id ? '编辑设备' : '添加设备'
})

// 方法
const loadDevices = async () => {
  loading.value = true
  try {
    const res = await deviceApi.getDevices()
    devices.value = res.data
  } catch (error) {
    console.error('加载设备失败:', error)
    // 使用模拟数据
    devices.value = [
      { id: 1, name: '客厅温度传感器', deviceType: 'sensor', location: 'living_room', online: true },
      { id: 2, name: '客厅湿度传感器', deviceType: 'sensor', location: 'living_room', online: true },
      { id: 3, name: '菜地土壤传感器', deviceType: 'sensor', location: 'garden', online: true },
      { id: 4, name: '智能空调', deviceType: 'actuator', location: 'living_room', online: false },
      { id: 5, name: '灌溉水泵', deviceType: 'actuator', location: 'garden', online: false }
    ]
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  form.value = { id: null, name: '', deviceType: '', location: '' }
  dialogVisible.value = true
}

const editDevice = (device) => {
  form.value = { ...device }
  dialogVisible.value = true
}

const saveDevice = async () => {
  try {
    if (form.value.id) {
      // 更新设备
      await deviceApi.updateDevice(form.value.id, form.value)
      ElMessage.success('设备更新成功')
    } else {
      // 添加设备
      await deviceApi.addDevice(form.value)
      ElMessage.success('设备添加成功')
    }
    
    dialogVisible.value = false
    loadDevices()
  } catch (error) {
    console.error('保存设备失败:', error)
    // 模拟保存成功
    if (!form.value.id) {
      form.value.id = devices.value.length + 1
      devices.value.push({ ...form.value, online: true })
      ElMessage.success('设备添加成功（模拟）')
    } else {
      const index = devices.value.findIndex(d => d.id === form.value.id)
      if (index !== -1) {
        devices.value[index] = { ...form.value, online: devices.value[index].online }
        ElMessage.success('设备更新成功（模拟）')
      }
    }
    dialogVisible.value = false
  }
}

const deleteDevice = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除此设备吗？', '警告', {
      type: 'warning'
    })
    
    await deviceApi.deleteDevice(id)
    ElMessage.success('设备删除成功')
    loadDevices()
  } catch (error) {
    if (error !== 'cancel') {
      // 模拟删除
      devices.value = devices.value.filter(d => d.id !== id)
      ElMessage.success('设备删除成功（模拟）')
    }
  }
}

const handleSearch = () => {
  // 搜索逻辑在filteredDevices中处理
}

onMounted(() => {
  loadDevices()
})
</script>

<style scoped>
.device-list {
  padding: 20px;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
}

.device-name {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>