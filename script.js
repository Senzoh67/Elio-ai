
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
      throw new Error(data.error || "Request failed");
    }

    return data.reply || "No response received.";

  } catch (error) {
    console.error("Elio error:", error);
    return "Sorry! Elio is temporarily unavailable. Please try again.";
  }
}
