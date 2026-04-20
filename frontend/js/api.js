// js/api.js — API utilities and shared functions
// ============================================================

const BASE_URL = 'http://localhost:5000';

// ── Auth Helpers ─────────────────────────────────────────────
const Auth = {
  getToken() { return localStorage.getItem('cc_token'); },
  getUser()  {
    try { return JSON.parse(localStorage.getItem('cc_user')); }
    catch { return null; }
  },
  isLoggedIn() { return !!this.getToken(); },
  isSuperAdmin() { return this.getUser()?.role === 'superadmin'; },
  isClubAdmin()  { return this.getUser()?.role === 'clubadmin'; },
  save(token, user) {
    localStorage.setItem('cc_token', token);
    localStorage.setItem('cc_user', JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('cc_token');
    localStorage.removeItem('cc_user');
  },
};

// ── HTTP Helpers ─────────────────────────────────────────────
async function apiGet(path) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, { headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPost(path, body) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPostForm(path, formData) {
  const token = Auth.getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPutForm(path, formData) {
  const token = Auth.getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, {
    method: 'PUT',
    headers,
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPut(path, body) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiDelete(path) {
  const token = Auth.getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, { method: 'DELETE', headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── Image URL helper ─────────────────────────────────────────
function imgUrl(filename) {
  if (!filename) return null;
  return `${BASE_URL}/uploads/${filename}`;
}

// ── Toast notifications ──────────────────────────────────────
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : '✗'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3500);
}

// ── Date formatting ──────────────────────────────────────────
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Truncate text ────────────────────────────────────────────
function truncate(str, n) {
  return str && str.length > n ? str.slice(0, n - 1) + '…' : str;
}

// ── Category badge color ─────────────────────────────────────
function categoryBadge(cat) {
  const labels = { academic:'Academic', sports:'Sports', cultural:'Cultural', general:'General', exam:'Exam', holiday:'Holiday' };
  return `<span class="badge badge-${cat}">${labels[cat] || cat}</span>`;
}

// ── Build club logo html ─────────────────────────────────────
function clubLogoHtml(club, size = 80) {
  if (club?.logo) {
    return `<img src="${imgUrl(club.logo)}" alt="${club.name}" class="club-logo" style="width:${size}px;height:${size}px;">`;
  }
  return `<div class="club-logo-placeholder" style="width:${size}px;height:${size}px;font-size:${Math.round(size/2.5)}px">${(club?.name || '?')[0]}</div>`;
}

// ── Nav active link ──────────────────────────────────────────
function setActiveNav() {
  const path = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href')?.split('/').pop();
    if (href === path) a.classList.add('active');
  });
}

// ── Mobile nav toggle ────────────────────────────────────────
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
}

// ── Render nav user info ─────────────────────────────────────
function renderNavAuth() {
  const navRight = document.getElementById('nav-right');
  if (!navRight) return;

  if (Auth.isLoggedIn()) {
    const user = Auth.getUser();
    navRight.innerHTML = `
      <div class="nav-user-info">
        <div class="nav-avatar">${user.name?.[0]?.toUpperCase() || 'U'}</div>
        <span class="nav-user-name">${user.name}</span>
        <a href="dashboard.html" class="btn btn-sm btn-outline">Dashboard</a>
        <button class="btn-logout" onclick="logout()">Logout</button>
      </div>
    `;
  } else {
    navRight.innerHTML = `<a href="login.html" class="btn btn-primary btn-sm">Admin Login</a>`;
  }
}

function logout() {
  Auth.clear();
  showToast('Logged out successfully');
  setTimeout(() => { window.location.href = 'index.html'; }, 500);
}

// ── Confirm dialog ──────────────────────────────────────────
function confirmAction(message) {
  return window.confirm(message);
}

// Init on every page
document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  setActiveNav();
  initMobileNav();
});
