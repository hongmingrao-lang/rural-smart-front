import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    theme: localStorage.getItem('theme') || 'light',
    sidebarCollapsed: false,
    systemInfo: {
      name: '乡村颐养家居系统',
      version: '1.0.0',
      lastUpdate: null
    },
    realtimeData: {
      temperature: 0,
      humidity: 0,
      soilMoisture: 0
    },
    deviceStatus: {}
  }),
  
  actions: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', this.theme)
      document.documentElement.setAttribute('data-theme', this.theme)
    },
    
    updateRealtimeData(data) {
      this.realtimeData = { ...this.realtimeData, ...data }
    },
    
    updateDeviceStatus(deviceId, status) {
      this.deviceStatus[deviceId] = status
    },
    
    initTheme() {
      if (this.theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark')
      }
    }
  },
  
  getters: {
    formattedRealtimeData: (state) => {
      return {
        temperature: state.realtimeData.temperature.toFixed(1),
        humidity: state.realtimeData.humidity.toFixed(1),
        soilMoisture: state.realtimeData.soilMoisture.toFixed(1)
      }
    },
    
    themeClass: (state) => {
      return state.theme === 'dark' ? 'dark-theme' : 'light-theme'
    }
  }
})