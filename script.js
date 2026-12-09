
const API_URL = "https://elio-ai-api.santahohoho078.workers.dev/chat";
const STORAGE_KEY = "elio_chat_history";

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");

const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menuButton");
const closeSidebar = document.getElementById("closeSidebar");
const overlay = document.querySelector(".sidebar-overlay");
const chatHistory = document.getElementById("chatHistory");

let sessions = [];
let activeSessionId = null;

try {
  sessions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
} catch (error) {
  sessions = [];
}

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

    const errorText = error.message || "";

    if (errorText.toLowerCase().includes("quota")) {
      return "Oops! I've reached my daily AI request limit. Please try again after my quota resets.";
    }

    return "Hmm, I'm having trouble connecting right now. Please try again later.";
  }
}

function saveSessions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.error("Could not save chat history:", error);
  }
}

function getActiveSession() {
  return sessions.find(s => s.id === activeSessionId);
}

function createSession() {
  const session = {
    id: Date.now().toString(),
    title: "New conversation",
    messages: []
  };

  sessions.unshift(session);
  activeSessionId = session.id;

  saveSessions();
  renderHistory();

  return session;
}

function addMessage(role, text) {
  const message = document.createElement("div");

  message.className =
    role === "user" ? "user-message" : "elio-message";

  message.textContent = text;
  chatMessages.appendChild(message);

  return message;
}

function renderMessages(session) {
  chatMessages.innerHTML = "";

  session.messages.forEach(message => {
    addMessage(message.role, message.text);
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderHistory() {
  if (!chatHistory) return;

  chatHistory.innerHTML = "";

  sessions.forEach(session => {
    const button = document.createElement("button");

    button.className = "history-item";
    button.textContent = session.title;
    button.type = "button";

    if (session.id === activeSessionId) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      activeSessionId = session.id;
      renderMessages(session);
      renderHistory();
      closeSideMenu();
    });

    chatHistory.appendChild(button);
  });
}

function startNewSession() {
  activeSessionId = null;

  chatMessages.innerHTML =
    '<div class="elio-message">Hello! I\'m Elio. What would you like to explore today?</div>';

  chatInput.value = "";

  renderHistory();
  closeSideMenu();
}

chatForm.addEventListener("submit", async event => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message) return;

  let session = getActiveSession();

  if (!session) {
    session = createSession();
    chatMessages.innerHTML = "";
  }

  session.messages.push({
    role: "user",
    text: message
  });

  if (session.messages.length === 1) {
    session.title =
      message.length > 28
        ? message.slice(0, 28) + "..."
        : message;
  }

  addMessage("user", message);

  saveSessions();
  renderHistory();

  chatInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking...";

  const loading = addMessage("elio", "Elio is thinking...");

  const reply = await askElio(message);

  loading.textContent = reply;

  session.messages.push({
    role: "elio",
    text: reply
  });

  saveSessions();
  renderHistory();

  sendButton.disabled = false;
  sendButton.textContent = "Send";

  chatMessages.scrollTop = chatMessages.scrollHeight;
  chatInput.focus();
});

// SIDEBAR CONTROLS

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

// NEW SESSION BUTTONS

document.getElementById("newChatButton")
  ?.addEventListener("click", startNewSession);

document.getElementById("topNewChat")
  ?.addEventListener("click", startNewSession);

// RESTORE LAST CONVERSATION

if (sessions.length > 0) {
  activeSessionId = sessions[0].id;
  renderMessages(sessions[0]);
}

renderHistory();
