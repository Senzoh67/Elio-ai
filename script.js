
const API_URL = "https://elio-ai-api.santahohoho078.workers.dev/chat";

async function askElio(message) {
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
      throw new Error(data.error || "HTTP error: " + response.status);
    }

    return data.reply || "No response received.";

  } catch (error) {
    console.error("Elio error:", error);
    return "DEBUG ERROR: " + error.message;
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

  const reply = await askElio(message);

  loading.textContent = reply;
  sendButton.disabled = false;
  sendButton.textContent = "Send";

  chatMessages.scrollTop = chatMessages.scrollHeight;
  chatInput.focus();
});
// SIDEBAR CONTROLS
const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menuButton");
const closeSidebar = document.getElementById("closeSidebar");
const overlay = document.querySelector(".sidebar-overlay");

function openSidebar() {
  sidebar?.classList.add("open");
  overlay?.classList.add("show");
}

function closeSideMenu() {
  sidebar?.classList.remove("open");
  overlay?.classList.remove("show");
}

menuButton?.addEventListener("click", openSidebar);
closeSidebar?.addEventListener("click", closeSideMenu);
overlay?.addEventListener("click", closeSideMenu);

// NEW SESSION
function startNewSession() {
  const messages = document.getElementById("chatMessages");
  const input = document.getElementById("chatInput");

  if (messages) {
    messages.innerHTML =
      '<div class="elio-message">Hello! I\'m Elio. What would you like to explore today?</div>';
  }

  if (input) input.value = "";

  closeSideMenu();
}

document.getElementById("newChatButton")
  ?.addEventListener("click", startNewSession);

document.getElementById("topNewChat")
  ?.addEventListener("click", startNewSession);
