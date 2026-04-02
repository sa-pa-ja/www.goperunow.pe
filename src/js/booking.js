// ===================================
// BOOKING MODULE - FRONTEND
// Professional booking form handler for GoPeruNow
// ===================================

import { notifications } from "./notifications.js";
import { validators } from "./validators.js";

class BookingManager {
  constructor() {
    this.form = null;
    this.submitBtn = null;
    this.btnText = null;
    this.btnLoading = null;
    this.messageContainer = null;
    this.isSubmitting = false;

    this.config = {
      minDate: this.getTomorrowDate(),
      maxGuests: 20,
      tourPrices: {
        "3-Hour Ride | express Horseback Tour in Cusco": 85.0,
        "4-Hour Ride | Cultural Horseback Experience in Cusco": 120.0,
        "Half-Day Ride | Panoramic Horseback Tour in Cusco": 160.0,
        "Apu Katunki | Sacred Mountain Horseback Adventure": 220.0,
        "Yanaqocha & Qeullaqocha | Lakes and Llamas Cultural Ride": 190.0,
        "Huchuy Qosqo | Full Inca Horseback Expedition": 450.0,
      },
    };
  }

  /**
   * Initialize the booking form
   */
  init() {
    this.findElements();
    if (this.form) {
      this.setupEventListeners();
      this.setupFormValidation();
      this.setupPriceCalculation();
      this.setMinDate();
      console.log("BookingManager initialized successfully");
    }
  }

  /**
   * Find DOM elements
   */
  findElements() {
    this.form = document.getElementById("booking-form");
    this.submitBtn = document.getElementById("submit-btn");
    this.btnText = document.getElementById("btn-text");
    this.btnLoading = document.getElementById("btn-loading");
    this.messageContainer = document.getElementById("form-message");
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Form submission
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));

    // Real-time validation
    const inputs = this.form.querySelectorAll("input, select, textarea");
    inputs.forEach((input) => {
      if (input.type === "tel") {
        validators.enhancePhoneField(input);
      }
      input.addEventListener("blur", () => this.validateField(input));
      input.addEventListener("input", () => this.clearFieldError(input));
    });

    // Tour selection change for price update
    const tourInputs = this.form.querySelectorAll('input[name="tour"]');
    tourInputs.forEach((input) => {
      input.addEventListener("change", () => this.updatePriceEstimate());
    });

    // Guest count change for price update
    const guestsSelect = document.getElementById("guests");
    if (guestsSelect) {
      guestsSelect.addEventListener("change", () => this.updatePriceEstimate());
    }
  }

  /**
   * Setup form validation
   */
  setupFormValidation() {
    const requiredFields = this.form.querySelectorAll("[required]");
    requiredFields.forEach((field) => {
      field.addEventListener("invalid", (e) => {
        e.preventDefault();
        this.showFieldError(field, false, "This field is required");
      });
    });
  }

  /**
   * Setup price calculation display
   */
  setupPriceCalculation() {
    // Create price display if it doesn't exist
    let priceDisplay = document.getElementById("price-estimate");
    if (!priceDisplay) {
      priceDisplay = document.createElement("div");
      priceDisplay.id = "price-estimate";
      priceDisplay.className =
        "mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg";
      priceDisplay.innerHTML = `
                <h4 class="font-semibold text-amber-800 mb-2">Price Estimate</h4>
                <div id="price-breakdown" class="text-sm text-amber-700"></div>
            `;

      // Insert before submit button
      const submitContainer = this.submitBtn.closest(".pt-4");
      if (submitContainer) {
        submitContainer.insertBefore(priceDisplay, submitContainer.firstChild);
      }
    }

    this.updatePriceEstimate();
  }

  /**
   * Update price estimate
   */
  updatePriceEstimate() {
    const selectedTour = this.form.querySelector('input[name="tour"]:checked');
    const guestsSelect = document.getElementById("guests");
    const priceBreakdown = document.getElementById("price-breakdown");

    if (!selectedTour || !guestsSelect || !priceBreakdown) return;

    const tourName = selectedTour.value;
    const guestCount = parseInt(guestsSelect.value) || 2;
    const basePrice = this.config.tourPrices[tourName] || 0;

    // Calculate discount
    let discount = 0;
    if (guestCount >= 5) {
      discount = 0.15; // 15% group discount
    } else if (guestCount >= 3) {
      discount = 0.08; // 8% small group discount
    }

    const subtotal = basePrice * guestCount;
    const discountAmount = subtotal * discount;
    const total = subtotal - discountAmount;

    let breakdown = `
            <div class="flex justify-between">
                <span>${tourName.split("|")[0].trim()}</span>
                <span>$${basePrice.toFixed(2)} × ${guestCount}</span>
            </div>
            <div class="flex justify-between">
                <span>Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
            </div>
        `;

    if (discount > 0) {
      breakdown += `
                <div class="flex justify-between text-green-600">
                    <span>Group Discount (${(discount * 100).toFixed(
                      0,
                    )}%)</span>
                    <span>-$${discountAmount.toFixed(2)}</span>
                </div>
            `;
    }

    breakdown += `
            <div class="flex justify-between font-bold text-lg border-t border-amber-300 pt-2 mt-2">
                <span>Total</span>
                <span>$${total.toFixed(2)} USD</span>
            </div>
            <div class="text-xs mt-2 text-amber-600">
                * Final price confirmation upon booking approval
            </div>
        `;

    priceBreakdown.innerHTML = breakdown;
  }

  /**
   * Calculate booking total with same discount rules used in estimate UI.
   */
  calculateEstimatedTotal(tourName, guestCount) {
    const guests = Number(guestCount) || 1;
    const basePrice = this.config.tourPrices[tourName] || 0;

    let discount = 0;
    if (guests >= 5) {
      discount = 0.15;
    } else if (guests >= 3) {
      discount = 0.08;
    }

    const subtotal = basePrice * guests;
    return subtotal - subtotal * discount;
  }

  /**
   * Convert backend response into a UI-safe structure.
   */
  normalizeBookingResponse(response, bookingData) {
    const booking = response?.data || {};
    const total = this.calculateEstimatedTotal(
      bookingData.tour,
      bookingData.guests,
    );

    return {
      message:
        response?.message ||
        "Your booking request was sent successfully. Our team will confirm shortly.",
      booking_id: booking._id || booking.id || "Pending confirmation",
      details: {
        tour_title: booking.tour || bookingData.tour || "Selected tour",
        booking_date:
          booking.date ||
          bookingData.date ||
          new Date().toISOString().split("T")[0],
        guests: booking.guests || bookingData.guests || 1,
        total_price: `$${total.toFixed(2)} USD`,
      },
      next_steps: [
        "Our team will review your request and contact you by email.",
        "We will confirm availability and final details.",
        "You will receive payment and meeting instructions.",
      ],
    };
  }

  /**
   * Set minimum date to tomorrow
   */
  setMinDate() {
    const dateInput = document.getElementById("date");
    if (dateInput) {
      dateInput.min = this.config.minDate;
      dateInput.value = this.config.minDate; // Set default value
    }
  }

  /**
   * Get tomorrow's date in YYYY-MM-DD format
   */
  getTomorrowDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  }

  /**
   * Validate individual field
   */
  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = "";

    // Required field check
    if (field.hasAttribute("required") && !value) {
      isValid = false;
      errorMessage = "This field is required";
    } else if (value) {
      // Type-specific validation
      switch (field.type) {
        case "email":
          if (!validators.isValidEmail(value)) {
            isValid = false;
            errorMessage = "Please enter a valid email address";
          }
          break;
        case "tel":
          if (!validators.isValidPhoneInput(field)) {
            isValid = false;
            errorMessage =
              "Please enter a valid phone number for the selected country";
          }
          break;
        case "date":
          if (!validators.isValidFutureDate(value)) {
            isValid = false;
            errorMessage = "Please select a future date";
          }
          break;
      }

      // Custom validation rules
      if (field.id === "first_name" || field.id === "last_name") {
        if (value.length < 2) {
          isValid = false;
          errorMessage = "Name must be at least 2 characters";
        }
      }
    }

    this.showFieldError(field, isValid, errorMessage);
    return isValid;
  }

  /**
   * Show field error
   */
  showFieldError(field, isValid, message) {
    // Update field styling
    field.classList.toggle("border-red-500", !isValid);
    field.classList.toggle("border-green-500", isValid && field.value.trim());
    field.classList.toggle("border-stone-300", isValid && !field.value.trim());

    // Handle error message
    let errorElement = field.parentNode.querySelector(".field-error");

    if (!isValid && message) {
      if (!errorElement) {
        errorElement = document.createElement("div");
        errorElement.className =
          "field-error text-red-500 text-sm mt-1 flex items-center";
        errorElement.innerHTML = `
                    <svg class="w-4 h-4 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                    </svg>
                    <span class="error-text"></span>
                `;
        field.parentNode.appendChild(errorElement);
      }
      errorElement.querySelector(".error-text").textContent = message;
    } else if (errorElement) {
      errorElement.remove();
    }
  }

  /**
   * Clear field error
   */
  clearFieldError(field) {
    field.classList.remove("border-red-500");
    const errorElement = field.parentNode.querySelector(".field-error");
    if (errorElement) {
      errorElement.remove();
    }
  }

  /**
   * Collect form data
   */
  collectFormData() {
    const formData = new FormData(this.form);
    const data = {
      // Tour selection
      tour: formData.get("tour"),
      date: formData.get("date"),
      guests: parseInt(formData.get("guests")),

      // Personal information
      first_name: formData.get("first_name")?.trim(),
      last_name: formData.get("last_name")?.trim(),
      email: formData.get("email")?.trim().toLowerCase(),
      phone:
        validators.normalizePhoneInput(
          this.form.querySelector('[name="phone"]'),
        ) || "",

      // Experience and preferences
      experience: formData.get("experience"),
      message: formData.get("message")?.trim() || "",

      // Metadata
      submission_time: new Date().toISOString(),
      user_agent: navigator.userAgent,
      referrer: document.referrer,
      page_url: window.location.href,
      timestamp: Date.now(),
    };

    return data;
  }

  /**
   * Validate entire form
   */
  validateForm() {
    const requiredFields = this.form.querySelectorAll("[required]");
    let isFormValid = true;

    requiredFields.forEach((field) => {
      if (!this.validateField(field)) {
        isFormValid = false;
      }
    });

    return isFormValid;
  }

  /**
   * Handle form submission
   */
  async handleSubmit(e) {
    e.preventDefault();

    // Prevent double submission
    if (this.isSubmitting) {
      return;
    }

    // Validate form
    if (!this.validateForm()) {
      notifications.show(
        "Please fix the errors above before submitting",
        "error",
      );
      this.focusFirstError();
      return;
    }

    this.isSubmitting = true;
    this.setLoadingState(true);

    try {
      const bookingData = this.collectFormData();
      console.log("Submitting booking:", bookingData);

      const apiResponse = await apiService.createBooking(bookingData);

      if (apiResponse.success) {
        const normalizedResponse = this.normalizeBookingResponse(
          apiResponse,
          bookingData,
        );
        notifications.show(normalizedResponse.message, "success");
        this.handleBookingSuccess(normalizedResponse);
      } else {
        notifications.show(
          apiResponse.message || "Booking failed. Please try again.",
          "error",
        );
      }
    } catch (error) {
      console.error("Booking submission error:", error);
      notifications.show(
        "Unable to process your booking right now. Please try again or contact us directly at +51-982-373-883",
        "error",
      );
    } finally {
      this.isSubmitting = false;
      this.setLoadingState(false);
    }
  }

  /**
   * Handle successful booking
   */
  handleBookingSuccess(response) {
    // Reset form
    this.form.reset();
    this.setMinDate();
    this.updatePriceEstimate();

    // Clear all error states
    const fields = this.form.querySelectorAll("input, select, textarea");
    fields.forEach((field) => this.clearFieldError(field));

    // Show detailed success message
    this.showSuccessDetails(response);
  }

  /**
   * Show detailed success message
   */
  showSuccessDetails(response) {
    const detailsHtml = `
            <div class="bg-green-50 border border-green-200 rounded-lg p-6 mt-6">
                <div class="flex items-center mb-4">
                    <svg class="w-8 h-8 text-green-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    <div>
                        <h3 class="text-lg font-bold text-green-800">Booking Request Received</h3>
                        <p class="text-green-700">Booking ID: <strong>${
                          response.booking_id
                        }</strong></p>
                    </div>
                </div>
                
                <div class="bg-white rounded p-4 mb-4">
                    <h4 class="font-semibold text-gray-800 mb-2">Your Adventure Details:</h4>
                    <div class="text-sm text-gray-600 space-y-1">
                        <p><strong>Tour:</strong> ${
                          response.details.tour_title
                        }</p>
                        <p><strong>Date:</strong> ${
                          response.details.booking_date
                        }</p>
                        <p><strong>Guests:</strong> ${
                          response.details.guests
                        }</p>
                        <p><strong>Total:</strong> ${
                          response.details.total_price
                        }</p>
                    </div>
                </div>
                
                <div class="bg-blue-50 border border-blue-200 rounded p-4">
                    <h4 class="font-semibold text-blue-800 mb-2">Next Steps:</h4>
                    <ul class="text-sm text-blue-700 space-y-1">
                        ${response.next_steps
                          .map((step) => `<li>• ${step}</li>`)
                          .join("")}
                    </ul>
                </div>
            </div>
        `;

    // Insert after form
    const existingDetails = document.getElementById("booking-success-details");
    if (existingDetails) {
      existingDetails.remove();
    }

    const detailsDiv = document.createElement("div");
    detailsDiv.id = "booking-success-details";
    detailsDiv.innerHTML = detailsHtml;
    this.form.insertAdjacentElement("afterend", detailsDiv);

    // Scroll to success message
    detailsDiv.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /**
   * Focus first error field
   */
  focusFirstError() {
    const firstError = this.form.querySelector(".border-red-500");
    if (firstError) {
      firstError.focus();
      firstError.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  /**
   * Set loading state
   */
  setLoadingState(isLoading) {
    this.submitBtn.disabled = isLoading;
    this.btnText.style.display = isLoading ? "none" : "inline";
    this.btnLoading.style.display = isLoading ? "inline" : "none";

    // Add visual feedback
    if (isLoading) {
      this.submitBtn.classList.add("opacity-75", "cursor-not-allowed");
    } else {
      this.submitBtn.classList.remove("opacity-75", "cursor-not-allowed");
    }
  }

  /**
   * Reset form to initial state
   */
  reset() {
    this.form.reset();
    this.setMinDate();
    this.updatePriceEstimate();

    // Clear all errors
    const fields = this.form.querySelectorAll("input, select, textarea");
    fields.forEach((field) => {
      this.clearFieldError(field);
      field.classList.remove("border-green-500");
      field.classList.add("border-stone-300");
    });

    // Hide success details
    const successDetails = document.getElementById("booking-success-details");
    if (successDetails) {
      successDetails.remove();
    }

    this.isSubmitting = false;
    this.setLoadingState(false);
  }
}

// ✅ single export pattern
const bookingManager = new BookingManager();

export { BookingManager, bookingManager };
export default bookingManager;
