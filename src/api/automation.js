import request from './request'

export const automationApi = {
  getRules() {
    return request.get('/automation/rules')
  },
  
  getRule(id) {
    return request.get(`/automation/rules/${id}`)
  },
  
  createRule(data) {
    return request.post('/automation/rules', data)
  },
  
  updateRule(id, data) {
    return request.put(`/automation/rules/${id}`, data)
  },
  
  deleteRule(id) {
    return request.delete(`/automation/rules/${id}`)
  },
  
  getActiveRules() {
    return request.get('/automation/rules/active')
  },
  
  getRuleStatistics() {
    return request.get('/automation/statistics')
  }
}