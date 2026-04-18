import request from './request'

export const sensorApi = {
  getLatestData() {
    return request.get('/sensor/latest')
  },
  
  getDeviceData(deviceId, hours = 24) {
    return request.get(`/sensor/device/${deviceId}`, {
      params: { hours }
    })
  },
  
  getSensorData(sensorType, hours = 24) {
    return request.get(`/sensor/type/${sensorType}`, {
      params: { hours }
    })
  },
  
  getLatestBySensorType(sensorType) {
    return request.get(`/sensor/type/${sensorType}/latest`)
  },
  
  getSensorStatistics(hours = 24) {
    return request.get('/sensor/statistics', {
      params: { hours }
    })
  },
  
  uploadSensorData(data) {
    return request.post('/sensor/data', data)
  }
}