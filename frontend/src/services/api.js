/**
 * Divinity Pictures - API Service Layer
 * Interfaces seamlessly with FastAPI backend (http://127.0.0.1:8000).
 * Gracefully falls back to local data if backend is offline or unreachable.
 */

const API_BASE = '/api';
// const API_BASE = 'https://divinitypicturesvfx-1.onrender.com/api';

// Helper to get stored auth token
function getAuthHeader() {
  try {
    const session = localStorage.getItem('divinity_admin_session_v1');
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed?.token) {
        return { Authorization: `Bearer ${parsed.token}` };
      }
    }
  } catch {
    // fallback
  }
  return {};
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const message = errorData.detail || `Request failed with status ${res.status}`;
      return { ok: false, error: message, status: res.status };
    }

    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err.message, networkError: true };
  }
}

export const api = {

  // --- Health Check ---
  health: () => request('/system/health'),

  // --- Auth & OAuth 2.0 ---
  auth: {
    login: (email, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),

    signup: (userData) =>
      request('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),

    oauth2: (provider = 'google', details = {}) =>
      request('/auth/oauth2', {
        method: 'POST',
        body: JSON.stringify({ provider, ...details }),
      }),

    me: () => request('/auth/me'),
    getUsers: () => request('/auth/users'),
  },

  // --- Studio Services CRUD ---
  services: {
    list: () => request('/services'),
    get: (id) => request(`/services/${id}`),
    create: (service) =>
      request('/services', {
        method: 'POST',
        body: JSON.stringify(service),
      }),
    update: (id, service) =>
      request(`/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify(service),
      }),
    delete: (id) =>
      request(`/services/${id}`, {
        method: 'DELETE',
      }),
  },

  // --- Filmography Projects CRUD ---
  projects: {
    list: () => request('/projects'),
    get: (id) => request(`/projects/${id}`),
    create: (project) =>
      request('/projects', {
        method: 'POST',
        body: JSON.stringify(project),
      }),
    update: (id, project) =>
      request(`/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(project),
      }),
    delete: (id) =>
      request(`/projects/${id}`, {
        method: 'DELETE',
      }),
  },

  // --- Recommendations CRUD ---
  recommendations: {
    list: () => request('/recommendations'),
    get: (id) => request(`/recommendations/${id}`),
    create: (rec) =>
      request('/recommendations', {
        method: 'POST',
        body: JSON.stringify(rec),
      }),
    update: (id, rec) =>
      request(`/recommendations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(rec),
      }),
    delete: (id) =>
      request(`/recommendations/${id}`, {
        method: 'DELETE',
      }),
  },

  // --- Showreels CRUD ---
  showreels: {
    list: () => request('/showreels'),
    get: (id) => request(`/showreels/${id}`),
    create: (reel) =>
      request('/showreels', {
        method: 'POST',
        body: JSON.stringify(reel),
      }),
    update: (id, reel) =>
      request(`/showreels/${id}`, {
        method: 'PUT',
        body: JSON.stringify(reel),
      }),
    delete: (id) =>
      request(`/showreels/${id}`, {
        method: 'DELETE',
      }),
  },

  // --- Contact & Project Inquiries ---
  contact: {
    submit: (inquiry) =>
      request('/contact', {
        method: 'POST',
        body: JSON.stringify(inquiry),
      }),
    list: () => request('/contact'),
    updateStatus: (id, newStatus) =>
      request(`/contact/${id}/status?new_status=${encodeURIComponent(newStatus)}`, {
        method: 'PATCH',
      }),
    delete: (id) =>
      request(`/contact/${id}`, {
        method: 'DELETE',
      }),
  },

  // --- File / Poster Upload ---
  upload: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { ok: false, error: err.detail || 'Upload failed' };
      }
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },

  // --- System Reset ---
  system: {
    reset: () =>
      request('/system/reset', {
        method: 'POST',
      }),
  },

  // --- Hero Section Video ---
  heroVideo: {
    list: () => request('/hero-video'),
    create: (video) =>
      request('/hero-video', {
        method: 'POST',
        body: JSON.stringify(video),
      }),
    activate: (id) =>
      request(`/hero-video/${id}/activate`, {
        method: 'PATCH',
      }),
    delete: (id) =>
      request(`/hero-video/${id}`, {
        method: 'DELETE',
      }),
  },
};
