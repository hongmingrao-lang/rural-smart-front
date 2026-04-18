import request from './request'

export const irrigationApi = {
  startIrrigation(data) {
    return request.post('/irrigation/start', data)
  },
  
  stopIrrigation(zoneId) {
    return request.post(`/irrigation/stop/${zoneId}`)
  },
  
  getIrrigationLogs(zoneId = null, mode = null, days = 7) {
    return request.get('/irrigation/logs', {
      params: { zoneId, mode, days }
    })
  },
  
  getIrrigationStatistics(days = 7) {
    return request.get('/irrigation/statistics', {
      params: { days }
    })
  },
  
  checkAndIrrigate() {
    return request.post('/irrigation/check')
  }
}