
// Check login session before displaying dashboard
async function checkLogin() {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "same-origin"
    });

    if (!response.ok) {
      window.location.replace("login.html");
      return false;
    }

    const data = await response.json();

    if (!data.loggedIn) {
      window.location.replace("login.html");
      return false;
    }

    const welcomeName = document.getElementById("userName");

    if (welcomeName) {
      welcomeName.textContent = data.user.name;
    }

    return true;

  } catch (error) {
    console.error("Session check failed:", error);
    window.location.replace("login.html");
    return false;
  }
}

// Load journal count from MongoDB
async function loadJournalCount() {
  const entryCount = document.getElementById("entryCount");

  if (!entryCount) return;

  try {
    entryCount.textContent = "...";

    const response = await fetch("/api/journals", {
      method: "GET",
      credentials: "same-origin"
    });

    if (!response.ok) {
      throw new Error("Unable to load journal count.");
    }

    const data = await response.json();
    const entries = Array.isArray(data.entries)
      ? data.entries
      : [];

    entryCount.textContent = entries.length;

  } catch (error) {
    console.error("Journal count error:", error);
    entryCount.textContent = "—";
  }
}

// Initialize dashboard
async function initializeDashboard() {
  const authenticated = await checkLogin();

  if (!authenticated) return;

  // Logout functionality
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = "Logging out...";

      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin"
        });

        if (!response.ok) {
          throw new Error("Logout failed");
        }

        localStorage.removeItem("mindcareMood");
        window.location.replace("login.html");

      } catch (error) {
        logoutBtn.disabled = false;
        logoutBtn.textContent = "Logout";
        alert("Unable to log out. Please try again.");
      }
    });
  }

  // Dashboard elements
  const moodButtons = document.querySelectorAll(".mood");
  const moodMessage = document.getElementById("moodMessage");
  const currentMood = document.getElementById("currentMood");
  const todayDate = document.getElementById("todayDate");

  // Display today's date
  if (todayDate) {
    todayDate.textContent = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // Load saved mood
  const today = new Date().toISOString().slice(0, 10);

  let savedMood = {};

  try {
    savedMood = JSON.parse(
      localStorage.getItem("mindcareMood") || "{}"
    );
  } catch (error) {
    savedMood = {};
  }

  function selectMood(mood) {
    moodButtons.forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.mood === mood
      );
    });

    if (currentMood) {
      currentMood.textContent = mood;
    }

    const messages = {
      Happy: "That's lovely! Take a moment to appreciate what made you smile.",
      Calm: "Enjoy this peaceful moment. You deserve it.",
      Okay: "It's okay to have ordinary days. Be kind to yourself.",
      Sad: "It's okay to feel sad. Give yourself time and consider talking to someone you trust.",
      Stressed: "Take a slow breath. Try one small step at a time."
    };

    if (moodMessage) {
      moodMessage.textContent = messages[mood] || "";
    }

    localStorage.setItem("mindcareMood", JSON.stringify({
      date: today,
      mood: mood
    }));
  }

  if (savedMood.date === today && savedMood.mood) {
    selectMood(savedMood.mood);
  }

  moodButtons.forEach(button => {
    button.addEventListener("click", () => {
      selectMood(button.dataset.mood);
    });
  });

  // Get actual journal count from MongoDB
  await loadJournalCount();
}

// Start dashboard
initializeDashboard();
      
