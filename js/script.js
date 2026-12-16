
/* ==============================
   MICARTASEGURA CAROUSEL
============================== */

const carouselImages = document.querySelectorAll('.carousel-image');
const carouselDots = document.querySelectorAll('.carousel-dot');

const prevButton = document.querySelector('.carousel-prev');
const nextButton = document.querySelector('.carousel-next');
const carouselCaption = document.querySelector('.carousel-caption');

let currentSlide = 0;
let isAnimating = false;

const animationDuration = 600;


/* ==============================
   MOSTRAR CAPTURA
============================== */

function showSlide(index, direction) {

    if (isAnimating || carouselImages.length <= 1) {
        return;
    }

    // Cálculo circular
    const nextIndex =
        (index + carouselImages.length) % carouselImages.length;

    if (nextIndex === currentSlide) return;

    isAnimating = true;

    const currentImage = carouselImages[currentSlide];
    const nextImage = carouselImages[nextIndex];

    // Limpiar clases de la captura entrante
    nextImage.classList.remove('active', 'exit-left', 'exit-right');

    // Preparar la nueva captura fuera de pantalla
    nextImage.style.transition = 'none';
    nextImage.style.transform =
        direction === 'next'
            ? 'translateX(100%)'
            : 'translateX(-100%)';

    nextImage.style.opacity = '0';
    nextImage.style.visibility = 'visible';
    nextImage.style.zIndex = '3';

    // Forzar actualización del navegador
    nextImage.offsetHeight;

    // Activar transición
    nextImage.style.transition = '';

    // Desplazar captura actual
    currentImage.style.zIndex = '2';
    currentImage.style.transform =
        direction === 'next'
            ? 'translateX(-100%)'
            : 'translateX(100%)';

    currentImage.style.opacity = '0';

    // Mostrar nueva captura
    nextImage.classList.add('active');
    nextImage.style.transform = 'translateX(0)';
    nextImage.style.opacity = '1';

    // Actualizar indicadores
    if (carouselDots[currentSlide]) {
        carouselDots[currentSlide].classList.remove('active');
        carouselDots[currentSlide].removeAttribute('aria-current');
    }
    if (carouselDots[nextIndex]) {
        carouselDots[nextIndex].classList.add('active');
        carouselDots[nextIndex].setAttribute('aria-current', 'true');
    }

    // Explicación de la captura visible
    if (carouselCaption) {
        carouselCaption.textContent = nextImage.dataset.caption || '';
    }

    currentSlide = nextIndex;

    // Finalizar animación
    setTimeout(() => {

        currentImage.classList.remove('active');
        currentImage.style.transition = '';
        currentImage.style.transform = '';
        currentImage.style.opacity = '';
        currentImage.style.visibility = '';
        currentImage.style.zIndex = '';

        nextImage.style.transform = '';
        nextImage.style.opacity = '';
        nextImage.style.visibility = '';
        nextImage.style.zIndex = '';

        isAnimating = false;

    }, animationDuration);
}


/* ==============================
   NAVEGACIÓN
============================== */

if (
    carouselImages.length > 1 &&
    prevButton &&
    nextButton
) {

    // Captura anterior
    prevButton.addEventListener('click', () => {

        showSlide(currentSlide - 1, 'prev');

    });

    // Captura siguiente
    nextButton.addEventListener('click', () => {

        showSlide(currentSlide + 1, 'next');

    });

    // Indicadores
    carouselDots.forEach((dot, index) => {
        if (index >= carouselImages.length) return;

        dot.addEventListener('click', () => {

            const direction =
                index > currentSlide ? 'next' : 'prev';

            showSlide(index, direction);

        });

    });

    // Deslizar con el dedo
    const phoneScreen = document.querySelector('.phone-screen');
    const swipeThreshold = 40;
    let touchStartX = null;
    let touchStartY = null;

    if (phoneScreen) {
        phoneScreen.addEventListener('touchstart', (event) => {

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;

        }, { passive: true });

        phoneScreen.addEventListener('touchend', (event) => {

            if (touchStartX === null) return;

            const deltaX = event.changedTouches[0].clientX - touchStartX;
            const deltaY = event.changedTouches[0].clientY - touchStartY;

            touchStartX = null;

            // Ignorar toques cortos y desplazamientos verticales
            if (
                Math.abs(deltaX) < swipeThreshold ||
                Math.abs(deltaX) < Math.abs(deltaY)
            ) {
                return;
            }

            if (deltaX < 0) {
                showSlide(currentSlide + 1, 'next');
            } else {
                showSlide(currentSlide - 1, 'prev');
            }

        });
    }

}


/* ==============================
   CAPTURAS AUTOMÁTICAS
============================== */

const appCarousel = document.querySelector('.app-carousel');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const autoplayDelay = 4000;

if (appCarousel && carouselImages.length > 1 && !reduceMotion) {

    let timer = null;
    let onScreen = false;
    let hovering = false;
    let stopped = false;

    // Solo avanza si el carrusel está a la vista y nadie lo está usando
    function updateAutoplay() {
        clearInterval(timer);

        if (stopped || hovering || !onScreen || document.hidden) return;

        timer = setInterval(() => {
            showSlide(currentSlide + 1, 'next');
        }, autoplayDelay);
    }

    // Si el visitante pasa las capturas a mano, deja de avanzar solo
    function stopAutoplay() {
        stopped = true;
        carouselCaption?.setAttribute('aria-live', 'polite');
        updateAutoplay();
    }

    // Evita que un lector de pantalla anuncie cada cambio automático
    carouselCaption?.setAttribute('aria-live', 'off');

    // Solo el teléfono, las flechas y los puntos: la franja del carrusel
    // ocupa todo el ancho y el ratón suele quedar encima al bajar
    const phone = appCarousel.querySelector('.phone-frame');
    const controls = [phone, prevButton, nextButton, document.querySelector('.carousel-indicators')];

    controls.forEach((element) => {
        element?.addEventListener('click', stopAutoplay);
        element?.addEventListener('touchstart', stopAutoplay, { passive: true });
        element?.addEventListener('focusin', stopAutoplay);
    });

    phone?.addEventListener('mouseenter', () => {
        hovering = true;
        updateAutoplay();
    });

    phone?.addEventListener('mouseleave', () => {
        hovering = false;
        updateAutoplay();
    });

    document.addEventListener('visibilitychange', updateAutoplay);

    new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        updateAutoplay();
    }, { threshold: 0.4 }).observe(appCarousel);

}


/* ==============================
   APARICIÓN AL BAJAR
============================== */

if (!reduceMotion && 'IntersectionObserver' in window) {

    // Cada elemento aparece al llegar a él: en el stack, fila a fila,
    // y en los proyectos, uno a uno. La portada solo se desvanece
    const revealElements = document.querySelectorAll(
        '.hero-content, .hero-visual, .about, ' +
        '.stack .section-heading, .tech-category, .learning-section, ' +
        '.work .section-heading, .featured-project, .project-card'
    );

    document.querySelectorAll('.hero-content, .hero-visual').forEach((element) => {
        element.classList.add('reveal-fade');
    });

    function clearReveal(element) {
        element.classList.remove('reveal', 'reveal-fade', 'visible');
        element.style.transitionDelay = '';
    }

    function createRevealObserver(rootMargin, step) {

    const observer = new IntersectionObserver((entries) => {

        let order = 0;

        entries.forEach((entry) => {
            const element = entry.target;

            // Si la página se recarga más abajo, lo que queda arriba no se anima
            if (entry.boundingClientRect.bottom < 0) {
                clearReveal(element);
                observer.unobserve(element);
                return;
            }

            if (!entry.isIntersecting) return;

            // La portada tarda más, para que el desvanecido se aprecie
            const isFade = element.classList.contains('reveal-fade');
            const delay = order++ * (isFade ? 500 : step);
            const duration = isFade ? 2000 : 800;

            element.style.transitionDelay = `${delay}ms`;
            element.classList.add('visible');
            observer.unobserve(element);

            // Al terminar se quitan las clases para no afectar a otros efectos
            setTimeout(() => clearReveal(element), delay + duration + 100);
        });

    }, { rootMargin });

    return observer;
    }

    function reveal(elements, observer) {
        elements.forEach((element) => {
            element.classList.add('reveal');
            observer.observe(element);
        });
    }

    reveal(revealElements, createRevealObserver('0px 0px -15% 0px', 150));

    // Contacto, pieza a pieza. Sin margen inferior, porque está al final de
    // la página y los últimos enlaces no podrían superar ese margen
    reveal(
        document.querySelectorAll(
            '.contact .section-heading, .contact-eyebrow, .contact-message h3, ' +
            '.contact-message > p:not(.contact-eyebrow), .contact-email, .contact-link'
        ),
        createRevealObserver('0px', 220)
    );

}


/* ==============================
   ADELANTO DE LA BIOGRAFÍA
============================== */

// Con el apartado cerrado se ve el principio del texto y "Leer más"
document.querySelectorAll('.about-item details').forEach((details) => {
    const firstParagraph = details.querySelector('p');

    if (!firstParagraph) return;

    const preview = document.createElement('div');
    preview.className = 'about-preview';

    // Repite texto del desplegable: los lectores de pantalla usan el título
    preview.setAttribute('aria-hidden', 'true');

    const text = document.createElement('p');
    text.textContent = firstParagraph.textContent.trim();

    const more = document.createElement('span');
    more.textContent = 'Leer más';

    preview.append(text, more);
    preview.addEventListener('click', () => {
        details.open = true;
    });

    details.after(preview);
});


/* ==============================
   VOLVER ARRIBA
============================== */

const backToTop = document.querySelector('.back-to-top');

if (backToTop) {
    // Aparece cuando ya se ha bajado casi una pantalla
    const toggleBackToTop = () => {
        backToTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
    };

    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
}
