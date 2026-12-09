
const API_URL = "https://elio-ai-api.santahoho078.workers.dev/chat";

async function askElio(message) {
  if (!message.trim()) return "Please enter a message.";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
  return data.error || "HTTP error: " + response.status;
    }

    return data.reply || "No response received.";

  } catch (error) {
    console.error("Elio error:", error);
    return "Sorry! Elio is temporarily unavailable. Please try again.";
  }
}
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message) return;

  const userMessage = document.createElement("div");
  userMessage.className = "user-message";
  userMessage.textContent = message;
  chatMessages.appendChild(userMessage);

  chatInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking...";

  const loading = document.createElement("div");
  loading.className = "elio-message";
  loading.textContent = "Elio is thinking...";
  chatMessages.appendChild(loading);

  chatMessages.scrollTop = chatMessages.scrollHeight;

  const reply = await askElio(message);

  loading.textContent = reply;
  sendButton.disabled = false;
  sendButton.textContent = "Send";

  chatMessages.scrollTop = chatMessages.scrollHeight;
  chatInput.focus();
});
