/**
 * chat.js
 * ─────────────────────────────────────────────
 * Frontend chatbot UI logic using OOP.
 * Handles rendering messages, API calls, FAQ chips, and interactions.
 */

"use strict";

// ═══════════════════════════════════════════════════
// CLASS: TimeHelper
// Utility class for time formatting (OOP - Utility)
// ═══════════════════════════════════════════════════
class TimeHelper {
  /** Returns current time formatted as HH:MM AM/PM */
  static now() {
    return new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
}


// ═══════════════════════════════════════════════════
// CLASS: MessageRenderer
// Builds and injects message HTML into the DOM (OOP - View)
// ═══════════════════════════════════════════════════
class MessageRenderer {
  /**
   * @param {HTMLElement} container - The messages window element
   */
  constructor(container) {
    this._container = container; // Target DOM node for rendering
  }

  /**
   * Append a message bubble to the messages window.
   * @param {string} text     - Message content (supports HTML tags)
   * @param {'bot'|'user'} role - Who sent the message
   */
  append(text, role, onEdit) {
    const wrapper = document.createElement("div");
    wrapper.className = `message ${role}`;

    // Convert newline chars to <br> for HTML display
    const formatted = text.replace(/\n/g, "<br />");

    if (role === "bot") {
      // Bot layout: avatar + bubble column
      wrapper.innerHTML = `
        <div class="msg-avatar">R</div>
        <div class="bubble-col">
          <div class="bubble">${formatted}</div>
          <span class="msg-time">${TimeHelper.now()}</span>
        </div>
      `;
    } else {
      // User layout: bubble column + edit button
      wrapper.innerHTML = `
        <div class="bubble-col">
          <div class="bubble">${formatted}</div>
          <div class="user-msg-actions">
            <span class="msg-time">${TimeHelper.now()}</span>
            <button class="edit-btn" title="Edit message">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </button>
          </div>
        </div>
      `;

      // Attach edit handler
      if (typeof onEdit === "function") {
        wrapper.querySelector(".edit-btn").addEventListener("click", () => onEdit(text, wrapper));
      }
    }

    this._container.appendChild(wrapper);
    this._scrollToBottom();
    return wrapper;
  }

  /**
   * Render the welcome banner card at the top of the chat.
   */
  renderWelcome() {
    const banner = document.createElement("div");
    banner.className = "welcome-banner";
    banner.innerHTML = `
      <h2>👋 Hi there!</h2>
      <p>
        Your Registrar FAQ Assistant. I can help you with enrollment,
        document requests, graduation requirements, and more.<br />
        Pick a topic on the left, or type your question below!
      </p>
    `;
    this._container.appendChild(banner);

    // Add initial greeting from bot
    this.append(
      "Hello! 😊 What would you like to know about the Registrar's Office today?",
      "bot"
    );
  }

  /**
   * Append a date/topic divider line.
   * @param {string} label - Text to display in the divider
   */
  appendDivider(label) {
    const div = document.createElement("div");
    div.className = "divider";
    div.textContent = label;
    this._container.appendChild(div);
  }

  /** Scroll to the bottom of the messages window smoothly. */
  _scrollToBottom() {
    this._container.scrollTo({
      top: this._container.scrollHeight,
      behavior: "smooth",
    });
  }

  /** Clear all messages from the window. */
  clear() {
    this._container.innerHTML = "";
  }
}


// ═══════════════════════════════════════════════════
// CLASS: ApiClient
// Handles HTTP requests to the Python Flask backend (OOP - Service)
// ═══════════════════════════════════════════════════
class ApiClient {
  /**
   * Send a user message to the chatbot API.
   * @param {string} message - The user's input text
   * @returns {Promise<string>} - The bot's response text
   */
  async sendMessage(message) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    return data.response || "Sorry, I could not process that.";
  }

  /**
   * Fetch all FAQ entries for the sidebar chips.
   * @returns {Promise<Array<{question: string}>>}
   */
  async fetchFAQs() {
    const response = await fetch("/api/faqs");

    if (!response.ok) {
      throw new Error("Failed to load FAQs.");
    }

    const data = await response.json();
    return data.faqs || [];
  }
}


// ═══════════════════════════════════════════════════
// CLASS: TypingIndicator
// Controls the animated "Assistant is typing…" indicator (OOP - UI Component)
// ═══════════════════════════════════════════════════
class TypingIndicator {
  /**
   * @param {HTMLElement} el - The typing indicator DOM element
   */
  constructor(el) {
    this._el = el; // Reference to the typing indicator element
  }

  /** Show the typing dots animation. */
  show() {
    this._el.classList.add("visible");
    this._el.scrollIntoView({ behavior: "smooth" });
  }

  /** Hide the typing dots animation. */
  hide() {
    this._el.classList.remove("visible");
  }
}


// ═══════════════════════════════════════════════════
// CLASS: FAQSidebar
// Loads and renders quick-reply chips in the sidebar (OOP - UI Component)
// ═══════════════════════════════════════════════════
class FAQSidebar {
  /**
   * @param {HTMLElement} container   - The #faqChips element
   * @param {ApiClient}   apiClient   - Shared API client instance
   * @param {Function}    onSelect    - Callback when a chip is clicked
   */
  constructor(container, apiClient, onSelect) {
    this._container = container; // Sidebar chips container
    this._api       = apiClient; // API client for fetching FAQs
    this._onSelect  = onSelect;  // Callback for chip click
  }

  /** Fetch FAQs from backend and render chips. */
  async load() {
    try {
      const faqs = await this._api.fetchFAQs();
      this._render(faqs);
    } catch {
      this._container.innerHTML =
        `<p style="font-size:12px;color:var(--gray-300);padding:8px;">
           Could not load topics.
         </p>`;
    }
  }

  /**
   * Render a chip button for each FAQ entry.
   * @param {Array<{question: string}>} faqs
   */
  _render(faqs) {
    this._container.innerHTML = ""; // Clear skeleton loaders

    faqs.forEach(({ question }) => {
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.textContent = question;

      // Trigger the parent ChatApp's send flow on click
      btn.addEventListener("click", () => this._onSelect(question));

      this._container.appendChild(btn);
    });
  }
}


// ═══════════════════════════════════════════════════
// CLASS: ChatApp
// Top-level application controller (OOP - Controller / Orchestrator)
// ═══════════════════════════════════════════════════
class ChatApp {
  constructor() {
    // ── DOM References ────────────────────────────
    this._inputEl    = document.getElementById("userInput");
    this._sendBtn    = document.getElementById("sendBtn");
    this._clearBtn   = document.getElementById("clearBtn");
    this._msgWindow  = document.getElementById("messagesWindow");
    this._typingEl   = document.getElementById("typingIndicator");
    this._chipsEl    = document.getElementById("faqChips");

    // ── Instantiate sub-components (OOP - Composition) ──
    this._api      = new ApiClient();
    this._renderer = new MessageRenderer(this._msgWindow);
    this._typing   = new TypingIndicator(this._typingEl);
    this._sidebar  = new FAQSidebar(
      this._chipsEl,
      this._api,
      (question) => this._sendMessage(question) // Chip click sends FAQ question
    );

    this._isBusy = false; // Prevent double-sends while waiting for response
  }

  /** Initialize the app: render welcome, load FAQs, bind events. */
  init() {
    this._renderer.renderWelcome(); // Show welcome banner + greeting
    this._sidebar.load();           // Load FAQ chips into sidebar
    this._bindEvents();             // Attach all event listeners
  }

  /** Attach keyboard and click event listeners. */
  _bindEvents() {
    // Send on button click
    this._sendBtn.addEventListener("click", () =>
      this._sendMessage(this._inputEl.value)
    );

    // Send on Enter key; Shift+Enter = new line
    this._inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this._sendMessage(this._inputEl.value);
      }
    });

    // Auto-grow textarea height with content
    this._inputEl.addEventListener("input", () => {
      this._inputEl.style.height = "auto";
      this._inputEl.style.height = `${this._inputEl.scrollHeight}px`;
    });

    // Clear chat history
    this._clearBtn.addEventListener("click", () => this._clearChat());
  }

  /**
   * Core send flow:
   * 1. Validate input
   * 2. Display user bubble
   * 3. Show typing indicator
   * 4. Fetch bot response
   * 5. Display bot bubble
   *
   * @param {string} text - The message text to send
   */
  async _sendMessage(text) {
    const trimmed = text.trim();

    // Guard: skip if empty or already waiting
    if (!trimmed || this._isBusy) return;

    this._isBusy = true;
    this._setInputDisabled(true);

    // Step 1: Show the user's message (with edit callback)
    this._renderer.append(trimmed, "user", (originalText, msgEl) =>
      this._editMessage(originalText, msgEl)
    );
    this._clearInput();

    // Step 2: Show typing animation
    this._typing.show();

    try {
      // Step 3: Simulate a brief delay for realism (300–700ms)
      await this._delay(300 + Math.random() * 400);

      // Step 4: Get response from backend
      const reply = await this._api.sendMessage(trimmed);

      // Step 5: Hide typing, show bot reply
      this._typing.hide();
      this._renderer.append(reply, "bot");
    } catch {
      this._typing.hide();
      this._renderer.append(
        "⚠️ Sorry, I'm having trouble connecting. Please try again.",
        "bot"
      );
    } finally {
      this._isBusy = false;
      this._setInputDisabled(false);
      this._inputEl.focus(); // Return focus to input field
    }
  }

  /** Clear all messages and re-render the welcome screen. */
  _clearChat() {
    this._renderer.clear();
    this._renderer.renderWelcome();
  }

  /** Enable or disable input and send button. */
  _setInputDisabled(disabled) {
    this._inputEl.disabled = disabled;
    this._sendBtn.disabled = disabled;
  }

  /** Reset the input textarea to empty. */
  _clearInput() {
    this._inputEl.value = "";
    this._inputEl.style.height = "auto";
  }

  /**
   * Handle editing a previously sent user message.
   * Removes the message bubble and all subsequent messages,
   * then pre-fills the input with the original text.
   * @param {string}      originalText - The original message text
   * @param {HTMLElement} msgEl        - The message wrapper element to remove
   */
  _editMessage(originalText, msgEl) {
    if (this._isBusy) return;

    // Remove the message being edited and everything after it
    const allMessages = [...this._msgWindow.querySelectorAll(".message")];
    const idx = allMessages.indexOf(msgEl);
    if (idx !== -1) {
      allMessages.slice(idx).forEach((el) => el.remove());
    }

    // Pre-fill input with the original text for correction
    this._inputEl.value = originalText;
    this._inputEl.style.height = "auto";
    this._inputEl.style.height = `${this._inputEl.scrollHeight}px`;
    this._inputEl.focus();

    // Move cursor to end of text
    this._inputEl.selectionStart = this._inputEl.selectionEnd = originalText.length;
  }

  /**
   * Simple async delay helper.
   * @param {number} ms - Milliseconds to wait
   * @returns {Promise<void>}
   */
  _delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}


// ─────────────────────────────────────────────
// Bootstrap: Initialize app when DOM is ready
// ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const app = new ChatApp(); // Instantiate main app
  app.init();                // Start the application
});