document.addEventListener('DOMContentLoaded', function() {
  const slides = document.getElementById('slides');
  const dotsContainer = document.getElementById('dots');
  
  const totalSlides = slides.children.length;
  let currentSlide = 0;
  let autoPlayInterval;

  // Create dots
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('span');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  // Update dots
  function updateDots() {
    Array.from(dotsContainer.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  // Go to specific slide
  function goToSlide(index) {
    currentSlide = index;
    slides.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots();
  }

  // Auto advance slides
  function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
      currentSlide = (currentSlide + 1) % totalSlides;
      goToSlide(currentSlide);
    }, 3000); // Change slide every 3 seconds
  }

  function stopAutoPlay() {
    clearInterval(autoPlayInterval);
  }

  // Pause on hover
  slides.addEventListener('mouseenter', stopAutoPlay);
  slides.addEventListener('mouseleave', startAutoPlay);

  // Touch support
  let touchStartX = 0;
  let touchEndX = 0;

  slides.addEventListener('touchstart', e => {
    stopAutoPlay();
    touchStartX = e.changedTouches[0].screenX;
  });

  slides.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) {
      currentSlide = (currentSlide + 1) % totalSlides;
    }
    if (touchEndX - touchStartX > 50) {
      currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    }
    goToSlide(currentSlide);
    startAutoPlay();
  });

  // Initialize
  updateDots();
  startAutoPlay();
});



