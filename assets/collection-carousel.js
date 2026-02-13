class CollectionCarousel {
  constructor(section) {
    this.section = section;
    this.track = section.querySelector(".collection-carousel__track");
    this.cards = Array.from(section.querySelectorAll(".collection-card"));
    this.prevBtn = section.querySelector(".collection-carousel__arrow--prev");
    this.nextBtn = section.querySelector(".collection-carousel__arrow--next");

    this.currentIndex = 0;
    this.cardsPerView = 3;
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    this.dragThreshold = 50;

    if (!this.track || this.cards.length === 0) return;

    this.init();
  }

  init() {
    this.updateCardsPerView();
    this.setupCarousel();
    this.attachEvents();
    this.updateButtons();
  }

  updateCardsPerView() {
    const width = window.innerWidth;
    if (width <= 768) {
      this.cardsPerView = 1;
    } else if (width <= 1024) {
      this.cardsPerView = 2;
    } else {
      this.cardsPerView = 3;
    }
  }

  setupCarousel() {
    const firstCard = this.cards[0];
    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;
    const gap = parseFloat(getComputedStyle(this.track).gap) || 24;
    this.slideWidth = cardWidth + gap;

    gsap.set(this.track, { x: 0 });
  }

  attachEvents() {
    if (this.prevBtn) {
      this.prevBtn.addEventListener("click", () => this.prev());
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener("click", () => this.next());
    }

    this.track.addEventListener("mousedown", this.handleDragStart.bind(this));
    this.track.addEventListener("mousemove", this.handleDragMove.bind(this));
    this.track.addEventListener("mouseup", this.handleDragEnd.bind(this));
    this.track.addEventListener("mouseleave", this.handleDragEnd.bind(this));

    this.track.addEventListener("touchstart", this.handleDragStart.bind(this));
    this.track.addEventListener("touchmove", this.handleDragMove.bind(this));
    this.track.addEventListener("touchend", this.handleDragEnd.bind(this));

    window.addEventListener("resize", () => {
      this.updateCardsPerView();
      this.setupCarousel();
      this.goToSlide(this.currentIndex);
    });
  }

  handleDragStart(e) {
    this.isDragging = true;
    this.startX = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
    this.currentX = gsap.getProperty(this.track, "x");
    this.track.style.cursor = "grabbing";
  }

  handleDragMove(e) {
    if (!this.isDragging) return;

    e.preventDefault();
    const x = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
    const diff = x - this.startX;

    gsap.to(this.track, {
      x: this.currentX + diff,
      duration: 0,
    });
  }

  handleDragEnd(e) {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.track.style.cursor = "grab";

    const x = e.type.includes("mouse")
      ? e.pageX
      : e.changedTouches
        ? e.changedTouches[0].pageX
        : this.startX;
    const diff = x - this.startX;

    if (Math.abs(diff) > this.dragThreshold) {
      if (diff > 0) {
        this.prev();
      } else {
        this.next();
      }
    } else {
      this.goToSlide(this.currentIndex);
    }
  }

  goToSlide(index) {
    const maxIndex = Math.max(0, this.cards.length - this.cardsPerView);
    this.currentIndex = Math.max(0, Math.min(index, maxIndex));

    const offset = -(this.currentIndex * this.slideWidth);

    gsap.to(this.track, {
      x: offset,
      duration: 0.8,
      ease: "power3.out",
    });

    this.updateButtons();
  }

  next() {
    const maxIndex = Math.max(0, this.cards.length - this.cardsPerView);
    if (this.currentIndex < maxIndex) {
      this.goToSlide(this.currentIndex + 1);
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.goToSlide(this.currentIndex - 1);
    }
  }

  updateButtons() {
    const maxIndex = Math.max(0, this.cards.length - this.cardsPerView);

    if (this.prevBtn) {
      this.prevBtn.disabled = this.currentIndex === 0;
    }

    if (this.nextBtn) {
      this.nextBtn.disabled = this.currentIndex >= maxIndex;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll(".collection-carousel");
  sections.forEach((section) => new CollectionCarousel(section));
});
