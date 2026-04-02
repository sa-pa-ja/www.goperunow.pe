

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const messageBox = document.getElementById("form-message");
  const submitBtn = document.getElementById("submit-btn");
  const btnText = document.getElementById("btn-text");
  const btnLoading = document.getElementById("btn-loading");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    console.log("📝 Form submitted");

    submitBtn.disabled = true;
    btnText.style.display = "none";
    btnLoading.style.display = "inline";
    messageBox.style.display = "none";

    // Get radio button values
    const tourEl = form.querySelector('input[name="tour"]:checked');
    const experienceEl = form.querySelector('input[name="experience"]:checked');

    const payload = {
      tour: tourEl ? tourEl.value : "",
      experience: experienceEl ? experienceEl.value : "",
      date: form.date.value,
      guests: form.guests.value,
      first_name: form.first_name.value,
      last_name: form.last_name.value,
      email: form.email.value,
      phone: form.phone.value,
      message: form.message.value || "",
    };

    console.log("📤 Sending payload:", payload);

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("📥 Response:", data);

      messageBox.style.display = "block";
      // Simulate frontend-only booking success
      setTimeout(() => {
        messageBox.style.display = "block";
        messageBox.className =
          "p-4 mb-4 rounded-lg bg-green-100 text-green-700 border border-green-400";
        messageBox.textContent =
          " Booking sent successfully! (Frontend-only demo)";
        form.reset();
        submitBtn.disabled = false;
        btnText.style.display = "inline";
        btnLoading.style.display = "none";
      }, 500);
    } catch (err) {
