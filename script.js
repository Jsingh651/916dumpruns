const PHONE_NUMBER = '9167671869';
const BRAND_GREEN = '#67BD43';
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


// ----- Hero rotating word -----

const rotatingWords = ['HOME', 'GARAGE', 'YARD', 'BUSINESS'];
const rotatingWord = document.getElementById('my_box');

if (rotatingWord) {
    let wordIndex = 0;
    rotatingWord.textContent = rotatingWords[wordIndex];

    setInterval(() => {
        wordIndex = (wordIndex + 1) % rotatingWords.length;
        rotatingWord.textContent = rotatingWords[wordIndex];
    }, 1000);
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
        renderBullet: (index, className) =>
            `<span class="${className}" style="background-color: ${BRAND_GREEN};"></span>`,
    },
});


// ----- Areas we service -----

const serviceAreas = [
    'Grass Valley, CA',
    'Plumas Lake, CA',
    'Sacramento, CA',
    'El Dorado, CA',
    'Yuba City, CA',
    'Roseville, CA',
    'Elk Grove, CA',
    'Rio Oso, CA',
    'Rocklin, CA',
    'Lincoln, CA',
    'Wilton, CA',
    'Folsom, CA',
    'Davis, CA',
    'Galt, CA',
];

const areaList = document.querySelector('.listOf');

serviceAreas.forEach((area) => {
    const item = document.createElement('li');
    item.className = 'listItems';
    item.innerHTML = `<i class="fa-solid fa-map-pin" style="color: ${BRAND_GREEN};"></i>${area}`;
    areaList.appendChild(item);
});


// ----- Before / after sliders -----
// Drag (mouse or finger), tap/click to jump, or tab in and use the arrow keys.

function initBeforeAfter(slider) {
    const range = slider.querySelector('.ba-range');
    let position = Number(range.value);
    let frame = null;
    let pointerId = null;
    let moved = false;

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
        cancelAnimationFrame(frame);
        setPosition(Number(range.value));
    });

    setPosition(position);
}

document.querySelectorAll('.ba-slider').forEach(initBeforeAfter);
