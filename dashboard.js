const moodButtons = document.querySelectorAll(".mood");
const moodMessage = document.getElementById("moodMessage");
const currentMood = document.getElementById("currentMood");
const entryCount = document.getElementById("entryCount");
const todayDate = document.getElementById("todayDate");

// Display today's date
todayDate.textContent = new Date().toLocaleDateString("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

// Load saved mood from this device
const today = new Date().toISOString().slice(0, 10);
const savedMood = JSON.parse(
  localStorage.getItem("mindcareMood") || "{}"
);

function selectMood(mood) {
  moodButtons.forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.mood === mood
    );
  });

  currentMood.textContent = mood;

  const messages = {
    Happy: "That's lovely! Take a moment to appreciate what made you smile.",
    Calm: "Enjoy this peaceful moment. You deserve it.",
    Okay: "It's okay to have ordinary days. Be kind to yourself.",
    Sad: "It's okay to feel sad. Give yourself time and consider talking to someone you trust.",
    Stressed: "Take a slow breath. Try one small step at a time."
  };

  moodMessage.textContent = messages[mood];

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

// Display locally saved journal entry count
const entries = JSON.parse(
  localStorage.getItem("mindcareEntries") || "[]"
);

entryCount.textContent = entries.length;