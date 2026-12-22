// Global State
let portfolioData = null; // Data will be loaded here
const pageIds = ['home', 'experience', 'about', 'work', 'certs', 'contact']; 
let currentPageId = 'home'; // Tracks the currently active page
let isDarkMode = false; // State for dark mode
let pageTransitionTimer = null; // Prevents rapid-click transition races

// Contact form handler (opens default email client on static hosting)
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();
            
            const subject = `Portfolio Contact from ${name}`;
            const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
            const mailtoLink = `mailto:aarya.gourkar05@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            
            window.location.href = mailtoLink;
            formMessage.textContent = 'Opening your email client...';
            formMessage.className = 'form-note';
            formMessage.classList.remove('hidden');
            contactForm.reset();
        });
    }
});

// --- Core Functions ---

/**
 * Applies dark/light mode state and updates the toggle button.
 */
function applyDarkMode(enabled) {
    isDarkMode = enabled;
    const body = document.body;
    const toggleIcon = document.getElementById('dark-mode-icon');
    const toggleButton = document.getElementById('dark-mode-toggle');

    if (isDarkMode) {
        body.classList.add('dark');
        if (toggleIcon) {
            toggleIcon.innerHTML = `
                <svg class="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            `;
        }
        if (toggleButton) toggleButton.setAttribute('aria-label', 'Switch to light mode');
    } else {
        body.classList.remove('dark');
        if (toggleIcon) {
            toggleIcon.innerHTML = `
                <svg class="w-6 h-6 text-text-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
            `;
        }
        if (toggleButton) toggleButton.setAttribute('aria-label', 'Switch to dark mode');
    }
}

/**
 * Toggles dark mode and persists the user's choice in localStorage.
 */
function toggleDarkMode() {
    applyDarkMode(!isDarkMode);
    try {
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    } catch (e) {
        // Ignore storage errors (e.g. private browsing restrictions)
    }
}

/**
 * Loads saved theme preference or falls back to system preference.
 */
function initTheme() {
    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('theme');
    } catch (e) {
        savedTheme = null;
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyDarkMode(savedTheme ? savedTheme === 'dark' : prefersDark);
}

/**
 * Fetches portfolio data from data.json, stores it, and initializes rendering.
 */
async function fetchPortfolioDataAndRender() {
    try {
        const response = await fetch('./data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        portfolioData = data;
        
        // Render the content using safe DOM methods
        renderSkills(portfolioData.skills);
        renderProjects(portfolioData.projects);
        renderCertifications(portfolioData.skills.certifications);
        
        // Set initial navigation link style
        let initialPage = window.location.hash.substring(1) || 'home';
        if (!pageIds.includes(initialPage)) {
            initialPage = 'home';
        }
        currentPageId = initialPage;
        
        updateNavigationStyles(initialPage);
    } catch (error) {
        console.error("Could not load portfolio data:", error);
        const containers = ['skills-container', 'char-select', 'certs-list-container'];
        containers.forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.textContent = '';
                const errDiv = document.createElement('div');
                errDiv.className = 'text-red-500 italic';
                errDiv.textContent = 'Error loading data. Please refresh the page.';
                container.appendChild(errDiv);
            }
        });
    }
}

// --- Dynamic Safe Rendering Functions (XSS Secure & Fast) ---

/**
 * Renders the skills dynamically.
 * @param {object} skills - The skills data object.
 */
function renderSkills(skills) {
    const container = document.getElementById('skills-container');
    if (container && skills) {
        container.textContent = ''; // Safe clear
        
        // Iterate through all categories except certifications
        for (const category in skills) {
            if (category === 'certifications') continue;
            
            const categorySkills = skills[category];
            if (Array.isArray(categorySkills) && categorySkills.length > 0) {
                // Create category header
                const h3 = document.createElement('h3');
                h3.className = 'text-2xl font-semibold text-text-dark dark:text-dark-text mb-4';
                h3.textContent = category;
                container.appendChild(h3);
                
                // Create skills container
                const skillsDiv = document.createElement('div');
                skillsDiv.className = 'flex flex-wrap gap-3 mb-6';
                
                categorySkills.forEach(skill => {
                    const span = document.createElement('span');
                    span.className = 'bg-bg-soft dark:bg-dark-soft text-text-dark dark:text-dark-text px-3 py-1 rounded-full text-base font-medium';
                    span.textContent = skill;
                    skillsDiv.appendChild(span);
                });
                
                container.appendChild(skillsDiv);
            }
        }
    }
    // Rebind custom cursor mouse event listeners to dynamically added content
    if (window.updateCursorListeners) window.updateCursorListeners();
}

/**
 * Renders the certification cards dynamically.
 * @param {Array<string>} certs - The array of certification names.
 */
function renderCertifications(certs) {
    const container = document.getElementById('certs-list-container');
    if (container && certs && Array.isArray(certs)) {
        container.textContent = ''; // Safe clear
        
        certs.forEach((cert, index) => {
            const card = document.createElement('div');
            card.className = 'cert-card bg-bg-card dark:bg-dark-card p-5 rounded-xl shadow-lg border-l-4 border-primary-pink transition duration-300 hover:shadow-primary-pink/30 hover:bg-bg-soft/70 dark:hover:bg-dark-soft/70';
            
            const flexDiv = document.createElement('div');
            flexDiv.className = 'flex items-start space-x-4';
            
            const spanIndex = document.createElement('span');
            spanIndex.className = 'text-3xl font-bold text-accent-green flex-shrink-0';
            spanIndex.textContent = (index + 1).toString();
            
            const pText = document.createElement('p');
            pText.className = 'text-lg font-medium text-text-dark dark:text-dark-text';
            pText.textContent = cert; // XSS Safe
            
            flexDiv.appendChild(spanIndex);
            flexDiv.appendChild(pText);
            card.appendChild(flexDiv);
            container.appendChild(card);
        });
    }
    if (window.updateCursorListeners) window.updateCursorListeners();
}

/**
 * Renders the project cards dynamically.
 * @param {Array<Object>} projects - The array of project objects.
 */
const PORTRAIT_MARKS = ['FD', 'AQ', 'GM'];
let projectCatalog = [];
let selectedProjectIndex = 0;

function projectLinkLabel(project) {
    return project.tags && project.tags.some(tag => tag.toLowerCase().includes('research'))
        ? 'View Project Details'
        : 'View Codebase';
}

function shortProjectName(title) {
    if (title.length <= 28) return title;
    return title.slice(0, 26).trim() + '…';
}

/**
 * Character-select slots plus one inspect card for the active project.
 * @param {Array<Object>} projects
 */
function renderProjects(projects) {
    const slots = document.getElementById('char-select');
    const stage = document.getElementById('project-stage');
    if (!slots || !stage || !Array.isArray(projects)) return;

    projectCatalog = projects;
    slots.textContent = '';

    projects.forEach((project, index) => {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'char-slot';
        slot.dataset.color = String(index % 3);
        slot.dataset.index = String(index);
        slot.setAttribute('role', 'option');
        slot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');

        const cursor = document.createElement('span');
        cursor.className = 'char-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        cursor.textContent = '▶';

        const portrait = document.createElement('span');
        portrait.className = 'char-portrait';
        portrait.textContent = PORTRAIT_MARKS[index % PORTRAIT_MARKS.length];

        const name = document.createElement('span');
        name.className = 'char-name';
        name.textContent = shortProjectName(project.title);

        slot.append(cursor, portrait, name);
        slot.addEventListener('click', () => selectProject(index, true));
        slots.appendChild(slot);
    });

    selectedProjectIndex = 0;
    selectProject(0, false);
    if (window.updateCursorListeners) window.updateCursorListeners();
}

function paintProjectStage(index, flip) {
    const stage = document.getElementById('project-stage');
    const project = projectCatalog[index];
    if (!stage || !project) return;

    const apply = () => {
        stage.textContent = '';
        stage.dataset.color = String(index % 3);

        const h3 = document.createElement('h3');
        h3.textContent = project.title;

        const sub = document.createElement('p');
        sub.className = 'stage-sub';
        sub.textContent = project.subtitle || '';

        const desc = document.createElement('p');
        desc.className = 'stage-desc';
        desc.textContent = project.description;

        const tags = document.createElement('div');
        tags.className = 'stage-tags';
        (project.tags || []).forEach(tag => {
            const chip = document.createElement('span');
            chip.textContent = tag;
            tags.appendChild(chip);
        });

        const link = document.createElement('a');
        const rawLink = typeof project.link === 'string' ? project.link : '';
        link.href = /^https?:\/\//i.test(rawLink) ? rawLink : '#';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'tactile-btn tactile-btn-green';
        link.textContent = projectLinkLabel(project);

        stage.append(h3, sub, desc, tags, link);
        if (window.updateCursorListeners) window.updateCursorListeners();
    };

    if (flip) {
        stage.classList.add('is-flipping');
        window.setTimeout(() => {
            apply();
            window.setTimeout(() => stage.classList.remove('is-flipping'), 460);
        }, 200);
    } else {
        apply();
    }
}

function selectProject(index, flip) {
    if (!projectCatalog[index]) return;
    selectedProjectIndex = index;
    document.querySelectorAll('.char-slot').forEach((slot, i) => {
        const on = i === index;
        slot.classList.toggle('is-selected', on);
        slot.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    paintProjectStage(index, flip);
}



// --- Custom Cursor Logic (Performance optimized, Accessible, Handles Touch Screens) ---

/**
 * Initializes and handles the custom cursor animation.
 */
function setupCursor() {
    const cursor = document.getElementById('pixel-cursor');
    const body = document.body;

    // Guard: Disable completely on devices with touch capabilities
    if (window.matchMedia('(pointer: coarse)').matches) {
        if (cursor) cursor.style.display = 'none';
        body.classList.remove('custom-cursor-active');
        return;
    }

    body.classList.add('custom-cursor-active');

    // Follow the mouse coordinates using performant hardware-accelerated transform3d
    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate3d(${e.clientX - 25}px, ${e.clientY - 25}px, 0)`;
    });

    // Helper functions for mouse listener callbacks
    function addHoveredClass() { body.classList.add('hovered'); }
    function removeHoveredClass() { body.classList.remove('hovered'); }
    function hideCursor() { 
        cursor.style.opacity = '0'; 
        body.classList.remove('custom-cursor-active');
    }
    function showCursor() { 
        cursor.style.opacity = '1'; 
        body.classList.add('custom-cursor-active');
    }

    // Register cursor hover state event listeners
    const updateCursorListeners = () => {
        // Find links, buttons, and form labels
        const interactiveElements = document.querySelectorAll('a, button, [role="button"], input[type="submit"], label');
        interactiveElements.forEach(el => {
            el.removeEventListener('mouseenter', addHoveredClass);
            el.removeEventListener('mouseleave', removeHoveredClass);
            el.addEventListener('mouseenter', addHoveredClass);
            el.addEventListener('mouseleave', removeHoveredClass);
        });
        
        // Hide custom cursor and restore standard text pointer on text fields
        const textFields = document.querySelectorAll('input[type="text"], input[type="email"], textarea');
        textFields.forEach(el => {
            el.removeEventListener('focus', hideCursor);
            el.removeEventListener('blur', showCursor);
            el.addEventListener('focus', hideCursor);
            el.addEventListener('blur', showCursor);
        });
    };

    updateCursorListeners();
    window.updateCursorListeners = updateCursorListeners;
}

// --- Navigation & Core SPA Router ---

/**
 * Handles mobile hamburger toggle drawer.
 */
function toggleMobileMenu(forceClose = false) {
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    if (drawer && backdrop) {
        const isOpen = drawer.classList.contains('mobile-nav-open');
        if (isOpen || forceClose) {
            drawer.classList.remove('mobile-nav-open');
            drawer.classList.add('mobile-nav-closed');
            backdrop.classList.replace('opacity-100', 'opacity-0');
            backdrop.classList.add('pointer-events-none');
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        } else {
            drawer.style.willChange = 'transform';
            backdrop.style.willChange = 'opacity';
            drawer.classList.remove('mobile-nav-closed', 'translate-x-full');
            drawer.classList.add('mobile-nav-open');
            backdrop.classList.replace('opacity-0', 'opacity-100');
            backdrop.classList.remove('pointer-events-none');
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
            setTimeout(() => {
                drawer.style.willChange = '';
                backdrop.style.willChange = '';
            }, 200);
        }
    }
}

/**
 * Handles clicking on START button.
 */
function startPortfolio() {
    const splash = document.getElementById('splash-screen');
    const mainContent = document.getElementById('portfolio-main');

    if (!splash) return;

    // Trigger native CSS exit animation
    splash.classList.add('animate-splash-exit');
    
    // Wait for the exit animation keyframe duration (0.5s) to complete
    setTimeout(() => {
        splash.style.display = 'none';
        document.body.style.overflow = 'auto'; // Re-enable scrolling
        
        if (mainContent) {
            mainContent.style.display = 'block';
            mainContent.classList.remove('opacity-0');
            mainContent.classList.add('animate-page-enter');
        }
        
        // Respect deep-linked hash page (e.g. #work) instead of always forcing #home
        const initialPage = pageIds.includes(currentPageId) ? currentPageId : 'home';
        const targetSection = document.getElementById(`${initialPage}-page`);
        
        if (targetSection) {
            pageIds.forEach(id => {
                const section = document.getElementById(`${id}-page`);
                if (section) section.style.display = id === initialPage ? 'block' : 'none';
            });
            updateNavigationStyles(initialPage);
            
            if (initialPage === 'home') {
                // Stagger hero text contents slide in
                const heroItems = document.querySelectorAll('#home-content > *');
                heroItems.forEach((item, idx) => {
                    item.classList.add('animate-slide-in', `delay-${idx + 1}`);
                });
            }
        }
    }, 500);
}

/**
 * Single-page router showing sections with CSS transitions.
 */
function showPage(newPageId) {
    if (!pageIds.includes(newPageId) || newPageId === currentPageId) return;

    if (pageTransitionTimer) {
        clearTimeout(pageTransitionTimer);
        pageTransitionTimer = null;
    }

    const oldPageId = currentPageId;
    const oldPage = document.getElementById(`${oldPageId}-page`);
    const newPage = document.getElementById(`${newPageId}-page`);

    currentPageId = newPageId;
    window.location.hash = newPageId;
    
    updateNavigationStyles(newPageId);

    if (oldPage && newPage) {
        // Trigger native page exit transition
        oldPage.classList.remove('animate-page-enter');
        oldPage.classList.add('animate-page-exit');
        
        pageTransitionTimer = setTimeout(() => {
            pageTransitionTimer = null;
            // Ensure only the target page is visible even after rapid clicks
            pageIds.forEach(id => {
                const section = document.getElementById(`${id}-page`);
                if (section && id !== newPageId) {
                    section.style.display = 'none';
                    section.classList.remove('animate-page-exit', 'animate-page-enter');
                }
            });
            
            // Trigger native page entry transition
            newPage.style.display = 'block';
            newPage.classList.remove('animate-page-exit');
            newPage.classList.add('animate-page-enter');
            
            // If going to the Skills section, trigger item slide-in stagger
            if (newPageId === 'about') {
                const animateItems = newPage.querySelectorAll('#skills-container > h3, #skills-container > div > span');
                animateItems.forEach((item, idx) => {
                    item.classList.remove('animate-slide-in');
                    void item.offsetWidth; // Trigger reflow to restart transition
                    item.classList.add('animate-slide-in', `delay-${(idx % 8) + 1}`);
                });
            }
        }, 300); // Wait for exit animation
    }
}

/**
 * Updates styles and aria-current of active navigation links (desktop + mobile drawer).
 */
function updateNavigationStyles(activePageId) {
    // 1. Update Desktop links
    document.querySelectorAll('nav button').forEach(button => {
        button.classList.remove('border-b-2', 'border-primary-pink', 'text-primary-pink');
        button.classList.add('text-text-gray', 'dark:text-dark-gray-text', 'hover:text-primary-pink');
        button.removeAttribute('aria-current');
    });
    
    const activeLink = document.getElementById(`${activePageId}-link`);
    if (activeLink) {
        activeLink.classList.add('border-b-2', 'border-primary-pink', 'text-primary-pink');
        activeLink.classList.remove('text-text-gray', 'dark:text-dark-gray-text', 'hover:text-primary-pink');
        activeLink.setAttribute('aria-current', 'page');
    }
    
    // 2. Update Mobile links inside drawer
    const activeLinkMobile = document.getElementById(`${activePageId}-link-mobile`);
    if (activeLinkMobile) {
        document.querySelectorAll('#mobile-nav-drawer nav button').forEach(button => {
            button.classList.remove('text-primary-pink');
            button.classList.add('text-text-gray', 'dark:text-dark-gray-text');
            button.removeAttribute('aria-current');
        });
        activeLinkMobile.classList.add('text-primary-pink');
        activeLinkMobile.classList.remove('text-text-gray', 'dark:text-dark-gray-text');
        activeLinkMobile.setAttribute('aria-current', 'page');
    }
}

// --- Window Initialization ---

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setupBootBar() {
    const bar = document.getElementById('boot-bar');
    const fill = document.getElementById('splash-load-fill');
    const pct = document.getElementById('boot-pct');
    const text = document.getElementById('boot-text');
    if (!bar || !fill) return;

    const lines = ['BOOTING AARYA.OS', 'MOUNTING WINDOWS', 'LOADING PIXELS', 'READY'];
    bar.classList.add('is-running');
    if (prefersReducedMotion()) {
        fill.style.width = '100%';
        if (pct) pct.textContent = '100%';
        if (text) text.textContent = 'READY';
        bar.setAttribute('aria-valuenow', '100');
        return;
    }

    const started = performance.now();
    const duration = 2400;
    function frame(now) {
        const t = Math.min(1, (now - started) / duration);
        const value = Math.round(t * 100);
        if (pct) pct.textContent = value + '%';
        bar.setAttribute('aria-valuenow', String(value));
        if (text) text.textContent = lines[Math.min(lines.length - 1, Math.floor(t * lines.length))];
        if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

function setupStartDialog() {
    const popup = document.getElementById('start-popup');
    const handle = document.getElementById('popup-drag');
    const noBtn = document.getElementById('start-no');
    const yesBtn = document.getElementById('start-button');
    
    if (noBtn) {
        noBtn.addEventListener('click', () => {
            if (!popup) return;
            popup.classList.remove('shake');
            void popup.offsetWidth;
            popup.classList.add('shake');
        });

        // Make NO button move away when cursor approaches
        const fleeDistance = 90;
        let noBtnOffsetX = 0;
        let noBtnOffsetY = 0;

        const moveAway = (e) => {
            if (!noBtn || !popup || popup.style.display === 'none') return;
            const btnRect = noBtn.getBoundingClientRect();
            const btnCenterX = btnRect.left + btnRect.width / 2;
            const btnCenterY = btnRect.top + btnRect.height / 2;
            const dist = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);

            if (dist < fleeDistance) {
                const angle = Math.atan2(btnCenterY - e.clientY, btnCenterX - e.clientX);
                const moveDistance = fleeDistance - dist + 35;
                const moveX = Math.cos(angle) * moveDistance;
                const moveY = Math.sin(angle) * moveDistance;

                noBtnOffsetX += moveX;
                noBtnOffsetY += moveY;

                noBtn.style.transform = `translate(${noBtnOffsetX.toFixed(1)}px, ${noBtnOffsetY.toFixed(1)}px)`;
            }
        };

        document.addEventListener('mousemove', moveAway);

        // Reset NO button position when YES is clicked
        if (yesBtn) {
            yesBtn.addEventListener('click', () => {
                noBtnOffsetX = 0;
                noBtnOffsetY = 0;
                noBtn.style.transform = '';
            });
        }
    }
    if (!popup || !handle) return;
    if (window.matchMedia('(max-width: 800px)').matches) return;

    let drag = null;
    handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const parent = popup.offsetParent;
        if (!parent) return;
        const rect = popup.getBoundingClientRect();
        const parentRect = parent.getBoundingClientRect();
        drag = {
            dx: e.clientX - rect.left,
            dy: e.clientY - rect.top,
            parent
        };
        popup.style.left = (rect.left - parentRect.left) + 'px';
        popup.style.top = (rect.top - parentRect.top) + 'px';
        popup.style.right = 'auto';
        popup.style.bottom = 'auto';
        handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const parentRect = drag.parent.getBoundingClientRect();
        let x = e.clientX - parentRect.left - drag.dx;
        let y = e.clientY - parentRect.top - drag.dy;
        x = Math.max(0, Math.min(x, parentRect.width - popup.offsetWidth));
        y = Math.max(0, Math.min(y, parentRect.height - popup.offsetHeight));
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
    });
    const endDrag = () => { drag = null; };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
}

function setupParallax() {
    if (window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;
    const nodes = () => document.querySelectorAll('[data-depth]');
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        nodes().forEach((el) => {
            if (el.classList.contains('tilt-card')) return;
            const depth = parseFloat(el.dataset.depth) || 0;
            el.style.transform = `translate(${(x * depth).toFixed(1)}px, ${(y * depth).toFixed(1)}px)`;
        });
    });
}

function setupTilt() {
    if (window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;
    document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            const lift = card.id === 'project-stage' ? 'translateY(-4px)' : '';
            card.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) ${lift}`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

function setupCrtToggle() {
    const button = document.getElementById('crt-toggle');
    if (!button) return;
    let on = false;
    try { on = localStorage.getItem('crt') === 'on'; } catch (e) { on = false; }
    const apply = (enabled) => {
        document.body.classList.toggle('crt-on', enabled);
        button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    };
    apply(on);
    button.addEventListener('click', () => {
        on = !document.body.classList.contains('crt-on');
        apply(on);
        try { localStorage.setItem('crt', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
    });
}

function setupStatusClock() {
    const dateEl = document.getElementById('rpg-date');
    const clockEl = document.getElementById('rpg-clock');
    const paint = () => {
        const now = new Date();
        if (dateEl) {
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            dateEl.textContent = month + '/' + day;
        }
        if (clockEl) {
            clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
    };
    paint();
    window.setInterval(paint, 1000);
}



window.onload = () => {
    // Apply saved or system color theme
    initTheme();

    setupBootBar();
    setupStartDialog();
    setupParallax();
    setupTilt();
    setupCrtToggle();
    setupStatusClock();

    // Fetch data and build pages dynamically
    fetchPortfolioDataAndRender();

    // Hide main content initially (splash active)
    const mainContent = document.getElementById('portfolio-main');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
    
    // Set up responsive custom cursor
    setupCursor();

    // Close mobile drawer on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            toggleMobileMenu(true);
        }
    });
    
    // Routing handler for hash URLs
    window.addEventListener('hashchange', () => {
        const pageId = window.location.hash.substring(1);
        if (pageIds.includes(pageId)) {
            showPage(pageId);
        }
    });
};
