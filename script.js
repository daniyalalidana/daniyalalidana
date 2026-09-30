/**
 * Portfolio script
 * Theme toggle, mobile navigation, active section tracking, contact form.
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initActiveSection();
    initContactForm();
    initReveal();

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});

// ===== THEME =====
function initTheme() {
    const html = document.documentElement;
    const toggle = document.getElementById('themeToggle');

    const apply = (theme) => {
        html.setAttribute('data-theme', theme);
        const icon = toggle && toggle.querySelector('i');
        if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        if (toggle) toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    };

    // The inline script in <head> already picked the initial theme
    apply(html.getAttribute('data-theme') || 'light');

    if (!toggle) return;
    toggle.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });
}

// ===== NAVIGATION =====
function initNavigation() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
        menu.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        toggle.querySelector('i').className = open ? 'fas fa-xmark' : 'fas fa-bars';
    };

    toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
    });
}

function initActiveSection() {
    const links = document.querySelectorAll('.nav-link');
    const sections = [...links]
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    if (!('IntersectionObserver' in window) || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => observer.observe(section));
}

// ===== CONTACT FORM =====
function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (!form) return;

    const setStatus = (type, message) => {
        status.textContent = message;
        status.className = `form-status ${type}`;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        const label = button.textContent;
        button.disabled = true;
        button.textContent = 'Sending…';
        setStatus('', '');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            form.reset();
            setStatus('success', "Thanks! Your message is on its way. I'll reply within a few hours.");
        } catch (err) {
            setStatus('error', 'Something went wrong. Please email me directly at daniyalalidana193@gmail.com.');
        } finally {
            button.disabled = false;
            button.textContent = label;
        }
    });
}

// ===== SCROLL REVEAL & STAT COUNT-UP =====
const REVEAL_GROUPS = [
    '.section-head',
    '.section-desc',
    '.about-text',
    '.focus-list li',
    '.work-item',
    '.stack-row',
    '.timeline-item',
    '.service-card',
    '.testimonial',
    '.contact-intro > p',
    '.contact-links li',
    '.contact-form'
];

function initReveal() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const strip = document.querySelector('.stat-strip');
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            if (entry.target === strip) {
                countUpStats(strip);
                return;
            }
            entry.target.classList.add('in');
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    REVEAL_GROUPS.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => {
            // Stagger siblings that share a parent, capped so long lists don't lag
            const index = [...el.parentElement.children].indexOf(el);
            el.style.setProperty('--delay', `${Math.min(index, 4) * 70}ms`);
            el.classList.add('reveal');
            // Drop the reveal styles once done so hover transitions work normally
            el.addEventListener('transitionend', function done(e) {
                if (e.target !== el || e.propertyName !== 'opacity' || !el.classList.contains('in')) return;
                el.classList.remove('reveal', 'in');
                el.style.removeProperty('--delay');
                el.removeEventListener('transitionend', done);
            });
            observer.observe(el);
        });
    });

    if (strip) observer.observe(strip);
}

function countUpStats(strip) {
    const duration = 1100;
    strip.querySelectorAll('dd').forEach((dd) => {
        const node = dd.firstChild;
        if (!node || node.nodeType !== Node.TEXT_NODE) return;
        const match = node.textContent.match(/^([\d.]+)(.*)$/);
        if (!match) return;

        const target = parseFloat(match[1]);
        const decimals = (match[1].split('.')[1] || '').length;
        const suffix = match[2];
        const start = performance.now();

        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            node.textContent = (target * eased).toFixed(decimals) + suffix;
            if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}

// ===== SERVICE WORKER =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}
