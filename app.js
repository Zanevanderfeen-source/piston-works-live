(() => {
  const form = document.getElementById("waitlist-form");
  const success = document.getElementById("waitlist-success");
  const errorEl = document.getElementById("form-error");
  if (!form || !success || !errorEl) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setInvalid(field, invalid) {
    if (!field) return;
    field.setAttribute("aria-invalid", invalid ? "true" : "false");
    field.classList.toggle("is-invalid", invalid);
  }

  function showError(message, field) {
    errorEl.hidden = false;
    errorEl.textContent = message;
    setInvalid(form.name, field === form.name);
    setInvalid(form.email, field === form.email);
    setInvalid(form.contact, field === form.contact);
    if (field) field.focus();
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = "";
    setInvalid(form.name, false);
    setInvalid(form.email, false);
    setInvalid(form.contact, false);
  }

  function validate(data) {
    if (!data.name) return { message: "Enter your name.", field: form.name };
    if (data.name.length < 2) return { message: "Name needs at least 2 characters.", field: form.name };
    if (!data.email) return { message: "Enter your email.", field: form.email };
    if (!emailPattern.test(data.email)) return { message: "Enter a valid email address.", field: form.email };
    if (data.contact && data.contact.length > 80) {
      return { message: "Instagram or phone is too long.", field: form.contact };
    }
    return null;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      contact: form.contact.value.trim(),
      company: form.company.value.trim(),
    };

    const problem = validate(payload);
    if (problem) {
      showError(problem.message, problem.field);
      return;
    }

    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Sending…";

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Could not join the list. Try again.");
      }
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch (error) {
      showError(error.message || "Could not join the list. Try again.");
      button.disabled = false;
      button.textContent = "Get on the list";
    }
  });
})();
