document.addEventListener("DOMContentLoaded", () => {
  const widgetHTML = `
    <button class="ai-widget-btn" id="ai-toggle-btn" aria-label="Open AI Hair Stylist">
      ✨ Ask Chérie AI
    </button>
    <div class="ai-chat-window" id="ai-chat-window">
      <div class="ai-chat-header">
        <div>
          <strong style="display:block;font-size:0.95rem;">Chérie AI Stylist</strong>
          <span style="font-size:0.75rem;opacity:0.9;">Hair Styling & Order Concierge</span>
        </div>
        <button id="ai-close-btn" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer;">✕</button>
      </div>
      <div class="ai-chat-messages" id="ai-chat-messages">
        <div class="chat-msg bot">Bonjour! Looking for a claw clip for thick hair, bridal pins, or shipping info? Ask me anything!</div>
      </div>
      <form class="ai-chat-form" id="ai-chat-form">
        <input type="text" id="ai-chat-input" placeholder="Ask about hair styling..." required>
        <button type="submit">Send</button>
      </form>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", widgetHTML);

  const toggleBtn = document.getElementById("ai-toggle-btn");
  const closeBtn = document.getElementById("ai-close-btn");
  const chatWindow = document.getElementById("ai-chat-window");
  const chatForm = document.getElementById("ai-chat-form");
  const chatInput = document.getElementById("ai-chat-input");
  const messagesBox = document.getElementById("ai-chat-messages");

  toggleBtn.addEventListener("click", () => chatWindow.classList.toggle("open"));
  closeBtn.addEventListener("click", () => chatWindow.classList.remove("open"));

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userText = chatInput.value.trim();
    if (!userText) return;

    messagesBox.insertAdjacentHTML("beforeend", `<div class="chat-msg user">${userText}</div>`);
    chatInput.value = "";
    messagesBox.scrollTop = messagesBox.scrollHeight;

    const typingId = "typing-" + Date.now();
    messagesBox.insertAdjacentHTML("beforeend", `<div class="chat-msg bot" id="${typingId}">Styling a response...</div>`);

    try {
      const res = await fetch(CHERIE_CONFIG.AI_ASSISTANT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          products: typeof store !== "undefined" ? store.products : []
        })
      });
      const data = await res.json();
      document.getElementById(typingId).textContent = data.reply || "I'd love to help you pick the perfect piece!";
    } catch (err) {
      document.getElementById(typingId).textContent = "Our Étoile Pearl Claw Clip and Mulberry Silk Scrunchies are our top bestsellers!";
    }
    messagesBox.scrollTop = messagesBox.scrollHeight;
  });
});
