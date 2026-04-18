import request from './request'

export const deviceApi = {
  getDevices() {
    return request.get('/devices')
  },
  
  getDevice(id) {
    return request.get(`/devices/${id}`)
  },
  
  addDevice(data) {
    return request.post('/devices', data)
  },
  
  updateDevice(id, data) {
    return request.put(`/devices/${id}`, data)
  },
  
  deleteDevice(id) {
    return request.delete(`/devices/${id}`)
  },
  
  controlDevice(id, command, param = null) {
    return request.post(`/devices/${id}/control`, null, {
      params: { command, param }
    })
  },
  
  getOnlineDevices() {
    return request.get('/devices/online')
  },
  
  getDeviceStatistics() {
    return request.get('/devices/statistics')
  },
  
  getDevicesByType(type) {
    return request.get(`/devices/type/${type}`)
  }
}