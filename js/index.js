const navToggle = document.getElementById('nav-toggle');
const siteNav = document.getElementById('site-nav');
const themeToggle = document.getElementById('theme-toggle');

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute(
    'aria-label',
    `Switch to ${isDark ? 'light' : 'dark'} theme`,
  );
  themeToggle.querySelector('.theme-toggle__icon').textContent = isDark
    ? '☀'
    : '☾';
  themeToggle.querySelector('.theme-toggle__label').textContent = isDark
    ? 'Light'
    : 'Dark';

  const themeColor = document.querySelector('meta[name="theme-color"]');
  themeColor?.setAttribute('content', isDark ? '#151a20' : '#2A6A8F');

  try {
    localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
  } catch {
    // Theme switching still works for this page when storage is unavailable.
  }
}

setTheme(document.documentElement.dataset.theme || 'light');

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  setTheme(isDark ? 'light' : 'dark');
});

function setNavigationState(isOpen) {
  navToggle.setAttribute('aria-expanded', String(isOpen));
  siteNav.setAttribute('data-open', String(isOpen));
}

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  setNavigationState(!isOpen);
});

siteNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    setNavigationState(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    navToggle.getAttribute('aria-expanded') === 'true'
  ) {
    setNavigationState(false);
    navToggle.focus();
  }
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

const observer = new IntersectionObserver(
  (entries) => {
    const activeEntry = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (activeEntry) {
      const id = activeEntry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  },
  {
    rootMargin: '-45% 0px -45% 0px',
    threshold: 0,
  },
);

sections.forEach((section) => observer.observe(section));

const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (contactForm && formStatus) {
  const submitButton = contactForm.querySelector('button[type="submit"]');

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    submitButton.disabled = true;
    formStatus.dataset.state = 'sending';
    formStatus.textContent = 'Sending your message…';

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to send your message.');
      }

      contactForm.reset();
      formStatus.dataset.state = 'success';
      formStatus.textContent = 'Thanks—your message has been sent.';
    } catch (error) {
      formStatus.dataset.state = 'error';
      formStatus.textContent =
        error.message || 'Something went wrong. Please email me directly.';
    } finally {
      submitButton.disabled = false;
    }
  });
}
