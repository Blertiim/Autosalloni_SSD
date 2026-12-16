import api from '../../api/client';

export const getCustomers = (search = '') => api.get('/customers?search=' + encodeURIComponent(search));
export const getCustomer = (id) => api.get(`/customers/${id}`);
export const addCustomer = (data) => api.post('/customers', data);
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);
export const getInteractions = (id) => api.get(`/customers/${id}/interactions`);
export const addInteraction = (id, data) => api.post(`/customers/${id}/interactions`, data);
