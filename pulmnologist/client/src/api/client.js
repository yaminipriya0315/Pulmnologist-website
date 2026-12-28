const API_BASE = '/api';
const TOKEN_KEY = 'respirocare_admin_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Public endpoints
export const api = {
  getSiteData: () => request('/public/site-data'),
  recordVisit: () => request('/public/analytics/visit', { method: 'POST' }),
  submitAppointment: (payload) =>
    request('/public/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  checkAppointmentStatus: (ref) =>
    request(`/public/appointments/status?ref=${encodeURIComponent(ref)}`),
  submitEnquiry: (payload) =>
    request('/public/enquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin auth
  getAdminMeta: () => request('/admin/auth-meta'),
  adminLogin: async (email, password) => {
    const res = await request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) setStoredToken(res.token);
    return res;
  },
  adminLogout: async () => {
    try {
      await request('/admin/logout', { method: 'POST' });
    } finally {
      setStoredToken('');
    }
  },
  getAdminMe: () => request('/admin/me'),

  // Admin management
  getAdminDashboard: () => request('/admin/dashboard'),
  getAdminProfile: () => request('/admin/profile'),
  updateAdminProfile: (payload) =>
    request('/admin/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  getAdminSpecializations: () => request('/admin/specializations'),
  createSpecialization: (payload) =>
    request('/admin/specializations', { method: 'POST', body: JSON.stringify(payload) }),
  updateSpecialization: (id, payload) =>
    request(`/admin/specializations/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSpecialization: (id) =>
    request(`/admin/specializations/${id}`, { method: 'DELETE' }),

  getAdminAppointments: () => request('/admin/appointments'),
  updateAppointment: (id, payload) =>
    request(`/admin/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getAdminEnquiries: () => request('/admin/enquiries'),
  updateEnquiry: (id, payload) =>
    request(`/admin/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getAdminVideos: () => request('/admin/videos'),
  createVideo: (payload) =>
    request('/admin/videos', { method: 'POST', body: JSON.stringify(payload) }),
  updateVideo: (id, payload) =>
    request(`/admin/videos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVideo: (id) =>
    request(`/admin/videos/${id}`, { method: 'DELETE' }),

  uploadMedia: (filename, dataUrl) =>
    request('/admin/upload', { method: 'POST', body: JSON.stringify({ filename, dataUrl }) }),
};
