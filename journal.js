const form = document.getElementById("journalForm");
const titleInput = document.getElementById("entryTitle");
const textInput = document.getElementById("entryText");
const charCount = document.getElementById("charCount");
const formMessage = document.getElementById("formMessage");
const entriesList = document.getElementById("entriesList");
const emptyMessage = document.getElementById("emptyMessage");
const totalEntries = document.getElementById("totalEntries");
const moodButtons = document.querySelectorAll(".mood");

let selectedMood = "";

function getEntries() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("mindcareEntries") || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem("mindcareEntries", JSON.stringify(entries));
}

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

document.getElementById("entryDate").textContent =
  new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

textInput.addEventListener("input", () => {
  charCount.textContent = textInput.value.length;
});

moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedMood = button.dataset.mood;

    moodButtons.forEach(item => {
      item.classList.toggle("selected", item === button);
    });
  });
});

function renderEntries() {
  const entries = getEntries();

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
    date.textContent = entry.date;

    details.append(title, date);

    const mood = document.createElement("span");
    mood.className = "entry-mood";
    mood.textContent = entry.mood;

    top.append(details, mood);

    const content = document.createElement("p");
    content.className = "entry-text";
    content.textContent = entry.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete entry";

    deleteButton.addEventListener("click", () => {
      if (!confirm("Are you sure you want to delete this entry?")) {
        return;
      }

      const updated = getEntries().filter(
        item => item.id !== entry.id
      );

      saveEntries(updated);
      renderEntries();
    });

    card.append(top, content, deleteButton);
    entriesList.appendChild(card);
  });
}

function showMessage(message, success) {
  formMessage.textContent = message;
  formMessage.style.color = success ? "#498b65" : "#c35469";
}

// Save journal to MongoDB
form.addEventListener("submit", async event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = textInput.value.trim();

  if (!title || !content) {
    showMessage("Please enter a title and your journal thoughts.", false);
    return;
  }

  if (!selectedMood) {
    showMessage("Please select your mood before saving.", false);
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

    // Keep a local display copy too
    const newEntry = {
      id: data.id,
      title,
      text: content,
      mood: selectedMood,
      date: new Date().toLocaleString("en-IN"),
      day: localDate()
    };

    const entries = getEntries();
    entries.unshift(newEntry);
    saveEntries(entries);

    form.reset();
    charCount.textContent = "0";
    selectedMood = "";

    moodButtons.forEach(button => {
      button.classList.remove("selected");
    });

    showMessage("Journal saved to MongoDB successfully! 💜", true);
    renderEntries();

  } catch (error) {
    console.error("Journal save error:", error);

    showMessage(
      error.message || "Could not connect to the database. Please try again.",
      false
    );

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Save Journal";
    }
  }
});

renderEntries();
