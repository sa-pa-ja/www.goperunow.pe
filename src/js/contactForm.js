// js/contact-form.js
// ===================================
// CONTACT FORM HANDLER - FRONTEND
// Profesional handler para el formulario de contacto GoPeruNow
// ===================================
import { notifications } from "./notifications.js";
import { validators } from "./validators.js";

class ContactFormManager {
  constructor() {
    this.form = null;
    this.submitBtn = null;
    this.btnText = null;
    this.btnLoading = null;
    this.messageContainer = null;
    this.isSubmitting = false;
  }

  init() {
    this.form = document.getElementById("contactForm");
    this.submitBtn = document.getElementById("contact-submit-btn");
    this.btnText = document.getElementById("contact-btn-text");
    this.btnLoading = document.getElementById("contact-btn-loading");
    this.messageContainer = document.getElementById("contact-form-message");

    if (!this.form) return;

    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    const inputs = this.form.querySelectorAll("input, select, textarea");

    inputs.forEach((input) => {
      if (input.type === "tel") validators.enhancePhoneField(input);
      input.addEventListener("blur", () => this.validateField(input));
      input.addEventListener("input", () => this.clearFieldError(input));
    });
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = "";

    if (field.hasAttribute("required") && !value) {
      isValid = false;
      errorMessage = "Este campo es obligatorio";
    } else if (field.type === "email" && value) {
      isValid = validators.isValidEmail(value);
      if (!isValid)
        errorMessage = "Por favor ingresa una dirección de correo válida";
    } else if (field.type === "tel" && value) {
      isValid = validators.isValidPhoneInput(field);
      if (!isValid)
        errorMessage = "Ingresa un número válido para el país seleccionado.";
    }

    this.showFieldError(field, isValid, errorMessage);
    return isValid;
  }

  showFieldError(field, isValid, message) {
    field.classList.toggle("border-red-500", !isValid);
    field.classList.toggle("border-green-500", isValid && field.value.trim());
    field.classList.toggle("border-stone-300", isValid && !field.value.trim());

    let errorElement = field.parentNode.querySelector(".field-error");
    if (!isValid && message) {
      if (!errorElement) {
        errorElement = document.createElement("div");
        errorElement.className = "field-error text-red-500 text-sm mt-1";
        field.parentNode.appendChild(errorElement);
      }
      errorElement.textContent = message;
    } else if (errorElement) {
      errorElement.remove();
    }
  }

  clearFieldError(field) {
    field.classList.remove("border-red-500");
    const errorElement = field.parentNode.querySelector(".field-error");
    if (errorElement) errorElement.remove();
  }

  validateForm() {
    const requiredFields = this.form.querySelectorAll("[required]");
    let isFormValid = true;
    requiredFields.forEach((field) => {
      if (!this.validateField(field)) isFormValid = false;
    });
    return isFormValid;
  }

  collectFormData() {
    const formData = new FormData(this.form);
    const firstName = formData.get("first_name")?.trim() || "";
    const lastName = formData.get("last_name")?.trim() || "";
    const fullName = `${firstName} ${lastName}`.trim();

    return {
      name: fullName,
      first_name: firstName,
      last_name: lastName,
      email: formData.get("email")?.trim(),
      phone:
        validators.normalizePhoneInput(
          this.form.querySelector('[name="phone"]'),
        ) || "",
      subject: formData.get("subject"),
      message: formData.get("message")?.trim(),
    };
  }

  setLoadingState(isLoading) {
    this.submitBtn.disabled = isLoading;
    this.btnText.style.display = isLoading ? "none" : "inline";
    this.btnLoading.style.display = isLoading ? "inline" : "none";
  }

  showMessage(message, type = "success") {
    notifications.show(message, type);
    if (!this.messageContainer) return;

    this.messageContainer.style.display = "block";
    this.messageContainer.className =
      "p-4 rounded-lg text-center font-semibold transition-all duration-300 " +
      (type === "success"
        ? "bg-green-50 text-green-800 border border-green-200"
        : "bg-red-50 text-red-800 border border-red-200");
    this.messageContainer.textContent = message;
  }

  clearMessage() {
    if (!this.messageContainer) return;
    this.messageContainer.style.display = "none";
    this.messageContainer.textContent = "";
  }

  async handleSubmit(e) {
    e.preventDefault();
    if (this.isSubmitting) return;
    this.clearMessage();

    if (!this.validateForm()) {
      this.showMessage(
        "Por favor corrige los errores antes de enviar.",
        "error",
      );
      return;
    }

    this.isSubmitting = true;
    this.setLoadingState(true);

    // Simulate frontend-only contact success
    setTimeout(() => {
      this.showMessage(
        "✅ Message sent successfully! (Frontend-only demo)",
        "success",
      );
      this.form.reset();
      this.isSubmitting = false;
      this.setLoadingState(false);
    }, 500);
  }
}

const contactFormManager = new ContactFormManager();
export { contactFormManager };
export default contactFormManager;
