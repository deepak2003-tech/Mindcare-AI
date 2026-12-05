const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userMessage");
const chatMessages = document.getElementById("chatMessages");
const clearButton = document.getElementById("clearChat");
const suggestionButtons = document.querySelectorAll(".suggestion");

let isSending = false;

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

  return row;
}

async function sendMessage(message) {
  const cleanMessage = message.trim();

  if (!cleanMessage || isSending) return;

  isSending = true;
  userInput.value = "";

  addMessage(cleanMessage, "user");

  const loadingMessage = addMessage(
    "MindCare AI is thinking... 💜",
    "bot"
  );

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

    if (typeof data.reply !== "string") {
      throw new Error("Invalid response from AI");
    }

    loadingMessage.remove();
    addMessage(data.reply, "bot");

  } catch (error) {
    loadingMessage.remove();

    addMessage(
      "Sorry, I couldn't connect right now. Please try again. 🌷",
      "bot"
    );

    console.error("Chat error:", error);

  } finally {
    isSending = false;
  }
}

chatForm.addEventListener("submit", function(event) {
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
