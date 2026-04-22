/* =========================================================
   SMART EXPENSE TRACKER — ANIMATION ENGINE
   Particles, Tilt, Ripple, Scroll Reveals, Page Transitions
   ========================================================= */

(function () {
    'use strict';

    /* ──────────────────────────────────────────────────────
       1. PARTICLE SYSTEM
    ────────────────────────────────────────────────────── */
    function initParticles() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let W = window.innerWidth, H = window.innerHeight;
        canvas.width = W; canvas.height = H;

        window.addEventListener('resize', () => {
            W = window.innerWidth; H = window.innerHeight;
            canvas.width = W; canvas.height = H;
        });

        const PARTICLE_COUNT = Math.min(Math.floor(W * H / 10000), 90);
        const palette = ['#6366f1', '#8b5cf6', '#06b6d4', '#a5b4fc', '#c4b5fd'];
        let mouse = { x: W / 2, y: H / 2 };
        window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.size = Math.random() * 2 + 0.4;
                this.speedX = (Math.random() - 0.5) * 0.55;
                this.speedY = (Math.random() - 0.5) * 0.55;
                this.color = palette[Math.floor(Math.random() * palette.length)];
                this.opacity = Math.random() * 0.6 + 0.1;
                this.life = Math.random() * 200 + 100;
                this.age = 0;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.age++;

                // Mouse repulsion
                const dx = this.x - mouse.x, dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 100) {
                    this.x += (dx / dist) * 1.5;
                    this.y += (dy / dist) * 1.5;
                }

                if (this.x < 0) this.x = W;
                if (this.x > W) this.x = 0;
                if (this.y < 0) this.y = H;
                if (this.y > H) this.y = 0;
                if (this.age > this.life) this.reset();
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.opacity * (1 - this.age / this.life * 0.4);
                ctx.fillStyle = this.color;
                ctx.shadowColor = this.color;
                ctx.shadowBlur = 6;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());

        // Draw connecting lines between close particles
        function drawConnections() {
            const MAX_DIST = 100;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < MAX_DIST) {
                        ctx.save();
                        ctx.globalAlpha = (1 - d / MAX_DIST) * 0.12;
                        ctx.strokeStyle = '#6366f1';
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                        ctx.restore();
                    }
                }
            }
        }

        function loop() {
            ctx.clearRect(0, 0, W, H);
            drawConnections();
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(loop);
        }
        loop();
    }

    /* ──────────────────────────────────────────────────────
       2. SCROLL-TRIGGERED REVEALS
    ────────────────────────────────────────────────────── */
    function initScrollReveals() {
        const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-scale');
        if (!els.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('revealed');
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: 0.12 });

        els.forEach(el => observer.observe(el));
    }

    /* ──────────────────────────────────────────────────────
       3. BUTTON RIPPLE
    ────────────────────────────────────────────────────── */
    function initRipples() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-primary, .btn-submit, .btn-auth, .cdp-action, .nav-link');
            if (!btn) return;
            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'btn-ripple';
            const size = Math.max(rect.width, rect.height);
            ripple.style.cssText = `
                width:${size}px; height:${size}px;
                left:${e.clientX - rect.left - size / 2}px;
                top:${e.clientY - rect.top - size / 2}px;
            `;
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    }

    /* ──────────────────────────────────────────────────────
       4. 3D TILT EFFECT ON CARDS AND BUTTONS (JAW DROPPING)
    ────────────────────────────────────────────────────── */
    function initTilt() {
        // High-tilt for Cards
        const cards = document.querySelectorAll('.kpi-card, .insight-card, .auth-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const dx = (e.clientX - cx) / (rect.width / 2);
                const dy = (e.clientY - cy) / (rect.height / 2);
                const tiltX = dy * -8; // Enhanced 3D
                const tiltY = dx * 8;
                card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px) scale(1.03)`;
                card.style.transition = 'transform 0.08s ease';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
                card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
            });
        });

        // Fast-tilt for Buttons & Inputs
        const buttons = document.querySelectorAll('button, .btn-primary, .btn-submit, .btn-auth, .cdp-action, .setting-pill input, .setting-pill select, .nav-link, .whatif-select, input');
        buttons.forEach(btn => {
            // Store original inline transition to restore later, or safely overwrite
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const dx = (e.clientX - cx) / (rect.width / 2);
                const dy = (e.clientY - cy) / (rect.height / 2);
                
                // Aggressive dynamic tilt
                const tiltX = dy * -18; 
                const tiltY = dx * 18;
                
                btn.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.08)`;
                btn.style.zIndex = "50";
                btn.style.transition = 'transform 0.05s linear, box-shadow 0.05s linear';
                btn.style.boxShadow = `${-dx*12}px ${-dy*12}px 25px rgba(236,72,153,0.4), 0 0 0 1px rgba(255,255,255,0.1)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
                btn.style.zIndex = "1";
                btn.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1), box-shadow 0.5s ease';
                btn.style.boxShadow = '';
            });
        });
    }

    /* ──────────────────────────────────────────────────────
       5. PAGE TRANSITION (cross-page links)
    ────────────────────────────────────────────────────── */
    function initPageTransition() {
        const overlay = document.getElementById('page-transition');
        if (!overlay) return;

        // Slide out on load
        overlay.classList.add('slide-out');
        setTimeout(() => overlay.classList.remove('slide-in', 'slide-out'), 600);

        document.querySelectorAll('a[href$=".html"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (!href || href.startsWith('#') || e.ctrlKey || e.metaKey) return;
                e.preventDefault();
                overlay.classList.add('slide-in');
                setTimeout(() => { window.location.href = href; }, 420);
            });
        });
    }

    /* ──────────────────────────────────────────────────────
       6. ANIMATED COUNTER FOR KPI VALUES
    ────────────────────────────────────────────────────── */
    window.animateCounter = function (el, targetVal) {
        if (!el) return;
        const prev = parseFloat(el.dataset.val || 0);
        el.dataset.val = targetVal;
        el.classList.add('animating');
        setTimeout(() => el.classList.remove('animating'), 450);

        const duration = 800;
        const start = performance.now();
        const diff = targetVal - prev;
        const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
        function step(now) {
            const t = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 4);
            el.textContent = fmt(prev + diff * ease);
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    };

    /* ──────────────────────────────────────────────────────
       7. TYPING EFFECT for Loader / Greeting
    ────────────────────────────────────────────────────── */
    window.typeText = function (el, text, speed = 38) {
        if (!el) return;
        el.textContent = '';
        el.classList.add('typing-cursor');
        let i = 0;
        const interval = setInterval(() => {
            el.textContent += text[i++];
            if (i >= text.length) {
                clearInterval(interval);
                el.classList.remove('typing-cursor');
            }
        }, speed);
    };

    /* ──────────────────────────────────────────────────────
       8. GLOW PULSE on DATA UPDATE
    ────────────────────────────────────────────────────── */
    window.pulseUpdate = function (el) {
        if (!el) return;
        el.classList.add('data-updated');
        setTimeout(() => el.classList.remove('data-updated'), 700);
    };

    /* ──────────────────────────────────────────────────────
       9. SECTION TITLE UNDERLINE ACTIVE
    ────────────────────────────────────────────────────── */
    function initTitleReveal() {
        const titles = document.querySelectorAll('.section-title');
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) e.target.classList.add('active');
                else e.target.classList.remove('active');
            });
        }, { threshold: 0.5 });
        titles.forEach(t => obs.observe(t));
    }

    /* ──────────────────────────────────────────────────────
       10. LOADER BOOT SEQUENCE
    ────────────────────────────────────────────────────── */
    window.runLoaderSequence = function () {
        const bar   = document.getElementById('loader-bar');
        const log   = document.getElementById('boot-logs');
        const stat  = document.getElementById('loader-status');
        const loader = document.getElementById('app-loader');
        if (!loader) return;

        const steps = [
            { pct: 15, msg: '> Authenticating user session...', status: 'AUTH' },
            { pct: 30, msg: '> Loading expense database...', status: 'DB' },
            { pct: 50, msg: '> Booting 3D city engine...', status: 'CITY' },
            { pct: 70, msg: '> Initializing AI analytics...', status: 'AI' },
            { pct: 88, msg: '> Rendering dashboard...', status: 'UI' },
            { pct: 100, msg: '> All systems operational ✓', status: 'READY' },
        ];

        let i = 0;
        function next() {
            if (i >= steps.length) {
                setTimeout(() => {
                    loader.style.opacity = '0';
                    loader.style.transition = 'opacity 0.6s ease';
                    setTimeout(() => { loader.style.display = 'none'; }, 650);
                }, 400);
                return;
            }
            const s = steps[i++];
            if (bar) bar.style.width = s.pct + '%';
            if (stat) stat.textContent = s.status;
            if (log) {
                const line = document.createElement('div');
                line.textContent = s.msg;
                line.style.cssText = 'animation: staggerFadeIn 0.3s ease both; color: #a5b4fc;';
                log.appendChild(line);
                log.scrollTop = log.scrollHeight;
            }
            setTimeout(next, 420);
        }
        next();
    };

    /* ──────────────────────────────────────────────────────
       INIT ALL
    ────────────────────────────────────────────────────── */
    function init() {
        initParticles();
        initScrollReveals();
        initRipples();
        initTilt();
        initPageTransition();
        initTitleReveal();

        // Add reveal classes to existing elements dynamically
        document.querySelectorAll('.kpi-card').forEach((el, i) => {
            el.classList.add('reveal', 'glow-on-hover', 'shimmer-card');
            el.classList.add('reveal-delay-' + Math.min(i + 1, 4));
        });
        document.querySelectorAll('.insight-card').forEach((el, i) => {
            el.classList.add('reveal', 'glow-on-hover');
            el.classList.add('reveal-delay-' + Math.min(i + 1, 4));
        });
        document.querySelectorAll('.panel').forEach(el => {
            el.classList.add('reveal');
        });
        document.querySelectorAll('.time-travel-bar').forEach(el => {
            el.classList.add('reveal');
        });

        // Trigger reveals for visible items
        setTimeout(initScrollReveals, 100);

        // Greet with typing effect
        const greeting = document.getElementById('user-greeting');
        if (greeting && greeting.textContent) {
            const text = greeting.textContent;
            setTimeout(() => typeText(greeting, text, 40), 1200);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
