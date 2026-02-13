document.addEventListener("DOMContentLoaded", function () {
  gsap.registerPlugin(ScrollTrigger);

  const statBlocks = document.querySelectorAll("[data-stat-block]");

  if (statBlocks.length === 0) return;

  statBlocks.forEach((block, index) => {
    const numberElement = block.querySelector(".stat-number");
    if (!numberElement) return;

    const target = parseFloat(numberElement.dataset.target);
    const duration = parseFloat(numberElement.dataset.duration) || 2.5;

    const isDecimal = target % 1 !== 0;
    const decimals = isDecimal
      ? (target.toString().split(".")[1] || "").length
      : 0;

    const counter = { value: 0 };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: block,
        start: "top 85%",
        toggleActions: "play none none none",
        once: true,
      },
    });

    tl.from(block, {
      y: 40,
      autoAlpha: 0,
      duration: 0.6,
      ease: "power3.out",
      delay: index * 0.1,
      clearProps: "all",
    });

    tl.to(
      counter,
      {
        value: target,
        duration: duration,
        ease: "power2.out",
        onUpdate: function () {
          const formatted =
            decimals > 0
              ? counter.value.toFixed(decimals)
              : Math.floor(counter.value).toLocaleString("en-US");
          numberElement.textContent = formatted;
        },
      },
      "-=0.3",
    );

    const icon = block.querySelector(".stat-icon");
    if (icon) {
      tl.from(
        icon,
        {
          scale: 0,
          rotation: -180,
          duration: 0.8,
          ease: "back.out(1.7)",
        },
        "-=0.8",
      );
    }
  });
});
