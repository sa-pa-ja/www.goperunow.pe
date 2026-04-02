import { initCarousel } from "./js/carousel.js";
import { initContactMap } from "./js/contactMap.js";
import { toggleFaq } from "./js/faq.js";
import { initTimeline } from "./js/3-hours.js";
import { initFourHoursTimeline } from "./js/4-hours.js";
import { initApuKatunkiTimeline } from "./js/apu-katunki.js";
import { initHalfDayTimeline } from "./js/half-day.js";
import { initSacredValleyTimeline } from "./js/yuchuy-qosqo.js";
import { initYanaqochaTimeline } from "./js/yanaqocha-qeullaqocha.js";
import "./js/navigation.js";
import "./js/structured-data.js";
import bookingManager from "./js/booking.js";
import contactFormManager from "./js/contactForm.js";
import footerContactFormManager from "./js/footerContactForm.js";

document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector(".carousel")) {
    initCarousel();
  }

  if (document.getElementById("map")) {
    initContactMap();
  }

  bookingManager.init();
  contactFormManager.init();
  footerContactFormManager.init();

  initTimeline();
  initFourHoursTimeline();
  initApuKatunkiTimeline();
  initHalfDayTimeline();
  initSacredValleyTimeline();
  initYanaqochaTimeline();

  document.querySelectorAll("[data-faq-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-faq-id");
      if (id) {
        toggleFaq(id);
      }
    });
  });

  // Carousel images are now managed by the carousel logic only.
});
