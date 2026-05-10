// ===== STATE =====
let isTeacher = false;
let currentReplyId = null;
const TEACHER_PASSWORD = 'teacher123';

// ===== PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
  loadConfessions();
});

// ===== TEACHER LOGIN =====
function toggleTeacherPanel() {
  const panel = document.getElementById('teacherPanel');
  panel.classList.toggle('active');
  document.getElementById('teacherPassword').value = '';
  document.getElementById('loginMsg').textContent = '';
}

function teacherLogin() {
  const password = document.getElementById('teacherPassword').value;
  if (password === TEACHER_PASSWORD) {
    isTeacher = true;
    toggleTeacherPanel();
    loadConfessions();
    document.querySelector('.teacher-btn').innerHTML = 
      '<i class="fas fa-chalkboard-teacher"></i> Teacher ✅';
    document.querySelector('.teacher-btn').style.background = 'rgba(255,255,255,0.9)';
    document.querySelector('.teacher-btn').style.color = '#667eea';
  } else {
    document.getElementById('loginMsg').textContent = '❌ Wrong password!';
  }
}

// ===== POST CONFESSION =====
async function postConfession() {
  const text = document.getElementById('confessionText').value.trim();
  const postMsg = document.getElementById('postMsg');

  if (!text) {
    postMsg.style.color = '#e74c3c';
    postMsg.textContent = '⚠️ Kuch toh likhein!';
    return;
  }

  try {
    const res = await fetch('/api/confessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });

    if (res.ok) {
      document.getElementById('confessionText').value = '';
      postMsg.style.color = '#27ae60';
      postMsg.textContent = '✅ Post ho gaya! Anonymously!';
      setTimeout(() => postMsg.textContent = '', 3000);
      loadConfessions();
    }
  } catch (err) {
    postMsg.style.color = '#e74c3c';
    postMsg.textContent = '❌ Error! Try again.';
  }
}

// ===== LOAD CONFESSIONS =====
async function loadConfessions() {
  const list = document.getElementById('confessionsList');
  list.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

  try {
    const res = await fetch('/api/confessions');
    const confessions = await res.json();

    document.getElementById('countBadge').textContent = confessions.length;

    if (confessions.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-comment-slash"></i>
          <p>Abhi koi confession nahi — pehle aap karein!</p>
        </div>`;
      return;
    }

    list.innerHTML = confessions.map(c => createConfessionCard(c)).join('');

  } catch (err) {
    list.innerHTML = '<div class="loading">❌ Load nahi hua. Refresh karein.</div>';
  }
}

// ===== CREATE CARD =====
function createConfessionCard(c) {
  const time = new Date(c.createdAt).toLocaleString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const teacherActions = isTeacher ? `
    <button class="reply-btn-teacher" onclick="openReplyModal('${c._id}', \`${c.message.replace(/`/g, "'")}\`)">
      <i class="fas fa-reply"></i> Reply
    </button>
    <button class="delete-btn" onclick="deleteConfession('${c._id}')">
      <i class="fas fa-trash"></i>
    </button>` : '';

  const replyBox = c.teacherReply ? `
    <div class="teacher-reply">
      <div class="teacher-reply-label">
        <i class="fas fa-chalkboard-teacher"></i> Teacher ka jawab:
      </div>
      <div class="teacher-reply-text">${c.teacherReply}</div>
    </div>` : '';

  return `
    <div class="confession-card" id="card-${c._id}">
      <div class="confession-message">${c.message}</div>
      <div class="confession-footer">
        <span class="confession-time"><i class="fas fa-clock"></i> ${time}</span>
        <div class="card-actions">
          <button class="like-btn" onclick="likeConfession('${c._id}', this)">
            ❤️ ${c.likes}
          </button>
          ${teacherActions}
        </div>
      </div>
      ${replyBox}
    </div>`;
}

// ===== LIKE =====
async function likeConfession(id, btn) {
  try {
    const res = await fetch(`/api/confessions/${id}/like`, { method: 'PUT' });
    const updated = await res.json();
    btn.textContent = `❤️ ${updated.likes}`;
  } catch (err) {
    console.log('Like error:', err);
  }
}

// ===== REPLY MODAL =====
function openReplyModal(id, message) {
  currentReplyId = id;
  document.getElementById('modalConfessionText').textContent = message;
  document.getElementById('replyText').value = '';
  document.getElementById('replyModal').classList.add('active');
  document.getElementById('overlay').classList.add('active');
}

function closeModal() {
  document.getElementById('replyModal').classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
  currentReplyId = null;
}

async function submitReply() {
  const reply = document.getElementById('replyText').value.trim();
  if (!reply) return;

  try {
    await fetch(`/api/confessions/${currentReplyId}/reply`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply })
    });
    closeModal();
    loadConfessions();
  } catch (err) {
    console.log('Reply error:', err);
  }
}

// ===== DELETE =====
async function deleteConfession(id) {
  if (!confirm('Yeh confession delete karein?')) return;

  try {
    await fetch(`/api/confessions/${id}`, { method: 'DELETE' });
    loadConfessions();
  } catch (err) {
    console.log('Delete error:', err);
  }
}