// Show or hide password
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.target);

    if (field.type === "password") {
      field.type = "text";
      button.textContent = "Hide";
    } else {
      field.type = "password";
      button.textContent = "Show";
    }
  });
});

// Sign up form validation
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", event => {
    event.preventDefault();

    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");

    if (password.length < 8) {
      message.textContent = "Password must contain at least 8 characters.";
      message.style.color = "#d34b62";
      return;
    }

    if (password !== confirm) {
      message.textContent = "Passwords do not match. Please try again.";
      message.style.color = "#d34b62";
      return;
    }

    message.textContent =
      "Form validated! Account creation will be enabled when we connect the secure backend.";
    message.style.color = "#498b65";
  });
}

// Login form validation
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    if (!email || !password) {
      message.textContent = "Please enter your email and password.";
      message.style.color = "#d34b62";
      return;
    }

    message.textContent =
      "Form validated! Secure login will be enabled after backend integration.";
    message.style.color = "#498b65";
  });
}