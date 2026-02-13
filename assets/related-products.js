document.addEventListener("DOMContentLoaded", function () {
  const section = document.querySelector(".related-products-section");
  if (!section) return;

  const track = section.querySelector(".related-products__track");
  const cards = section.querySelectorAll(".related-products__card");
  const prevBtn = section.querySelector(".prev-btn");
  const nextBtn = section.querySelector(".next-btn");
  const navContainer = section.querySelector(".related-products__nav");

  // Get product count from hidden element
  const countDisplay = document.getElementById(
    `rp-count-${section.dataset.sectionId}`,
  );
  const productCount = countDisplay ? parseInt(countDisplay.dataset.count) : 0;

  // Configuration
  const gap = 24; // 1.5rem in pixels
  let cardWidth = cards[0]?.offsetWidth || 300;

  // Initial Check: Should we enable carousel?
  // Logic: If more than 4 items, we enable carousel features.
  // Note: On Mobile, even 2 items might need carousel, but per request: "> 4 then carousel"
  if (productCount > 4) {
    initCarousel();
  }

  function initCarousel() {
    // Show navigation buttons
    if (navContainer) navContainer.classList.add("is-active");

    let currentIndex = 0;

    // We want to show 4 items at a time
    const itemsPerView = 4;
    const maxIndex = productCount - itemsPerView;

    // Update dimensions on resize
    window.addEventListener("resize", () => {
      cardWidth = cards[0].offsetWidth;
      // Reset position on resize to prevent alignment issues
      gsap.to(track, { x: 0, duration: 0.3 });
      currentIndex = 0;
      updateButtons();
    });

    // Next Button Logic
    nextBtn.addEventListener("click", () => {
      if (currentIndex < maxIndex) {
        currentIndex++;
        animateCarousel();
      }
    });

    // Prev Button Logic
    prevBtn.addEventListener("click", () => {
      if (currentIndex > 0) {
        currentIndex--;
        animateCarousel();
      }
    });

    function animateCarousel() {
      // Calculate move distance: (Card Width + Gap) * Index
      const moveDistance = -(cardWidth + gap) * currentIndex;

      gsap.to(track, {
        x: moveDistance,
        duration: 0.5,
        ease: "power2.out",
      });

      updateButtons();
    }

    function updateButtons() {
      // Disable prev button if at start
      if (currentIndex === 0) {
        prevBtn.style.opacity = "0.5";
        prevBtn.style.pointerEvents = "none";
      } else {
        prevBtn.style.opacity = "1";
        prevBtn.style.pointerEvents = "auto";
      }

      // Disable next button if at end
      if (currentIndex >= maxIndex) {
        nextBtn.style.opacity = "0.5";
        nextBtn.style.pointerEvents = "none";
      } else {
        nextBtn.style.opacity = "1";
        nextBtn.style.pointerEvents = "auto";
      }
    }

    // Initialize button states
    updateButtons();
  }
});
