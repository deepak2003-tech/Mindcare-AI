// Show or hide password
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.target);

    if (!field) return;

    if (field.type === "password") {
      field.type = "text";
      button.textContent = "Hide";
    } else {
      field.type = "password";
      button.textContent = "Show";
    }
  });
});

// Display messages
function showMessage(message, success = false) {
  const element = document.getElementById("message");

  if (element) {
    element.textContent = message;
    element.style.color = success ? "#498b65" : "#d34b62";
  }
}

// Signup
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;
    const confirm = document.getElementById("confirmPassword")?.value;

    if (!name || !email || !password || !confirm) {
      showMessage("Please fill in all fields.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      showMessage("Password must contain 8–72 characters.");
      return;
    }

    if (password !== confirm) {
      showMessage("Passwords do not match.");
      return;
    }

    const submitButton = signupForm.querySelector('[type="submit"]');

    if (submitButton) submitButton.disabled = true;

    showMessage("Creating your account...", true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Signup failed.");
      }

      showMessage("Account created! Please log in.", true);

      signupForm.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1200);

    } catch (error) {
      showMessage(error.message || "Unable to create account.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    if (!email || !password) {
      showMessage("Please enter your email and password.");
      return;
    }

    const submitButton = loginForm.querySelector('[type="submit"]');

    if (submitButton) submitButton.disabled = true;

    showMessage("Logging in...", true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      showMessage("Login successful! Redirecting...", true);

      window.location.href = "dashboard.html";

    } catch (error) {
      showMessage(error.message || "Unable to log in.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
