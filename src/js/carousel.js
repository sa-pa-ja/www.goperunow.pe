import gsap from "gsap";
import { animate } from "motion";
import Swiper from "swiper";
import { A11y, Autoplay, EffectFade, Keyboard } from "swiper/modules";

function updateIndicators(indicators, activeIndex) {
  indicators.forEach((indicator, index) => {
    const isActive = index === activeIndex;

    indicator.classList.toggle("bg-white", isActive);
    indicator.classList.toggle("bg-white/50", !isActive);

    animate(
      indicator,
      {
        opacity: isActive ? 1 : 0.7,
        scale: isActive ? 1.2 : 1,
      },
      {
        duration: 0.35,
        easing: "ease-out",
      },
    );
  });
}

function animateActiveSlide(activeSlide) {
  if (!activeSlide) return;

  const image = activeSlide.querySelector("img");
  const revealItems = activeSlide.querySelectorAll("[data-carousel-reveal]");

  if (image) {
    gsap.fromTo(
      image,
      { scale: 1, opacity: 0.94 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        overwrite: "auto",
      },
    );
  }

  if (revealItems.length > 0) {
    gsap.fromTo(
      revealItems,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.08,
        overwrite: "auto",
      },
    );
  }
}

function setCarouselHeight(carousel, slidesContainer) {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const mobile = viewportWidth < 768;
  const desktop = viewportWidth >= 1024;

  const ratio = desktop ? 0.88 : mobile ? 0.7 : 0.78;
  const minHeight = desktop ? 560 : mobile ? 360 : 470;
  const maxHeight = desktop ? 940 : mobile ? 620 : 760;

  const nextHeight = Math.max(
    minHeight,
    Math.min(maxHeight, Math.round(viewportHeight * ratio)),
  );

  slidesContainer.style.height = `${nextHeight}px`;
  carousel.style.minHeight = `${nextHeight}px`;
}

export function initCarousel(images = []) {
  const carousel = document.querySelector(".carousel");
  if (!carousel) return null;

  const slidesContainer = carousel.querySelector(".slides-container");
  const slides = Array.from(carousel.querySelectorAll(".slide"));
  const indicators = Array.from(carousel.querySelectorAll(".indicator"));
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // Professional: Dynamically set image src/alt/title from Cloudinary utility if provided
  if (images.length && slides.length === images.length) {
    slides.forEach((slide, i) => {
      const img = slide.querySelector("img");
      if (img && images[i]) {
        img.src = images[i].src;
        img.alt = images[i].alt;
        img.title = images[i].title;
      }
    });
  }

  if (!slidesContainer || slides.length === 0) {
    return null;
  }

  setCarouselHeight(carousel, slidesContainer);

  carousel.classList.add("swiper", "group");
  slidesContainer.classList.add("swiper-wrapper", "flex", "h-full");
  slidesContainer.classList.remove("h-96", "md:h-[600px]");

  slides.forEach((slide) => {
    slide.classList.remove("absolute", "inset-0", "opacity-0", "opacity-100");
    slide.classList.add(
      "swiper-slide",
      "relative",
      "h-full",
      "w-full",
      "shrink-0",
      "overflow-hidden",
    );

    const image = slide.querySelector("img");
    if (image) {
      image.classList.remove("object-cover", "object-contain");
      image.classList.add("object-cover", "object-center");
    }

    slide
      .querySelectorAll(
        ".bg-black\\/40 h1, .bg-black\\/40 h2, .bg-black\\/40 h3, .bg-black\\/40 p, .bg-black\\/40 a, .bg-black\\/40 button",
      )
      .forEach((element) => {
        if (!element.hasAttribute("data-carousel-reveal")) {
          element.setAttribute("data-carousel-reveal", "");
        }
      });
  });

  // Keep controls in DOM for compatibility, but never display them.
  ["prev-btn", "next-btn"].forEach((id) => {
    const button = carousel.querySelector(`#${id}`);
    if (button) {
      button.classList.add("hidden");
      button.setAttribute("aria-hidden", "true");
      button.setAttribute("tabindex", "-1");
    }
  });

  const swiper = new Swiper(carousel, {
    modules: [Autoplay, EffectFade, Keyboard, A11y],
    effect: "fade",
    fadeEffect: {
      crossFade: true,
    },
    loop: slides.length > 1,
    speed: reduceMotion ? 0 : 600,
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
    allowTouchMove: slides.length > 1,
    autoplay:
      slides.length > 1
        ? {
            delay: 3200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }
        : false,
    a11y: {
      enabled: true,
      containerMessage: "Image carousel",
      slideLabelMessage: "Slide {{index}} of {{slidesLength}}",
    },
    on: {
      init(instance) {
        updateIndicators(indicators, instance.realIndex);
        if (!reduceMotion) {
          animateActiveSlide(instance.slides[instance.activeIndex]);
        }
      },
      slideChangeTransitionStart(instance) {
        updateIndicators(indicators, instance.realIndex);
      },
      slideChangeTransitionEnd(instance) {
        if (!reduceMotion) {
          animateActiveSlide(instance.slides[instance.activeIndex]);
        }
      },
    },
  });

  indicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => {
      swiper.slideToLoop(index);
    });
  });

  window.addEventListener("resize", () => {
    setCarouselHeight(carousel, slidesContainer);
  });

  return {
    swiper,
    slides,
    indicators,
  };
}
