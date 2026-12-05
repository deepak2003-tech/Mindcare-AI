
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userMessage");
const chatMessages = document.getElementById("chatMessages");
const clearButton = document.getElementById("clearChat");
const suggestionButtons = document.querySelectorAll(".suggestion");

function addMessage(message, sender) {
  const row = document.createElement("div");
  row.className = "message " +
    (sender === "user" ? "user-message" : "bot-message");

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = sender === "user" ? "👤" : "💜";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = sender === "user" ? "You" : "MindCare AI";

  bubble.append(paragraph, time);
  row.append(avatar, bubble);
  chatMessages.appendChild(row);

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage(message) {
  const cleanMessage = message.trim();

  if (!cleanMessage) return;

  addMessage(cleanMessage, "user");
  userInput.value = "";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: cleanMessage
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI service unavailable");
    }

    addMessage(data.reply, "bot");

  } catch (error) {
    addMessage(
      "Sorry, I couldn't connect to the AI service. Please try again later.",
      "bot"
    );
    console.error(error);
  }
}

chatForm.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(userInput.value);
});

suggestionButtons.forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.textContent);
  });
});

clearButton.addEventListener("click", () => {
  if (!confirm("Clear this conversation?")) return;

  chatMessages.replaceChildren();

  addMessage(
    "Hello again! 🌷 How are you feeling today?",
    "bot"
  );
});
