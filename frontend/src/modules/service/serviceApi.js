import api from '../../api/client';

export const getServiceOrders = (status = '') => api.get('/service-orders?status=' + status);
export const getServiceStats = () => api.get('/service-orders/stats');
export const getMechanics = () => api.get('/service-orders/mechanics');
export const createServiceOrder = (data) => api.post('/service-orders', data);
export const updateServiceOrder = (id, data) => api.put(`/service-orders/${id}`, data);
export const changeServiceStatus = (id, status) => api.patch(`/service-orders/${id}/status`, { status });
