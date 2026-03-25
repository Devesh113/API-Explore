/* ============================================================
   script.js — FOAI API Explorer
   Activity 1: Dog, Joke, Random User, JSONPlaceholder
   ============================================================ */

// ─── STATE ──────────────────────────────────────────────────
let currentDogUrl = '';
let postsOffset = 0;
const POSTS_PER_PAGE = 6;
let currentTab = 'posts';

// ─── UTILITY ────────────────────────────────────────────────

function show(id)   { document.getElementById(id)?.classList.remove('hidden'); }
function hide(id)   { document.getElementById(id)?.classList.add('hidden'); }
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

function showToast(msg = '✅ Done!') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2200);
}

function setLoading(section, on) {
  const overlay = document.getElementById(`${section}-loading`);
  if (!overlay) return;
  on ? overlay.classList.remove('hidden') : overlay.classList.add('hidden');
}

function showError(section, msg) {
  const el = document.getElementById(`${section}-error`);
  if (!el) return;
  el.textContent = `⚠️ ${msg}`;
  el.classList.remove('hidden');
}

function clearError(section) {
  const el = document.getElementById(`${section}-error`);
  if (el) el.classList.add('hidden');
}

// ─── CARD 1: DOG FINDER ─────────────────────────────────────

async function getDog() {
  clearError('dog');
  hide('dog-placeholder');
  hide('dog-image');
  hide('dog-breed-tag');
  hide('copy-url-btn');
  setLoading('dog', true);

  const btn = document.getElementById('get-dog-btn');
  btn.disabled = true;

  try {
    const res = await fetch('https://dog.ceo/api/breeds/image/random');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.status !== 'success') throw new Error('Dog API returned an error.');

    currentDogUrl = data.message;

    // Extract breed from URL: /breeds/{breed}/image.jpg
    const parts = currentDogUrl.split('/');
    const breedsIdx = parts.indexOf('breeds');
    let breed = 'Unknown';
    if (breedsIdx !== -1 && parts[breedsIdx + 1]) {
      breed = parts[breedsIdx + 1].replace(/-/g, ' ');
    }

    // Load image
    const img = document.getElementById('dog-image');
    img.onload = () => {
      setLoading('dog', false);
      show('dog-image');
      const tag = document.getElementById('dog-breed-tag');
      tag.textContent = `🐾 ${breed}`;
      show('dog-breed-tag');
      show('copy-url-btn');
      btn.disabled = false;
    };
    img.onerror = () => {
      setLoading('dog', false);
      showError('dog', 'Failed to load image. Try again.');
      show('dog-placeholder');
      btn.disabled = false;
    };
    img.src = currentDogUrl;

  } catch (err) {
    setLoading('dog', false);
    showError('dog', err.message || 'Could not fetch dog. Check your connection.');
    show('dog-placeholder');
    btn.disabled = false;
  }
}

function copyDogUrl() {
  if (!currentDogUrl) return;
  navigator.clipboard.writeText(currentDogUrl)
    .then(() => showToast('📋 Image URL copied!'))
    .catch(() => {
      // Fallback for non-secure contexts
      const ta = document.createElement('textarea');
      ta.value = currentDogUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('📋 Image URL copied!');
    });
}

// ─── CARD 2: JOKE GENERATOR ─────────────────────────────────

async function getJoke() {
  clearError('joke');
  hide('joke-placeholder');
  hide('joke-content');
  setLoading('joke', true);

  try {
    const res = await fetch('https://official-joke-api.appspot.com/random_joke');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    setText('joke-setup', data.setup);
    setText('joke-punchline', data.punchline);

    setLoading('joke', false);
    show('joke-content');

    // Animate punchline reveal
    const pw = document.getElementById('punchline-wrapper');
    pw.style.opacity = '0';
    pw.style.transform = 'translateY(6px)';
    setTimeout(() => {
      pw.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      pw.style.opacity = '1';
      pw.style.transform = 'translateY(0)';
    }, 300);

  } catch (err) {
    setLoading('joke', false);
    showError('joke', err.message || 'Could not fetch joke. Check your connection.');
    show('joke-placeholder');
  }
}

// ─── CARD 3: RANDOM USER PROFILE ────────────────────────────

async function getUser() {
  clearError('user');
  hide('user-placeholder');
  hide('user-content');
  setLoading('user', true);

  try {
    const res = await fetch('https://randomuser.me/api/');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const user = data.results[0];

    const fullName = `${user.name.first} ${user.name.last}`;
    setText('user-name', fullName);
    setText('user-email', user.email);
    setText('user-country', `${user.location.country}`);
    setText('user-age', `${user.dob.age} years old`);
    setText('user-phone', user.phone);

    const avatar = document.getElementById('user-avatar');
    avatar.onload = () => {
      setLoading('user', false);
      show('user-content');
    };
    avatar.onerror = () => {
      setLoading('user', false);
      show('user-content');
    };
    avatar.src = user.picture.large;

  } catch (err) {
    setLoading('user', false);
    showError('user', err.message || 'Could not fetch user. Check your connection.');
    show('user-placeholder');
  }
}

// ─── CARD 4: JSONPLACEHOLDER ────────────────────────────────

const ENDPOINTS = {
  posts:    'https://jsonplaceholder.typicode.com/posts',
  comments: 'https://jsonplaceholder.typicode.com/comments',
  albums:   'https://jsonplaceholder.typicode.com/albums',
};

let allItems = [];

async function loadTab(tab) {
  currentTab = tab;
  postsOffset = 0;
  allItems = [];
  clearError('posts');
  setLoading('posts', true);
  document.getElementById('posts-list').innerHTML = '';
  setText('posts-count', '');

  try {
    const res = await fetch(ENDPOINTS[tab]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allItems = await res.json();

    setLoading('posts', false);
    renderItems();
  } catch (err) {
    setLoading('posts', false);
    showError('posts', err.message || 'Could not load data. Check your connection.');
  }
}

function renderItems() {
  const list = document.getElementById('posts-list');
  const slice = allItems.slice(postsOffset, postsOffset + POSTS_PER_PAGE);

  slice.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'post-item';
    card.style.animationDelay = `${i * 0.05}s`;

    if (currentTab === 'posts') {
      card.innerHTML = `
        <div class="post-num">#${item.id}</div>
        <div class="post-title">${item.title}</div>
        <div class="post-body">${item.body}</div>
      `;
    } else if (currentTab === 'comments') {
      card.innerHTML = `
        <div class="post-num">#${item.id} · Post ${item.postId}</div>
        <div class="post-title">${item.name}</div>
        <div class="post-email">${item.email}</div>
        <div class="post-body" style="margin-top:6px">${item.body}</div>
      `;
    } else if (currentTab === 'albums') {
      card.innerHTML = `
        <div class="post-num">Album #${item.id} · User ${item.userId}</div>
        <div class="post-title">${item.title}</div>
      `;
    }
    list.appendChild(card);
  });

  postsOffset += slice.length;
  const shown = Math.min(postsOffset, allItems.length);
  setText('posts-count', `Showing ${shown} of ${allItems.length}`);
}

function loadMore() {
  if (postsOffset >= allItems.length) {
    showToast('🎉 All items loaded!');
    return;
  }
  renderItems();
}

function switchTab(tab, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  loadTab(tab);
}

// ─── INIT ────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Auto-load JSONPlaceholder posts on page load
  loadTab('posts');
});
