class CustomerStoriesCarousel {
  constructor(section) {
    this.section = section;
    this.carousel = section.querySelector(".customer-stories__carousel");
    this.stories = Array.from(section.querySelectorAll(".customer-story"));
    this.testimonials = Array.from(
      section.querySelectorAll(".customer-stories__testimonial"),
    );
    this.currentIndex = 0;
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    this.dragThreshold = 50;

    if (!this.carousel || this.stories.length === 0) return;

    this.init();
  }

  init() {
    this.setupCarousel();
    this.attachEvents();
    // Initialize first state immediately without animation
    this.setActiveStory(0);

    // Set initial state for testimonials
    this.testimonials.forEach((t, i) => {
      if (i !== 0) gsap.set(t, { autoAlpha: 0, display: "none" });
      else gsap.set(t, { autoAlpha: 1, display: "block", y: 0 });
    });
  }

  setupCarousel() {
    const firstStory = this.stories[0];
    const storyWidth = firstStory.offsetWidth;
    const gap = 24; // Ensure this matches your CSS gap
    this.slideWidth = storyWidth + gap;

    // Recalculate position based on current index to keep responsive position correct
    const offset = -(this.currentIndex * this.slideWidth);
    gsap.set(this.carousel, { x: offset });
  }

  attachEvents() {
    this.stories.forEach((story, index) => {
      story.addEventListener("click", () => {
        if (this.currentIndex !== index) this.goToSlide(index);
      });
    });

    // Mouse Events
    this.carousel.addEventListener(
      "mousedown",
      this.handleDragStart.bind(this),
    );
    window.addEventListener("mousemove", this.handleDragMove.bind(this));
    window.addEventListener("mouseup", this.handleDragEnd.bind(this));

    // Touch Events
    this.carousel.addEventListener(
      "touchstart",
      this.handleDragStart.bind(this),
      { passive: false },
    );
    window.addEventListener("touchmove", this.handleDragMove.bind(this), {
      passive: false,
    });
    window.addEventListener("touchend", this.handleDragEnd.bind(this));

    // Resize
    window.addEventListener("resize", () => this.setupCarousel());
  }

  handleDragStart(e) {
    this.isDragging = true;
    this.startX = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
    this.currentX = gsap.getProperty(this.carousel, "x");
    this.carousel.style.cursor = "grabbing";

    // Kill any running slide animations so drag feels responsive
    gsap.killTweensOf(this.carousel);
  }

  handleDragMove(e) {
    if (!this.isDragging) return;

    // e.preventDefault() helps prevent scrolling on touch devices while dragging slider
    if (e.cancelable) e.preventDefault();

    const x = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
    const diff = x - this.startX;

    gsap.set(this.carousel, {
      x: this.currentX + diff,
    });
  }

  handleDragEnd(e) {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.carousel.style.cursor = "grab";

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
      // Snap back if threshold not met
      this.goToSlide(this.currentIndex);
    }
  }

  goToSlide(index) {
    const maxIndex = this.stories.length - 1;
    this.currentIndex = Math.max(0, Math.min(index, maxIndex));

    const offset = -(this.currentIndex * this.slideWidth);

    // Improved Animation: expo.out feels more "premium" and snappy
    gsap.to(this.carousel, {
      x: offset,
      duration: 1.0,
      ease: "expo.out",
      overwrite: true,
    });

    this.showTestimonial(this.currentIndex);
    this.setActiveStory(this.currentIndex);
  }

  next() {
    const nextIndex = (this.currentIndex + 1) % this.stories.length;
    this.goToSlide(nextIndex);
  }

  prev() {
    const prevIndex =
      (this.currentIndex - 1 + this.stories.length) % this.stories.length;
    this.goToSlide(prevIndex);
  }

  showTestimonial(index) {
    const currentTestimonial = this.testimonials.find((t) =>
      t.classList.contains("active"),
    );
    const nextTestimonial = this.testimonials[index];

    if (currentTestimonial === nextTestimonial) return;

    // Create a timeline for cleaner sequencing
    const tl = gsap.timeline();

    if (currentTestimonial) {
      currentTestimonial.classList.remove("active");
      tl.to(currentTestimonial, {
        autoAlpha: 0, // handles opacity and visibility:hidden
        y: 15,
        duration: 0.3,
        ease: "power2.in",
        display: "none",
      });
    }

    if (nextTestimonial) {
      nextTestimonial.classList.add("active");
      tl.fromTo(
        nextTestimonial,
        {
          autoAlpha: 0,
          y: 20,
          display: "block",
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "back.out(1.2)", // Subtle overshoot for a "pop" effect
        },
      );
    }
  }

  setActiveStory(index) {
    this.stories.forEach((story, i) => {
      if (i === index) {
        story.classList.add("active");
        // Optional: Add a subtle pop to the active story card
        gsap.to(story, { opacity: 1, scale: 1, duration: 0.3 });
      } else {
        story.classList.remove("active");
        // Optional: Dim inactive stories slightly
        gsap.to(story, { opacity: 0.6, scale: 0.95, duration: 0.3 });
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll(".customer-stories");
  sections.forEach((section) => new CustomerStoriesCarousel(section));
});
