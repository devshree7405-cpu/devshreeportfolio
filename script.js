// ===== HEADER SHRINK ON SCROLL =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== phone MENU =====
const menuToggle = document.getElementById('menuToggle');
const phoneNav = document.getElementById('phoneNav');
menuToggle.addEventListener('click', () => phoneNav.classList.toggle('open'));
document.querySelectorAll('.phone-nav a').forEach(link => {
  link.addEventListener('click', () => phoneNav.classList.remove('open'));
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  });
});

// ===== ACTIVE NAV HIGHLIGHT =====
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
  navLinks.forEach(l => l.classList.toggle('active-link', l.getAttribute('href') === '#' + current));
});

// ===== SCROLL REVEAL + SKILL BARS =====
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      if (entry.target.classList.contains('skills-grid')) {
        document.querySelectorAll('.skill-fill').forEach((fill, i) => {
          setTimeout(() => fill.classList.add('animated'), i * 150);
        });
      }
    }
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

// ===== FORM ELEMENTS =====
const form = document.getElementById('feedbackForm');
const successBanner = document.getElementById('successBanner');
const feedbackList = document.getElementById('feedbackList');
const feedbackEmpty = document.getElementById('feedbackEmpty');
const clearWrapper = document.getElementById('clearWrapper');
const clearBtn = document.getElementById('clearBtn');

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');
const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const messageError = document.getElementById('messageError');

// ===== CLEAR ERRORS ON INPUT =====
[nameInput, emailInput, messageInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('error');
    document.getElementById(input.id + 'Error').textContent = '';
  });
});

// ===== VALIDATION =====
function validateForm(name, email, message) {
  let valid = true;

  if (!name) {
    nameError.textContent = '⚠ Name cannot be empty.';
    nameInput.classList.add('error');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    emailError.textContent = '⚠ Please enter a valid email address.';
    emailInput.classList.add('error');
    valid = false;
  }

  if (!message) {
    messageError.textContent = '⚠ Message cannot be empty.';
    messageInput.classList.add('error');
    valid = false;
  }

  return valid;
}

// ===== DISPLAY FEEDBACK FROM LOCALSTORAGE =====
// FIX: JS fully controls feedbackEmpty visibility (no more 'reveal' class conflict)
function displayFeedback() {
  const feedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
  feedbackList.innerHTML = '';

  if (feedbacks.length > 0) {
    feedbackEmpty.style.display = 'none';
    clearWrapper.style.display = 'block';

    feedbacks.forEach(fb => {
      const card = document.createElement('div');
      card.className = 'feedback-card';
      const initial = fb.name.charAt(0).toUpperCase();
      card.innerHTML = `
        <div class="fb-avatar">${initial}</div>
        <div class="fb-body">
          <div class="fb-meta">
            <span class="fb-name">${fb.name}</span>
            <span class="fb-email">${fb.email}</span>
            <span class="fb-time">${fb.time || ''}</span>
          </div>
          <p class="fb-message">${fb.message}</p>
        </div>
      `;
      feedbackList.appendChild(card);
    });
  } else {
    feedbackEmpty.style.display = 'flex';
    clearWrapper.style.display = 'none';
  }
}

// ===== FORM SUBMIT =====
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();

  // Clear previous errors
  nameError.textContent = '';
  emailError.textContent = '';
  messageError.textContent = '';
  nameInput.classList.remove('error');
  emailInput.classList.remove('error');
  messageInput.classList.remove('error');
  successBanner.style.display = 'none';

  if (!validateForm(name, email, message)) return;

  // Save to localStorage with timestamp
  const now = new Date();
  const time = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
               + ' · ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const feedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
  feedbacks.push({ name, email, message, time });
  localStorage.setItem('feedbacks', JSON.stringify(feedbacks));

  // Show success banner (DOM Manipulation)
  successBanner.style.display = 'flex';
  successBanner.querySelector('strong').textContent = 'Message sent successfully!';
  successBanner.querySelector('p').textContent = `Thanks ${name}! Scroll to the Feedback section to see your message.`;

  form.reset();
  displayFeedback();

  // Auto-hide banner after 6 seconds
  setTimeout(() => { successBanner.style.display = 'none'; }, 6000);
});

// ===== CLEAR ALL FEEDBACK =====
clearBtn.addEventListener('click', () => {
  if (confirm('Clear all submitted feedback?')) {
    localStorage.removeItem('feedbacks');
    displayFeedback();
  }
});

// ===== INIT — run on page load =====
displayFeedback();