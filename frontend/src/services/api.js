const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const BACKEND_ORIGIN = API_BASE.replace('/api', '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Request failed');
  }
  return response.json();
}

export function withBackendOrigin(url) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${BACKEND_ORIGIN}${url}`;
}

export const api = {
  getCategories: () => request('/categories'),
  createCategory: (name) => request('/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  }),
  renameCategory: (id, name) => request(`/categories/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  getImages: ({ q = '', categoryId = 'all', sort = 'newest' }) => {
    const params = new URLSearchParams({ q, categoryId, sort });
    return request(`/images?${params.toString()}`);
  },
  uploadImages: (formData, onProgress) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/images`);
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || typeof onProgress !== 'function') return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        let message = 'Upload failed';
        try {
          message = JSON.parse(xhr.responseText).message || message;
        } catch {
          // no-op
        }
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading files'));
    xhr.send(formData);
  }),
  deleteImage: (id) => request(`/images/${id}`, { method: 'DELETE' }),
  bulkDeleteImages: (ids) => request('/images/bulk-delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids })
  }),
  getStats: () => request('/stats')
};
