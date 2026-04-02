// ===================================
// VALIDATORS UTILITY
// Form validation functions
// ===================================

import { parsePhoneNumberFromString } from "libphonenumber-js";

class Validators {
  constructor() {
    this.defaultCountry = "PE";
    this.maxPhoneDigits = 15;
    this.maxPhoneLength = 24;
    this.intlTelInputInstances = new WeakMap();
  }

  /**
   * Check if email is valid
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Check if phone number is valid
   */
  isValidPhone(phone, defaultCountry = this.defaultCountry) {
    const parsedPhone = this.parsePhone(phone, defaultCountry);
    return Boolean(parsedPhone && parsedPhone.isValid());
  }

  /**
   * Validate a phone field using intl-tel-input selected country when available.
   */
  isValidPhoneInput(input, defaultCountry = this.defaultCountry) {
    if (!input) {
      return false;
    }

    const normalizedPhone = this.normalizePhoneInput(input, defaultCountry);
    return this.isValidPhone(normalizedPhone, defaultCountry);
  }

  /**
   * Parse an international phone number safely.
   */
  parsePhone(phone, defaultCountry = this.defaultCountry) {
    const sanitizedPhone = this.sanitizePhoneInput(phone);

    if (!sanitizedPhone) {
      return null;
    }

    const parsedPhone = sanitizedPhone.startsWith("+")
      ? parsePhoneNumberFromString(sanitizedPhone)
      : parsePhoneNumberFromString(sanitizedPhone, defaultCountry);

    return parsedPhone || null;
  }

  /**
   * Normalize phone number to E.164 when valid.
   */
  normalizePhone(phone, defaultCountry = this.defaultCountry) {
    const parsedPhone = this.parsePhone(phone, defaultCountry);
    return parsedPhone && parsedPhone.isValid()
      ? parsedPhone.number
      : this.sanitizePhoneInput(phone);
  }

  /**
   * Normalize value from a specific input, using intl-tel-input instance if present.
   */
  normalizePhoneInput(input, defaultCountry = this.defaultCountry) {
    if (!input) {
      return "";
    }

    const intlInstance = this.intlTelInputInstances.get(input);
    if (intlInstance && typeof intlInstance.getNumber === "function") {
      const internationalNumber = intlInstance.getNumber();
      if (internationalNumber) {
        return this.normalizePhone(internationalNumber, defaultCountry);
      }
    }

    return this.normalizePhone(input.value, defaultCountry);
  }

  /**
   * Restrict characters and raw digit count while typing.
   */
  sanitizePhoneInput(phone) {
    if (!phone) {
      return "";
    }

    let result = "";
    let digitCount = 0;
    let hasPlus = false;

    for (const char of String(phone)) {
      if (/\d/.test(char)) {
        if (digitCount < this.maxPhoneDigits) {
          result += char;
          digitCount += 1;
        }
        continue;
      }

      if (char === "+" && !hasPlus && result.length === 0) {
        result += char;
        hasPlus = true;
        continue;
      }

      if (/[\s\-()]/.test(char) && digitCount < this.maxPhoneDigits) {
        result += char;
      }
    }

    return result
      .replace(/\s{2,}/g, " ")
      .trim()
      .slice(0, this.maxPhoneLength);
  }

  /**
   * Improve the UX of tel inputs with sanitization and formatting.
   */
  enhancePhoneField(input, options = {}) {
    if (!input || input.dataset.phoneEnhanced === "true") {
      return;
    }

    input.setAttribute("inputmode", "tel");
    input.setAttribute("autocomplete", "tel");
    input.setAttribute("maxlength", String(this.maxPhoneLength));

    // Find the label's example span (sibling label with id="phone-example")
    const labelSpan = input.id
      ? document.querySelector(`label[for="${input.id}"] #phone-example`)
      : null;

    const updateLabelExample = (exampleNumber) => {
      if (!labelSpan) return;
      labelSpan.textContent = exampleNumber ? `e.g. ${exampleNumber}` : "";
    };

    if (
      typeof window !== "undefined" &&
      typeof window.intlTelInput === "function"
    ) {
      const intlInstance = window.intlTelInput(input, {
        initialCountry: "us",
        preferredCountries: ["us", "gb", "ca", "au", "pe"],
        autoPlaceholder: "off",
        placeholderNumberType: "MOBILE",
        customPlaceholder: (exampleNumber) => {
          updateLabelExample(exampleNumber);
          return "";
        },
        separateDialCode: true,
        utilsScript: "/assets/vendor/intl-tel-input/js/utils.js",
      });
      this.intlTelInputInstances.set(input, intlInstance);

      input.addEventListener("countrychange", () => {
        if (input.value.trim()) {
          const normalizedValue = this.normalizePhoneInput(input);
          if (normalizedValue) {
            input.value = normalizedValue;
          }
        }
        // Update the label example for the newly selected country
        if (intlInstance.getSelectedCountryData) {
          const country = intlInstance.getSelectedCountryData();
          if (country && country.iso2 && window.intlTelInputUtils) {
            const example = window.intlTelInputUtils.getExampleNumber(
              country.iso2,
              false,
              window.intlTelInputUtils.numberType.MOBILE,
            );
            updateLabelExample(example);
          }
        }
      });
    }

    input.addEventListener("input", () => {
      const sanitizedValue = this.sanitizePhoneInput(input.value);
      if (sanitizedValue !== input.value) {
        input.value = sanitizedValue;
      }
    });

    input.addEventListener("blur", () => {
      const formattedValue = this.formatPhone(this.normalizePhoneInput(input));
      if (formattedValue) {
        input.value = formattedValue;
      }
    });

    input.dataset.phoneEnhanced = "true";
  }

  /**
   * Check if date is in the future
   */
  isValidFutureDate(dateString) {
    const selectedDate = new Date(dateString);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    return selectedDate >= tomorrow;
  }

  /**
   * Check if string has minimum length
   */
  hasMinLength(str, minLength) {
    return str.trim().length >= minLength;
  }

  /**
   * Check if string has maximum length
   */
  hasMaxLength(str, maxLength) {
    return str.trim().length <= maxLength;
  }

  /**
   * Check if value is within range
   */
  isInRange(value, min, max) {
    const num = parseInt(value);
    return num >= min && num <= max;
  }

  /**
   * Sanitize string input
   */
  sanitizeString(str) {
    return str.trim().replace(/[<>]/g, "");
  }

  /**
   * Format phone number
   */
  formatPhone(phone, defaultCountry = this.defaultCountry) {
    const parsedPhone = this.parsePhone(phone, defaultCountry);
    return parsedPhone && parsedPhone.isValid()
      ? parsedPhone.formatInternational()
      : this.sanitizePhoneInput(phone);
  }
}

export const validators = new Validators();
export default validators;
