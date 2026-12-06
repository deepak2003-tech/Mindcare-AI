const form = document.getElementById("journalForm");
const titleInput = document.getElementById("entryTitle");
const textInput = document.getElementById("entryText");
const charCount = document.getElementById("charCount");
const formMessage = document.getElementById("formMessage");
const entriesList = document.getElementById("entriesList");
const emptyMessage = document.getElementById("emptyMessage");
const totalEntries = document.getElementById("totalEntries");
const moodButtons = document.querySelectorAll(".mood");
const entryDate = document.getElementById("entryDate");

let selectedMood = "";
let entries = [];

function showMessage(message, success = false) {
  formMessage.textContent = message;
  formMessage.style.color = success ? "#498b65" : "#c35469";
}

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Check login before opening journal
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
    console.error("Login check error:", error);
    window.location.replace("login.html");
    return false;
  }
}

// Load entries from MongoDB
async function loadEntries() {
  try {
    const response = await fetch("/api/journals", {
      method: "GET",
      credentials: "same-origin"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load journals.");
    }

    entries = data.entries || [];
    renderEntries();

  } catch (error) {
    console.error("Load journals error:", error);
    showMessage(error.message, false);
  }
}

function renderEntries() {
  entriesList.replaceChildren();

  totalEntries.textContent =
    `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  emptyMessage.style.display = entries.length ? "none" : "block";

  entries.forEach(entry => {
    const card = document.createElement("article");
    card.className = "entry-card";

    const top = document.createElement("div");
    top.className = "entry-top";

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = entry.title;

    const date = document.createElement("p");
    date.className = "entry-meta";
    date.textContent = formatDate(entry.createdAt);

    details.append(title, date);

    const mood = document.createElement("span");
    mood.className = "entry-mood";
    mood.textContent = entry.mood;

    top.append(details, mood);

    const content = document.createElement("p");
    content.className = "entry-text";
    content.textContent = entry.content;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete entry";

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Are you sure you want to delete this entry?")) {
        return;
      }

      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";

      try {
        const response = await fetch(
          `/api/journals?id=${encodeURIComponent(entry._id)}`,
          {
            method: "DELETE",
            credentials: "same-origin"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to delete entry.");
        }

        showMessage("Journal deleted successfully! 💜", true);
        await loadEntries();

      } catch (error) {
        console.error("Delete journal error:", error);
        showMessage(error.message, false);
        deleteButton.disabled = false;
        deleteButton.textContent = "Delete entry";
      }
    });

    card.append(top, content, deleteButton);
    entriesList.appendChild(card);
  });
}

// Show today's date
if (entryDate) {
  entryDate.textContent = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Character counter
textInput.addEventListener("input", () => {
  charCount.textContent = textInput.value.length;
});

// Mood selection
moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedMood = button.dataset.mood;

    moodButtons.forEach(item => {
      item.classList.toggle("selected", item === button);
    });
  });
});

// Save journal to MongoDB
form.addEventListener("submit", async event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = textInput.value.trim();

  if (!title || !content) {
    showMessage("Please enter a title and your journal thoughts.");
    return;
  }

  if (!selectedMood) {
    showMessage("Please select your mood before saving.");
    return;
  }

  const submitButton = form.querySelector('[type="submit"]');

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
  }

  try {
    const response = await fetch("/api/journals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "same-origin",
      body: JSON.stringify({
        title,
        mood: selectedMood,
        content
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to save journal.");
    }

    form.reset();
    charCount.textContent = "0";
    selectedMood = "";

    moodButtons.forEach(button => {
      button.classList.remove("selected");
    });

    showMessage("Journal saved successfully! 💜", true);

    await loadEntries();

  } catch (error) {
    console.error("Save journal error:", error);
    showMessage(error.message || "Could not save journal.");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Save Journal";
    }
  }
});

// Start journal page
async function initializeJournal() {
  const loggedIn = await checkLogin();

  if (!loggedIn) return;

  await loadEntries();
}

initializeJournal();
