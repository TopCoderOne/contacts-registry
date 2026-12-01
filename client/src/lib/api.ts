import type { Contact, ContactInput } from '../types';

const request = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const r = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new Error(body.message ?? 'Не удалось выполнить запрос');
  }

  if (r.status === 204) {
    return undefined as T;
  }

  return r.json();
};

export const api = {
  list: (q: string, sort: string, direction: 'asc' | 'desc') =>
    request<Contact[]>(
      `/api/contacts?q=${encodeURIComponent(q)}&sort=${sort}&direction=${direction}`
    ),

  get: (id: string) => request<Contact>(`/api/contacts/${id}`),

  create: (data: ContactInput) =>
    request<Contact>('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: ContactInput) =>
    request<Contact>(`/api/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  remove: (id: string) =>
    request<void>(`/api/contacts/${id}`, {
      method: 'DELETE',
    }),
};
