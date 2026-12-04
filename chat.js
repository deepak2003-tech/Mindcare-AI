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
  time.textContent = sender === "user" ? "You" : "MindCare Demo";

  bubble.append(paragraph, time);
  row.append(avatar, bubble);
  chatMessages.appendChild(row);

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getDemoReply(message) {
  const text = message.toLowerCase();

  // Crisis-related message: direct the user to real-world help.
  const crisisWords = [
    "kill myself",
    "suicide",
    "end my life",
    "hurt myself",
    "self harm",
    "self-harm"
  ];

  if (crisisWords.some(word => text.includes(word))) {
    return "I'm sorry you're facing something so painful. Your safety matters. Please reach out to someone you trust right now and tell them you may not be safe alone. If you might act on these thoughts or are in immediate danger, call India's emergency number 112 or go to the nearest emergency department. This demo chatbot cannot provide crisis support.";
  }

  if (
    text.includes("stress") ||
    text.includes("anxious") ||
    text.includes("worried")
  ) {
    return "It sounds like things may feel overwhelming right now. Try taking a slow, gentle breath. If you feel comfortable, what is one thing that has been weighing on your mind today?";
  }

  if (
    text.includes("sad") ||
    text.includes("lonely") ||
    text.includes("unhappy")
  ) {
    return "Thank you for sharing that with me. Feeling sad or lonely can be difficult. You don't have to judge yourself for feeling this way. Is there someone kind and trusted you could talk with today?";
  }

  if (
    text.includes("happy") ||
    text.includes("good day") ||
    text.includes("excited")
  ) {
    return "That's lovely to hear! 🌷 What was one moment today that made you feel happy? Taking time to notice good moments can be meaningful.";
  }

  if (
    text.includes("relax") ||
    text.includes("breathe") ||
    text.includes("calm")
  ) {
    return "Let's try a gentle pause. Relax your shoulders, breathe in slowly, and breathe out comfortably. Repeat a few times without forcing your breath. How do you feel after that?";
  }

  if (
    text.includes("thank")
  ) {
    return "You're welcome. Thank you for taking a moment to care for yourself. Remember, small steps matter. 💜";
  }

  return "Thank you for sharing that with me. It sounds important to you. Would you like to tell me a little more about how this has affected your day?";
}

function sendMessage(message) {
  const cleanMessage = message.trim();

  if (!cleanMessage) return;

  addMessage(cleanMessage, "user");
  userInput.value = "";

  // This is a scripted demo response, not a live AI model.
  const reply = getDemoReply(cleanMessage);

  setTimeout(() => {
    addMessage(reply, "bot");
  }, 500);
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
  if (!confirm("Clear this conversation from the screen?")) {
    return;
  }

  chatMessages.replaceChildren();

  addMessage(
    "Hello again! 🌷 This is your wellness space. What would you like to talk about?",
    "bot"
  );
});