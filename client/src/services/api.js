// services/api.js
// Central place for all API communication.
// Every function here returns the response data directly or throws an error.

const BASE_URL = '/api';

// Read the token from wherever we store it (Zustand persists it to localStorage)
function getToken() {
  try {
    const stored = localStorage.getItem('skillswap-auth');
    if (!stored) return null;
    const { state } = JSON.parse(stored);
    return state?.token || null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

// -------------------------------------------------------------------------
// Auth
// -------------------------------------------------------------------------
export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login:    (body) => request('/auth/login',    { method: 'POST', body }),
  getMe:    ()     => request('/auth/me'),
};

// -------------------------------------------------------------------------
// Skills
// -------------------------------------------------------------------------
export const skillsApi = {
  getOffersNear:  (params) => request(`/skills/offers?${new URLSearchParams(params)}`),
  getRequestsNear:(params) => request(`/skills/requests?${new URLSearchParams(params)}`),
  getOfferById:   (id)     => request(`/skills/offers/${id}`),
  getCategories:  ()       => request('/skills/categories'),
  getOffersByUser:(userId) => request(`/skills/offers/user/${userId}`),

  createOffer:  (body) => request('/skills/offers',   { method: 'POST', body }),
  updateOffer:  (id, body) => request(`/skills/offers/${id}`, { method: 'PATCH', body }),
  deleteOffer:  (id)   => request(`/skills/offers/${id}`, { method: 'DELETE' }),

  createRequest:(body) => request('/skills/requests', { method: 'POST', body }),
  markFulfilled:(id)   => request(`/skills/requests/${id}/fulfilled`, { method: 'PATCH' }),
};

// -------------------------------------------------------------------------
// Users
// -------------------------------------------------------------------------
export const usersApi = {
  getProfile:     (id)   => request(`/users/${id}`),
  updateProfile:  (body) => request('/users/me/profile',  { method: 'PATCH', body }),
  updateLocation: (body) => request('/users/me/location', { method: 'PATCH', body }),
};

// -------------------------------------------------------------------------
// Exchanges
// -------------------------------------------------------------------------
export const exchangesApi = {
  propose:      (body) => request('/exchanges',              { method: 'POST',  body }),
  getMyList:    ()     => request('/exchanges'),
  getById:      (id)   => request(`/exchanges/${id}`),
  updateStatus: (id, status) => request(`/exchanges/${id}/status`, { method: 'PATCH', body: { status } }),
  leaveReview:  (id, body)   => request(`/exchanges/${id}/review`, { method: 'POST', body }),
};

// -------------------------------------------------------------------------
// Chat
// -------------------------------------------------------------------------
export const chatApi = {
  getConversations: ()     => request('/chat/conversations'),
  getMessages:      (id, params) => request(`/chat/conversations/${id}/messages${params ? `?${new URLSearchParams(params)}` : ''}`),
};