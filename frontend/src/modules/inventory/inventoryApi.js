import api from '../../api/client';

export function getVehicles(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  return api.get('/vehicles?' + params.toString());
}

export const getInventoryStats = () => api.get('/vehicles/stats');
export const addVehicle = (data) => api.post('/vehicles', data);
export const updateVehicle = (id, data) => api.put(`/vehicles/${id}`, data);
export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`);
export const reserveVehicle = (id) => api.patch(`/vehicles/${id}/reserve`);
export const releaseVehicle = (id) => api.patch(`/vehicles/${id}/release`);
