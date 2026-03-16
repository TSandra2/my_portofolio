// Theme toggle, language toggle, mobile nav, and minor UX niceties
(function () {
  const root = document.documentElement;
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const yearEl = document.getElementById('year');

  // Set current year
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Restore saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
  }

  // Wait for DOM to be ready before setting up language
  document.addEventListener('DOMContentLoaded', function() {
    const langBtn = document.getElementById('lang-toggle');
    const themeBtn = document.getElementById('theme-toggle');

    // Restore saved language
    const savedLang = localStorage.getItem('lang') || 'en';
    setLang(savedLang);
    updateThemeButton(themeBtn);

    // Language toggle
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const currentLang = root.getAttribute('data-lang') || 'en';
        const newLang = currentLang === 'fr' ? 'en' : 'fr';
        setLang(newLang);
      });
    }

    // Theme toggle
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isLight = root.getAttribute('data-theme') === 'light';
        if (isLight) {
          root.removeAttribute('data-theme');
          localStorage.setItem('theme', 'dark');
        } else {
          root.setAttribute('data-theme', 'light');
          localStorage.setItem('theme', 'light');
        }
        updateThemeButton(themeBtn);
      });
    }
  });

  function updateThemeButton(themeBtn) {
    if (!themeBtn) return;

    const isLight = root.getAttribute('data-theme') === 'light';
    themeBtn.textContent = isLight ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
    // Update button text
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = lang.toUpperCase();
    // Update CV link
    const cvLink = document.querySelector('.actions a[href*="sandra_tatah"]');
    if (cvLink) {
      cvLink.href = lang === 'fr' ? 'assets/sandra_tatah_fr.pdf' : 'assets/sandra_tatah_en.pdf';
    }
    // Update all elements with data attributes
    document.querySelectorAll('[data-en], [data-fr]').forEach(el => {
      const text = el.getAttribute(`data-${lang}`);
      if (text) el.textContent = text;
    });
  }

  // Mobile nav toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    navLinks.addEventListener('click', (e) => {
      if (e.target instanceof HTMLElement && e.target.tagName === 'A') {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Smooth scroll for anchor links
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
      const filter = e.target.getAttribute('data-filter');
      filterProjects(filter);
      // Update active button
      document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
      e.target.classList.add('active');
    }
  });

  function filterProjects(filter) {
    const cards = document.querySelectorAll('.project-card');
    const noProjects = document.querySelector('.no-projects');
    let visibleCount = 0;

    cards.forEach(card => {
      const tech = card.getAttribute('data-tech') || '';
      const techArray = tech.split(' ');
      if (filter === 'all' || techArray.includes(filter)) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (visibleCount === 0) {
      noProjects.style.display = 'block';
    } else {
      noProjects.style.display = 'none';
    }
  }

  // Contact form handling with EmailJS
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Validate email format
      const emailInput = this.querySelector('input[name="from_email"]');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value)) {
        const lang = root.getAttribute('data-lang') || 'en';
        const invalidEmailMsg = lang === 'fr' ? 'Veuillez entrer une adresse email valide.' : 'Please enter a valid email address.';
        showNotification(invalidEmailMsg, 'error');
        emailInput.focus();
        return;
      }
      
      const lang = root.getAttribute('data-lang') || 'en';
      const successMessage = lang === 'fr' ? 'Message envoyé' : 'Message sent';
      const errorMessage = lang === 'fr' ? 'Échec de l\'envoi du message. Veuillez réessayer.' : 'Failed to send message. Please try again.';

      emailjs.sendForm('service_a741p5d', 'template_9cta38o', this, '0dBzY4wjfevmRYZyZ')
        .then(() => {
          showNotification(successMessage, 'success');
          this.reset();
        })
        .catch((error) => {
          console.error('Email send failed:', error);
          showNotification(errorMessage, 'error');
        });
    });
  }

  // Notification function
  function showNotification(message, type) {
    const notification = document.getElementById('notification');
    if (notification) {
      notification.textContent = message;
      notification.className = `notification ${type}`;
      notification.style.display = 'block';
      
      setTimeout(() => {
        notification.style.display = 'none';
      }, 5000);
    }
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target instanceof HTMLAnchorElement && target.getAttribute('href')?.startsWith('#')) {
      const id = target.getAttribute('href').slice(1);
      const el = document.getElementById(id) || document.querySelector(`[name="${id}"]`);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
})();
