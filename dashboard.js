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
    const response = await fetch("/api/journals", {
      credentials: "same-origin"
    });

    if (!response.ok) throw new Error("Unable to load journals.");

    const data = await response.json();
    entryCount.textContent = Array.isArray(data.entries)
      ? data.entries.length
      : 0;

  } catch (error) {
    console.error("Journal count error:", error);
    entryCount.textContent = "—";
  }
}

// Use local date instead of UTC date
function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Display selected mood
function displayMood(mood) {
  const moodButtons = document.querySelectorAll(".mood");
  const currentMood = document.getElementById("currentMood");
  const moodMessage = document.getElementById("moodMessage");

  const messages = {
    Happy: "That's lovely! Take a moment to appreciate what made you smile.",
    Calm: "Enjoy this peaceful moment. You deserve it.",
    Okay: "It's okay to have ordinary days. Be kind to yourself.",
    Sad: "It's okay to feel sad. Give yourself time and consider talking to someone you trust.",
    Stressed: "Take a slow breath. Try one small step at a time."
  };

  moodButtons.forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.mood === mood
    );
  });

  if (currentMood) currentMood.textContent = mood;
  if (moodMessage) moodMessage.textContent = messages[mood] || "";
}

// Load today's mood from MongoDB
async function loadMood() {
  try {
    const response = await fetch("/api/moods", {
      method: "GET",
      credentials: "same-origin"
    });

    if (!response.ok) {
      throw new Error("Unable to load mood history.");
    }

    const data = await response.json();
    const today = getLocalDate();

    const todayMood = (data.history || []).find(
      item => item.date === today
    );

    if (todayMood) {
      displayMood(todayMood.mood);
    }

  } catch (error) {
    console.error("Mood loading error:", error);
  }
}

// Save selected mood to MongoDB
async function saveMood(mood, button) {
  const moodMessage = document.getElementById("moodMessage");

  button.disabled = true;

  try {
    const response = await fetch("/api/moods", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "same-origin",
      body: JSON.stringify({
        mood: mood,
        date: getLocalDate()
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to save mood.");
    }

    displayMood(mood);

  } catch (error) {
    console.error("Mood save error:", error);

    if (moodMessage) {
      moodMessage.textContent = "Unable to save your mood. Please try again.";
    }

    alert(error.message);

  } finally {
    button.disabled = false;
  }
}

// Initialize dashboard
async function initializeDashboard() {
  const authenticated = await checkLogin();

  if (!authenticated) return;

  // Logout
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

        if (!response.ok) throw new Error("Logout failed");

        localStorage.removeItem("mindcareMood");
        window.location.replace("login.html");

      } catch (error) {
        logoutBtn.disabled = false;
        logoutBtn.textContent = "Logout";
        alert("Unable to log out. Please try again.");
      }
    });
  }

  // Today's date
  const todayDate = document.getElementById("todayDate");

  if (todayDate) {
    todayDate.textContent = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // Mood buttons
  const moodButtons = document.querySelectorAll(".mood");

  moodButtons.forEach(button => {
    button.addEventListener("click", () => {
      saveMood(button.dataset.mood, button);
    });
  });

  // Load dashboard information
  await Promise.all([
    loadJournalCount(),
    loadMood()
  ]);
}

initializeDashboard();
  
