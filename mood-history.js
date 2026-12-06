
const moodDetails = {
  Happy: { emoji: "😊", color: "#f5bd58" },
  Calm: { emoji: "😌", color: "#75c9a5" },
  Okay: { emoji: "🙂", color: "#83a9e8" },
  Sad: { emoji: "😔", color: "#9b8bd5" },
  Stressed: { emoji: "😣", color: "#e895a5" }
};

async function checkLogin() {
  try {
    const response = await fetch("/api/auth/me", {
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

    return true;
  } catch (error) {
    document.getElementById("pageMessage").textContent =
      "Unable to verify your login. Please refresh the page.";
    return false;
  }
}

function updateMoodCounts(history) {
  const counts = {
    Happy: 0,
    Calm: 0,
    Okay: 0,
    Sad: 0,
    Stressed: 0
  };

  history.forEach(record => {
    if (Object.prototype.hasOwnProperty.call(counts, record.mood)) {
      counts[record.mood]++;
    }
  });

  document.getElementById("happyCount").textContent = counts.Happy;
  document.getElementById("calmCount").textContent = counts.Calm;
  document.getElementById("okayCount").textContent = counts.Okay;
  document.getElementById("sadCount").textContent = counts.Sad;
  document.getElementById("stressedCount").textContent = counts.Stressed;

  return counts;
}

function displayMoodChart(counts) {
  const chart = document.getElementById("moodChart");
  chart.textContent = "";

  const total = Object.values(counts).reduce(
    (sum, count) => sum + count, 0
  );

  Object.entries(counts).forEach(([mood, count]) => {
    const percentage = total ? (count / total) * 100 : 0;

    const row = document.createElement("div");
    row.className = "chart-row";

    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = `${moodDetails[mood].emoji} ${mood}`;

    const track = document.createElement("div");
    track.className = "chart-track";

    const fill = document.createElement("div");
    fill.className = "chart-fill";
    fill.style.width = `${percentage}%`;
    fill.style.backgroundColor = moodDetails[mood].color;

    track.appendChild(fill);

    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = count;

    row.append(label, track, value);
    chart.appendChild(row);
  });
}

function formatMoodDate(dateString) {
  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  const date = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function displayMoodHistory(history) {
  const container = document.getElementById("moodHistory");
  container.textContent = "";

  document.getElementById("recordCount").textContent =
    `${history.length} records`;

  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent =
      "🌷 No mood records yet. Start by recording today's mood on your dashboard.";
    container.appendChild(empty);
    return;
  }

  history.forEach(record => {
    const details = moodDetails[record.mood];

    if (!details) return;

    const item = document.createElement("div");
    item.className = "history-item";

    const left = document.createElement("div");
    left.className = "history-left";

    const emoji = document.createElement("div");
    emoji.className = "history-emoji";
    emoji.textContent = details.emoji;

    const info = document.createElement("div");

    const mood = document.createElement("div");
    mood.className = "history-mood";
    mood.textContent = record.mood;

    const date = document.createElement("div");
    date.className = "history-date";
    date.textContent = formatMoodDate(record.date);

    info.append(mood, date);
    left.append(emoji, info);

    const badge = document.createElement("span");
    badge.className = "history-badge";
    badge.textContent = "Recorded";

    item.append(left, badge);
    container.appendChild(item);
  });
}

async function loadMoodHistory() {
  const loggedIn = await checkLogin();

  if (!loggedIn) return;

  try {
    const response = await fetch("/api/moods", {
      method: "GET",
      credentials: "same-origin"
    });

    if (response.status === 401) {
      window.location.replace("login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load mood history.");
    }

    const data = await response.json();
    const history = Array.isArray(data.history) ? data.history : [];

    const counts = updateMoodCounts(history);

    displayMoodChart(counts);
    displayMoodHistory(history);

  } catch (error) {
    document.getElementById("pageMessage").textContent =
      "Unable to load your mood history. Please try again.";
  }
}

loadMoodHistory();
    
