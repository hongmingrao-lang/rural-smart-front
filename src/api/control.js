import request from './request'

export const controlApi = {
  sendControl(data) {
    return request.post('/control', data)
  },
  
  getControlLogs(deviceId = null, source = null, hours = 24) {
    return request.get('/control/logs', {
      params: { deviceId, source, hours }
    })
  },
  
  getControlStatistics(hours = 24) {
    return request.get('/control/statistics', {
      params: { hours }
    })
  }
}