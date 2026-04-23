const API_URL = '/api';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const request = async (endpoint: string, init?: RequestInit) => {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...init,
    headers: {
      ...getAuthHeaders(),
      ...(init?.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const raw = await res.text();
  let json: any = null;
  if (contentType.includes('application/json')) {
    try {
      json = raw ? JSON.parse(raw) : null;
    } catch {
      json = null;
    }
  }
  if (!res.ok) {
    const message =
      (json && typeof json === 'object' && 'message' in json && typeof (json as any).message === 'string'
        ? (json as any).message
        : null) ||
      raw.trim() ||
      `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status, json);
  }

  return json ?? raw;
};

export const api = {
  get: (endpoint: string) => request(endpoint),
  post: (endpoint: string, data: any) =>
    request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  delete: (endpoint: string) =>
    request(endpoint, {
      method: 'DELETE',
    }),
};

export const authService = {
  login: (data: any) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
};

export const qrService = {
  getQRCodes: () => api.get('/qr-codes'),
  getQRCode: (id: string) => api.get(`/qr-codes/${id}`),
  generateQR: (data: any) => api.post('/qr-codes', data),
  deleteQR: (id: string) => api.delete(`/qr-codes/${id}`),
  updateQR: (id: string, data: any) => api.post(`/qr-codes/${id}`, data),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
};
