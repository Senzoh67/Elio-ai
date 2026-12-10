
const API_URL = "https://elio-ai-api.santahohoho078.workers.dev/chat";
const STORAGE_KEY = "elio_chat_history";

// ELEMENTS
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

// LOAD SAVED HISTORY
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  sessions = Array.isArray(saved) ? saved : [];
} catch (error) {
  sessions = [];
}

// AI CONNECTION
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

// SAVE HISTORY
function saveSessions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.error("Could not save chat history:", error);
  }
}

// ACTIVE SESSION
function getActiveSession() {
  return sessions.find(s => s.id === activeSessionId);
}

// CREATE SESSION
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

// COPY RESPONSE BUTTON
function addCopyButton(element, text) {
  const copyButton = document.createElement("button");

  copyButton.type = "button";
  copyButton.className = "copy-message";
  copyButton.textContent = "Copy";
  copyButton.setAttribute("aria-label", "Copy response");

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      copyButton.textContent = "Copied!";
      setTimeout(() => {
        copyButton.textContent = "Copy";
      }, 1500);
    } catch (error) {
      console.error("Copy failed:", error);
      copyButton.textContent = "Copy unavailable";
    }
  });

  element.appendChild(copyButton);
}

// ADD MESSAGE
function addMessage(role, text) {
  const message = document.createElement("div");

  message.className =
    role === "user" ? "user-message" : "elio-message";

  message.textContent = text;
  chatMessages.appendChild(message);

  if (role === "elio") {
    addCopyButton(message, text);
  }

  chatMessages.scrollTop = chatMessages.scrollHeight;

  return message;
}

// DISPLAY MESSAGES
function renderMessages(session) {
  chatMessages.innerHTML = "";

  session.messages.forEach(message => {
    addMessage(message.role, message.text);
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// RENDER SIDEBAR HISTORY
function renderHistory() {
  if (!chatHistory) return;

  chatHistory.innerHTML = "";

  if (sessions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-history";
    empty.textContent = "Your conversations will appear here.";
    chatHistory.appendChild(empty);
    return;
  }

  sessions.forEach(session => {
    const row = document.createElement("div");
    row.className = "history-row";

    const openButton = document.createElement("button");
    openButton.className = "history-item";
    openButton.textContent = session.title;
    openButton.type = "button";

    if (session.id === activeSessionId) {
      openButton.classList.add("active");
    }

    openButton.addEventListener("click", () => {
      activeSessionId = session.id;
      renderMessages(session);
      renderHistory();
      closeSideMenu();
    });

    // RENAME BUTTON
    const renameButton = document.createElement("button");
    renameButton.className = "history-action";
    renameButton.textContent = "✎";
    renameButton.type = "button";
    renameButton.setAttribute("aria-label", "Rename conversation");

    renameButton.addEventListener("click", event => {
      event.stopPropagation();

      const newTitle = prompt("Enter a new conversation name:", session.title);

      if (newTitle && newTitle.trim()) {
        session.title = newTitle.trim().slice(0, 50);
        saveSessions();
        renderHistory();
      }
    });

    // DELETE BUTTON
    const deleteButton = document.createElement("button");
    deleteButton.className = "history-action";
    deleteButton.textContent = "×";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete conversation");

    deleteButton.addEventListener("click", event => {
      event.stopPropagation();

      if (!confirm("Delete this conversation?")) return;

      sessions = sessions.filter(s => s.id !== session.id);

      if (activeSessionId === session.id) {
        activeSessionId = null;
        showWelcome();
      }

      saveSessions();
      renderHistory();
    });

    row.appendChild(openButton);
    row.appendChild(renameButton);
    row.appendChild(deleteButton);

    chatHistory.appendChild(row);
  });
}

// WELCOME SCREEN
function showWelcome() {
  chatMessages.innerHTML =
    '<div class="elio-message">Hello! I\'m Elio. What would you like to explore today?</div>';
}

// NEW SESSION
function startNewSession() {
  activeSessionId = null;

  showWelcome();
  chatInput.value = "";

  renderHistory();
  closeSideMenu();
}

// SEND MESSAGE
chatForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message || sendButton.disabled) return;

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

  const loading = addMessage("elio", "");

loading.innerHTML = `
  <span class="typing-indicator">
    <span></span>
    <span></span>
    <span></span>
  </span>
`;

  try {
    const reply = await askElio(message);

    loading.textContent = reply;
    addCopyButton(loading, reply);

    session.messages.push({
      role: "elio",
      text: reply
    });

    saveSessions();
    renderHistory();

  } catch (error) {
    console.error("Message error:", error);
    loading.textContent = "Something went wrong. Please try again.";
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "↑";

    chatMessages.scrollTop = chatMessages.scrollHeight;
    chatInput.focus();
  }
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
} else {
  showWelcome();
}

renderHistory();
                       
// Elio suggestion cards
document.querySelectorAll(".suggestion-card").forEach(card => {
  card.addEventListener("click", () => {
    const prompt = card.dataset.prompt;
    const input = document.querySelector("#chatInput");

    if (prompt && input) {
      input.value = prompt;
      input.focus();
    }
  });
});
      
