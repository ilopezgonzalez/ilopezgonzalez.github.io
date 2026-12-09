
/* ==============================
   MICARTASEGURA CAROUSEL
============================== */

const carouselImages = document.querySelectorAll('.carousel-image');
const carouselDots = document.querySelectorAll('.carousel-dot');

const prevButton = document.querySelector('.carousel-prev');
const nextButton = document.querySelector('.carousel-next');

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
