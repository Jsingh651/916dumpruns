const PHONE_NUMBER = '9167671869';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);


// ----- Calls and in-page navigation -----

function callPhoneNumber() {
    window.location.href = `tel:${PHONE_NUMBER}`;
}

function scrollToSection(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', selector);
}

document.addEventListener('click', (event) => {
    if (event.target.closest('[data-call]')) {
        callPhoneNumber();
        return;
    }

    const scrollTrigger = event.target.closest('[data-scroll-to]');
    if (scrollTrigger) {
        scrollToSection(scrollTrigger.dataset.scrollTo);
        return;
    }

    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && anchor.getAttribute('href').length > 1) {
        event.preventDefault();
        closeMenu();
        scrollToSection(anchor.getAttribute('href'));
    }
});


// ----- Mobile menu -----

function openMenu() {
    document.body.classList.add('menu--open');
}

function closeMenu() {
    document.body.classList.remove('menu--open');
}

document.querySelector('[data-menu-open]')?.addEventListener('click', openMenu);
document.querySelector('[data-menu-close]')?.addEventListener('click', closeMenu);
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
});


// ----- Footer year (always the current year) -----

document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
});


// ----- Header phone wobble (3s on, 10s off) -----

const phoneIcon = document.querySelector('.phone-icon');

function startWobble() {
    if (!phoneIcon || reduceMotion) return;
    phoneIcon.style.animationPlayState = 'running';
    setTimeout(() => {
        phoneIcon.style.animationPlayState = 'paused';
        setTimeout(startWobble, 10000);
    }, 3000);
}

startWobble();


// ----- Hero rotating word (fades between words) -----

const rotatingWords = ['HOME', 'GARAGE', 'YARD', 'BUSINESS'];
const rotatingWord = document.getElementById('my_box');

if (rotatingWord) {
    let wordIndex = 0;
    rotatingWord.textContent = rotatingWords[wordIndex];

    setInterval(() => {
        wordIndex = (wordIndex + 1) % rotatingWords.length;
        if (reduceMotion) {
            rotatingWord.textContent = rotatingWords[wordIndex];
            return;
        }
        rotatingWord.classList.add('is-leaving');
        setTimeout(() => {
            rotatingWord.textContent = rotatingWords[wordIndex];
            rotatingWord.classList.remove('is-leaving');
        }, 250);
    }, 2000);
}


// ----- Services slideshow (phone layout) -----

new Swiper('.mySwiper', {
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    speed: 500,
    grabCursor: true,
    pagination: {
        el: '.swiper-pagination',
        clickable: true,
    },
});


// ----- Areas we service -----

// lat/lng are approximate city centers. label: which side of the dot the name sits on.
const HOME_BASE = 'Sacramento';
const serviceAreas = [
    { name: 'Sacramento', lat: 38.58, lng: -121.49, label: 'left' },
    { name: 'Roseville', lat: 38.75, lng: -121.29, label: 'left' },
    { name: 'Rocklin', lat: 38.79, lng: -121.24, label: 'right' },
    { name: 'Lincoln', lat: 38.89, lng: -121.29, label: 'right' },
    { name: 'Folsom', lat: 38.68, lng: -121.18, label: 'right' },
    { name: 'El Dorado', lat: 38.68, lng: -120.85, label: 'above' },
    { name: 'Elk Grove', lat: 38.41, lng: -121.37, label: 'left' },
    { name: 'Wilton', lat: 38.41, lng: -121.27, label: 'right' },
    { name: 'Galt', lat: 38.25, lng: -121.30, label: 'right' },
    { name: 'Davis', lat: 38.54, lng: -121.74, label: 'below' },
    { name: 'Rio Oso', lat: 38.96, lng: -121.54, label: 'right' },
    { name: 'Plumas Lake', lat: 39.02, lng: -121.56, label: 'right' },
    { name: 'Yuba City', lat: 39.14, lng: -121.62, label: 'right' },
    { name: 'Grass Valley', lat: 39.22, lng: -121.06, label: 'right' },
];

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP = { north: 39.22, west: -121.74, pxPerDegree: 360, padX: 60, padY: 40 };
const lngScale = Math.cos((38.7 * Math.PI) / 180);
const MILES_PER_DEGREE_LAT = 69;

const project = ({ lat, lng }) => ({
    x: MAP.padX + (lng - MAP.west) * lngScale * MAP.pxPerDegree,
    y: MAP.padY + (MAP.north - lat) * MAP.pxPerDegree,
});

function milesBetween(a, b) {
    const dLat = (b.lat - a.lat) * MILES_PER_DEGREE_LAT;
    const dLng = (b.lng - a.lng) * MILES_PER_DEGREE_LAT * lngScale;
    return Math.round(Math.hypot(dLat, dLng));
}

function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
}

const LABEL_OFFSETS = {
    left: { dx: -10, dy: 4, anchor: 'end' },
    right: { dx: 10, dy: 4, anchor: 'start' },
    above: { dx: 0, dy: -12, anchor: 'middle' },
    below: { dx: 0, dy: 20, anchor: 'middle' },
};

function buildAreas() {
    const svg = document.querySelector('.areas-svg');
    const list = document.querySelector('.areas-list');
    const map = document.querySelector('.areas-map');
    if (!svg || !list) return;

    const home = serviceAreas.find((area) => area.name === HOME_BASE);
    const center = project(home);
    const rings = svg.appendChild(svgEl('g'));
    const links = svg.appendChild(svgEl('g'));
    const dots = svg.appendChild(svgEl('g'));
    const pairs = new Map();

    // Distance rings around home base
    [15, 30, 45].forEach((miles) => {
        const r = (miles / MILES_PER_DEGREE_LAT) * MAP.pxPerDegree;
        rings.appendChild(svgEl('circle', { class: 'area-ring', cx: center.x, cy: center.y, r }));
        if (miles < 45) {
            const label = svgEl('text', { class: 'area-ring-label', x: center.x + r + 4, y: center.y + 14 });
            label.textContent = `${miles} mi`;
            rings.appendChild(label);
        }
    });

    // Farthest cities pop in last
    const ordered = [...serviceAreas].sort((a, b) => milesBetween(home, a) - milesBetween(home, b));

    ordered.forEach((area, index) => {
        const point = project(area);
        const isHome = area === home;
        const miles = milesBetween(home, area);
        const delay = `${index * 70}ms`;

        let link = null;
        if (!isHome) {
            link = svgEl('line', { class: 'area-link', x1: center.x, y1: center.y, x2: point.x, y2: point.y });
            link.style.setProperty('--delay', delay);
            links.appendChild(link);
        }

        const dot = svgEl('g', { class: `area-dot${isHome ? ' is-home' : ''}` });
        dot.style.setProperty('--delay', delay);
        if (isHome) dot.appendChild(svgEl('circle', { class: 'area-pulse', cx: point.x, cy: point.y, r: 7 }));
        dot.appendChild(svgEl('circle', { cx: point.x, cy: point.y, r: isHome ? 7 : 5 }));
        const offset = LABEL_OFFSETS[area.label];
        const label = svgEl('text', { x: point.x + offset.dx, y: point.y + offset.dy, 'text-anchor': offset.anchor });
        label.textContent = area.name;
        dot.appendChild(label);
        dots.appendChild(dot);

        const chip = document.createElement('li');
        chip.className = `area-chip${isHome ? ' is-home' : ''}`;
        chip.tabIndex = 0;
        chip.innerHTML = `<i class="fa-solid fa-location-dot"></i>${area.name}` +
            `<span class="area-chip-miles">${isHome ? 'Home base' : `${miles} mi`}</span>`;
        list.appendChild(chip);

        pairs.set(area.name, { chip, dot, link });
    });

    // Hovering or focusing a city lights it up on both the map and the list
    pairs.forEach(({ chip, dot, link }) => {
        const setActive = (on) => [chip, dot, link].forEach((el) => el?.classList.toggle('is-active', on));
        [chip, dot].forEach((el) => {
            el.addEventListener('mouseenter', () => setActive(true));
            el.addEventListener('mouseleave', () => setActive(false));
        });
        chip.addEventListener('focus', () => setActive(true));
        chip.addEventListener('blur', () => setActive(false));
        dot.addEventListener('click', () => chip.focus());
    });

    const count = document.querySelector('[data-area-count]');
    if (count) count.textContent = serviceAreas.length;

    if (!reduceMotion && 'IntersectionObserver' in window) {
        map.classList.add('is-waiting');
        const mapObserver = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            mapObserver.disconnect();
            map.classList.replace('is-waiting', 'is-live');
        }, { threshold: 0.4 });
        mapObserver.observe(map);
    }
}

buildAreas();


// ----- Before / after sliders -----
// Drag (mouse or finger), tap/click to jump, or tab in and use the arrow keys.

function initBeforeAfter(slider) {
    const range = slider.querySelector('.ba-range');
    let position = Number(range.value);
    let frame = null;
    let pointerId = null;
    let moved = false;
    let touched = false;

    function setPosition(value) {
        position = clamp(value, 0, 100);
        slider.style.setProperty('--position', `${position}%`);
        range.value = position;
        range.setAttribute('aria-valuetext', `${Math.round(position)}% before photo`);
        slider.classList.toggle('hide-before-label', position < 22);
        slider.classList.toggle('hide-after-label', position > 78);
    }

    function animateTo(target, duration = 350) {
        cancelAnimationFrame(frame);
        if (reduceMotion) {
            setPosition(target);
            return Promise.resolve();
        }
        const start = position;
        const startTime = performance.now();
        return new Promise((resolve) => {
            const step = (now) => {
                const t = Math.min((now - startTime) / duration, 1);
                setPosition(start + (target - start) * easeInOut(t));
                if (t < 1) frame = requestAnimationFrame(step);
                else resolve();
            };
            frame = requestAnimationFrame(step);
        });
    }

    function positionFromEvent(event) {
        const rect = slider.getBoundingClientRect();
        return ((event.clientX - rect.left) / rect.width) * 100;
    }

    slider.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        touched = true;
        pointerId = event.pointerId;
        moved = false;
        slider.setPointerCapture(pointerId);
        slider.classList.add('is-dragging');
        range.focus({ preventScroll: true });
        // Mouse/pen: jump to the click. Touch: wait to see if it's a drag or a page scroll.
        if (event.pointerType !== 'touch') animateTo(positionFromEvent(event), 250);
    });

    slider.addEventListener('pointermove', (event) => {
        if (event.pointerId !== pointerId) return;
        moved = true;
        cancelAnimationFrame(frame);
        setPosition(positionFromEvent(event));
    });

    function endDrag(event) {
        if (event.pointerId !== pointerId) return;
        if (event.type === 'pointerup' && event.pointerType === 'touch' && !moved) {
            animateTo(positionFromEvent(event), 250);
        }
        pointerId = null;
        slider.classList.remove('is-dragging');
    }

    slider.addEventListener('pointerup', endDrag);
    slider.addEventListener('pointercancel', endDrag);

    range.addEventListener('input', () => {
        touched = true;
        cancelAnimationFrame(frame);
        setPosition(Number(range.value));
    });

    // Small "peek" the first time a slider scrolls into view, so people know it moves.
    async function peek() {
        if (reduceMotion || touched) return;
        for (const [target, duration] of [[30, 450], [70, 700], [50, 450]]) {
            if (touched) return;
            await animateTo(target, duration);
        }
    }

    setPosition(position);
    return peek;
}

const sliders = document.querySelectorAll('.ba-slider');
const peeks = new Map([...sliders].map((slider) => [slider, initBeforeAfter(slider)]));

if ('IntersectionObserver' in window) {
    const peekObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            peekObserver.unobserve(entry.target);
            setTimeout(peeks.get(entry.target), 300);
        });
    }, { threshold: 0.6 });

    sliders.forEach((slider) => peekObserver.observe(slider));
}


// ----- Contact form: send without leaving the page -----
// Without JavaScript the form still posts to Formspree the normal way.

const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    const status = contactForm.querySelector('.contact-status');
    const submit = contactForm.querySelector('.contact-submit');
    const submitText = submit.querySelector('.contact-submit-text');

    const showStatus = (message, type) => {
        status.textContent = message;
        status.className = `contact-status is-${type}`;
    };

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        submit.disabled = true;
        submitText.textContent = 'Sending...';
        status.textContent = '';

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) throw new Error(`Formspree returned ${response.status}`);
            contactForm.reset();
            showStatus('Thanks! We got your message and will get back to you soon.', 'success');
        } catch (error) {
            showStatus('Something went wrong. Please call or text us at 916-767-1869.', 'error');
        } finally {
            submit.disabled = false;
            submitText.textContent = 'Send message';
        }
    });
}


// ----- Fade sections in as they scroll into view -----

const revealGroups = [
    '.section2Head, .section3Heading, .section4Title, .section5Header',
    '.rentalText, .section5Para, .section6Para, .rentalImage, .avadiv, .rentNowButton, .mySwiper',
    '.slideshowSlideWeb',
    '.ba-item',
    '.areas-stat, .area-chip, .areas-cta',
    '.part1',
    '.contact-info, .contact-form',
];

if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealObserver.unobserve(entry.target);
            entry.target.classList.add('is-visible');
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealGroups.forEach((selector) => {
        document.querySelectorAll(selector).forEach((element, index) => {
            element.classList.add('reveal');
            // Stagger items that sit side by side (cards, list items) a little.
            element.style.setProperty('--reveal-delay', `${(index % 4) * 80}ms`);
            // Hand the element back to its own styles (hover effects etc.) once it has faded in.
            element.addEventListener('transitionend', function cleanUp(event) {
                if (event.target !== element || event.propertyName !== 'opacity') return;
                element.classList.remove('reveal', 'is-visible');
                element.style.removeProperty('--reveal-delay');
                element.removeEventListener('transitionend', cleanUp);
            });
            revealObserver.observe(element);
        });
    });
}
