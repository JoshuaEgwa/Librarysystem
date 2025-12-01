// src/api.js
const API_BASE = 'http://localhost:3002';

export async function fetchBooks(avail) {
  const url = avail === undefined
    ? `${API_BASE}/books`
    : `${API_BASE}/books?avail=${avail}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch books');
  return res.json();
}

export async function fetchBook(id) {
  const res = await fetch(`${API_BASE}/books/${id}`);
  if (!res.ok) throw new Error('Failed to fetch book');
  return res.json();
}

export async function checkoutBook(id, who, due) {
  const res = await fetch(`${API_BASE}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ avail: false, who, due }),
  });
  if (!res.ok) throw new Error('Failed to check out');
  return res.json();
}

export async function checkinBook(id) {
  const res = await fetch(`${API_BASE}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ avail: true, who: null, due: null }),
  });
  if (!res.ok) throw new Error('Failed to check in');
  return res.json();
}
