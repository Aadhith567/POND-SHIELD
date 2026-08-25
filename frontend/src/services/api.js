/**
 * Centralized API client.
 * All network access to the POND-SHIELD backend goes through here so
 * pages/components never call fetch() directly. Swapping to a different
 * backend URL, adding auth headers, or moving to real hardware endpoints
 * only requires editing this file.
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('ps_token');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.error || detail;
    } catch {
      /* non-JSON error body, keep statusText */
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return null;
  return res.json();
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const api = {
  // -- auth --
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  demoLogin: () => request('/auth/demo-login', { method: 'POST' }),

  // -- ponds --
  getPonds: () => request('/ponds'),
  getPond: (pondId) => request(`/ponds/${pondId}`),
  createPond: (data) => request('/ponds', { method: 'POST', body: JSON.stringify(data) }),
  updatePond: (pondId, data) => request(`/ponds/${pondId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePond: (pondId) => request(`/ponds/${pondId}`, { method: 'DELETE' }),
  getPondSensors: (pondId) => request(`/ponds/${pondId}/sensors`),
  getPondHealth: (pondId) => request(`/ponds/${pondId}/health`),

  // -- alerts --
  getAlerts: (params = {}) => request(`/alerts?${new URLSearchParams(params)}`),
  updateAlert: (id, data) => request(`/alerts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // -- incidents --
  getIncidents: (params = {}) => request(`/incidents?${new URLSearchParams(params)}`),
  getIncident: (id) => request(`/incidents/${id}`),
  updateIncident: (id, data) => request(`/incidents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // -- actions --
  getActions: (incidentId) => request(`/actions${incidentId ? `?incidentId=${incidentId}` : ''}`),
  createAction: (data) => request('/actions', { method: 'POST', body: JSON.stringify(data) }),

  // -- camera --
  getCameraDetections: (pondId) => request(`/camera/detections${pondId ? `?pondId=${pondId}` : ''}`),

  // -- evidence --
  getEvidence: (pondId) => request(`/evidence${pondId ? `?pondId=${pondId}` : ''}`),
  captureEvidence: (data) => request('/evidence', { method: 'POST', body: JSON.stringify(data) }),

  // -- demo mode --
  startDemo: () => request('/demo/start', { method: 'POST' }),
  stopDemo: () => request('/demo/stop', { method: 'POST' }),
  getDemoStatus: () => request('/demo/status'),

  // -- reports --
  getReport: (params = {}) => request(`/reports?${new URLSearchParams(params)}`),

  // -- future hardware (exposed for reference / manual testing from Settings page) --
  postSensorData: (data) => request('/iot/sensor-data', { method: 'POST', body: JSON.stringify(data) }),
  postDetection: (data) => request('/ai/detection', { method: 'POST', body: JSON.stringify(data) }),

  healthCheck: () => request('/health-check'),
};
