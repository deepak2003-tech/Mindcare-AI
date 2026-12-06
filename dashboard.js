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
    // Update weekly mood insights
    renderWeeklyInsights(data.history || []);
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
// WEEKLY MOOD INSIGHTS
function renderWeeklyInsights(history) {
  const checkinsElement = document.getElementById("weeklyCheckins");
  const topMoodElement = document.getElementById("weeklyTopMood");
  const chartElement = document.getElementById("weeklyMoodChart");
  const messageElement = document.getElementById("weeklyMessage");

  if (!checkinsElement || !topMoodElement || !chartElement || !messageElement) {
    return;
  }

  const moodDetails = {
    Happy: { emoji: "😊", color: "#f4b942" },
    Calm: { emoji: "😌", color: "#63b7a5" },
    Okay: { emoji: "🙂", color: "#8c78c8" },
    Sad: { emoji: "😢", color: "#6b9ed6" },
    Stressed: { emoji: "😣", color: "#e58b91" }
  };

  // Generate the last 7 local calendar dates
  const dates = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    dates.push({
      date: `${year}-${month}-${day}`,
      label: date.toLocaleDateString("en-IN", { weekday: "short" })
    });
  }

  // Keep only records from the last 7 days
  const weeklyRecords = (Array.isArray(history) ? history : []).filter(
    item => dates.some(day => day.date === item.date)
  );

  checkinsElement.textContent = weeklyRecords.length;

  // Count each mood
  const moodCounts = {
    Happy: 0,
    Calm: 0,
    Okay: 0,
    Sad: 0,
    Stressed: 0
  };

  weeklyRecords.forEach(item => {
    if (Object.prototype.hasOwnProperty.call(moodCounts, item.mood)) {
      moodCounts[item.mood]++;
    }
  });

  // Find the most frequent mood
  const topMood = Object.keys(moodCounts).reduce((best, mood) => {
    return moodCounts[mood] > moodCounts[best] ? mood : best;
  }, "Happy");

  if (weeklyRecords.length === 0) {
    topMoodElement.textContent = "—";
    messageElement.textContent =
      "No mood check-ins this week yet. Take a moment to check in with yourself. 💜";
  } else {
    topMoodElement.textContent = topMood;

    const messages = {
      Happy: "You've recorded Happy most often this week. Celebrate the little moments that bring you joy! 💛",
      Calm: "Calm has been your most frequent mood. Keep making space for peaceful moments. 🌿",
      Okay: "Okay has been your most frequent mood. Remember, ordinary days are valuable too. 💜",
      Sad: "Sad has been your most frequent mood. Be gentle with yourself and consider reaching out to someone you trust. 💙",
      Stressed: "Stressed has been your most frequent mood. Take small breaks and give yourself time to rest. 🌷"
    };

    messageElement.textContent = messages[topMood];
  }

  // Display the seven-day mood chart
  chartElement.replaceChildren();

  dates.forEach(day => {
    const record = weeklyRecords.find(item => item.date === day.date);
    const details = record ? moodDetails[record.mood] : null;

    const row = document.createElement("div");
    row.className = "weekly-day";

    const label = document.createElement("span");
    label.className = "weekly-day-label";
    label.textContent = day.label;

    const track = document.createElement("div");
    track.className = "weekly-track";

    const fill = document.createElement("div");
    fill.className = "weekly-fill";
    fill.style.width = record && details ? "100%" : "0%";
    fill.style.backgroundColor = details ? details.color : "transparent";

    track.appendChild(fill);

    const value = document.createElement("span");
    value.className = "weekly-day-value";
    value.textContent = details ? details.emoji : "—";
    value.title = record ? record.mood : "No check-in";

    row.append(label, track, value);
    chartElement.appendChild(row);
  });
}

// AI-POWERED MOOD ANALYSIS
async function analyzeMood() {
  const button = document.getElementById("analyzeMoodBtn");
  const loading = document.getElementById("analysisLoading");
  const errorBox = document.getElementById("analysisError");
  const resultBox = document.getElementById("moodAnalysisResult");
  const content = document.getElementById("analysisContent");

  if (!button || !loading || !errorBox || !resultBox || !content) {
    return;
  }

  button.disabled = true;
  button.textContent = "Analyzing...";
  loading.hidden = false;
  errorBox.hidden = true;
  resultBox.hidden = true;

  try {
    const response = await fetch("/api/mood-analysis", {
      method: "POST",
      credentials: "same-origin"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to analyze moods.");
    }

    // Display AI response safely as plain text
    content.textContent = data.analysis;
    resultBox.hidden = false;

  } catch (error) {
    console.error("AI mood analysis error:", error);
    errorBox.textContent = error.message;
    errorBox.hidden = false;

  } finally {
    loading.hidden = true;
    button.disabled = false;
    button.textContent = "✨ Analyze My Mood";
  }
}

// Connect the analysis button
const analyzeButton = document.getElementById("analyzeMoodBtn");

if (analyzeButton) {
  analyzeButton.addEventListener("click", analyzeMood);
                                      }
  
initializeDashboard();
  
