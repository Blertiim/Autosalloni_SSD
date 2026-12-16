import api from '../../api/client';

export function getSales(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  return api.get('/sales?' + params.toString());
}

export const getSalesStats = () => api.get('/sales/stats');
export const calculateOffer = (data) => api.post('/sales/offer', data);
export const createSale = (data) => api.post('/sales', data);
export const cancelSale = (id, reason) => api.patch(`/sales/${id}/cancel`, { reason });
