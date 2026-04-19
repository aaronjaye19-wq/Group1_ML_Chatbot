/**
 * chat.js
 * ─────────────────────────────────────────────
 * Frontend chatbot UI logic using OOP.
 * Handles rendering messages, API calls, FAQ chips, and interactions.
 */
"use strict"; // ═══════════════════════════════════════════════════
// CLASS: TimeHelper
// Utility class for time formatting (OOP - Utility)
// ═══════════════════════════════════════════════════

function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _nonIterableSpread(); }

function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance"); }

function _iterableToArray(iter) { if (Symbol.iterator in Object(iter) || Object.prototype.toString.call(iter) === "[object Arguments]") return Array.from(iter); }

function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = new Array(arr.length); i < arr.length; i++) { arr2[i] = arr[i]; } return arr2; } }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } }

function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); return Constructor; }

var TimeHelper =
/*#__PURE__*/
function () {
  function TimeHelper() {
    _classCallCheck(this, TimeHelper);
  }

  _createClass(TimeHelper, null, [{
    key: "now",

    /** Returns current time formatted as HH:MM AM/PM */
    value: function now() {
      return new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    }
  }]);

  return TimeHelper;
}(); // ═══════════════════════════════════════════════════
// CLASS: MessageRenderer
// Builds and injects message HTML into the DOM (OOP - View)
// ═══════════════════════════════════════════════════


var MessageRenderer =
/*#__PURE__*/
function () {
  /**
   * @param {HTMLElement} container - The messages window element
   */
  function MessageRenderer(container) {
    _classCallCheck(this, MessageRenderer);

    this._container = container; // Target DOM node for rendering
  }
  /**
   * Append a message bubble to the messages window.
   * @param {string} text     - Message content (supports HTML tags)
   * @param {'bot'|'user'} role - Who sent the message
   */


  _createClass(MessageRenderer, [{
    key: "append",
    value: function append(text, role, onEdit) {
      var wrapper = document.createElement("div");
      wrapper.className = "message ".concat(role); // Convert newline chars to <br> for HTML display

      var formatted = text.replace(/\n/g, "<br />");

      if (role === "bot") {
        // Bot layout: avatar + bubble column
        wrapper.innerHTML = "\n        <div class=\"msg-avatar\">R</div>\n        <div class=\"bubble-col\">\n          <div class=\"bubble\">".concat(formatted, "</div>\n          <span class=\"msg-time\">").concat(TimeHelper.now(), "</span>\n        </div>\n      ");
      } else {
        // User layout: bubble column + edit button
        wrapper.innerHTML = "\n        <div class=\"bubble-col\">\n          <div class=\"bubble\">".concat(formatted, "</div>\n          <div class=\"user-msg-actions\">\n            <span class=\"msg-time\">").concat(TimeHelper.now(), "</span>\n            <button class=\"edit-btn\" title=\"Edit message\">\n              <svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n                <path d=\"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7\"/>\n                <path d=\"M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z\"/>\n              </svg>\n              Edit\n            </button>\n          </div>\n        </div>\n      "); // Attach edit handler

        if (typeof onEdit === "function") {
          wrapper.querySelector(".edit-btn").addEventListener("click", function () {
            return onEdit(text, wrapper);
          });
        }
      }

      this._container.appendChild(wrapper);

      this._scrollToBottom();

      return wrapper;
    }
    /**
     * Render the welcome banner card at the top of the chat.
     */

  }, {
    key: "renderWelcome",
    value: function renderWelcome() {
      var banner = document.createElement("div");
      banner.className = "welcome-banner";
      banner.innerHTML = "\n      <h2>\uD83D\uDC4B Hi there!</h2>\n      <p>\n        Your Registrar FAQ Assistant. I can help you with enrollment,\n        document requests, graduation requirements, and more.<br />\n        Pick a topic on the left, or type your question below!\n      </p>\n    ";

      this._container.appendChild(banner); // Add initial greeting from bot


      this.append("Hello! 😊 What would you like to know about the Registrar's Office today?", "bot");
    }
    /**
     * Append a date/topic divider line.
     * @param {string} label - Text to display in the divider
     */

  }, {
    key: "appendDivider",
    value: function appendDivider(label) {
      var div = document.createElement("div");
      div.className = "divider";
      div.textContent = label;

      this._container.appendChild(div);
    }
    /** Scroll to the bottom of the messages window smoothly. */

  }, {
    key: "_scrollToBottom",
    value: function _scrollToBottom() {
      this._container.scrollTo({
        top: this._container.scrollHeight,
        behavior: "smooth"
      });
    }
    /** Clear all messages from the window. */

  }, {
    key: "clear",
    value: function clear() {
      this._container.innerHTML = "";
    }
  }]);

  return MessageRenderer;
}(); // ═══════════════════════════════════════════════════
// CLASS: ApiClient
// Handles HTTP requests to the Python Flask backend (OOP - Service)
// ═══════════════════════════════════════════════════


var ApiClient =
/*#__PURE__*/
function () {
  function ApiClient() {
    _classCallCheck(this, ApiClient);
  }

  _createClass(ApiClient, [{
    key: "sendMessage",

    /**
     * Send a user message to the chatbot API.
     * @param {string} message - The user's input text
     * @returns {Promise<string>} - The bot's response text
     */
    value: function sendMessage(message) {
      var response, data;
      return regeneratorRuntime.async(function sendMessage$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.next = 2;
              return regeneratorRuntime.awrap(fetch("/api/chat", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({
                  message: message
                })
              }));

            case 2:
              response = _context.sent;

              if (response.ok) {
                _context.next = 5;
                break;
              }

              throw new Error("Server error: ".concat(response.status));

            case 5:
              _context.next = 7;
              return regeneratorRuntime.awrap(response.json());

            case 7:
              data = _context.sent;
              return _context.abrupt("return", data.response || "Sorry, I could not process that.");

            case 9:
            case "end":
              return _context.stop();
          }
        }
      });
    }
    /**
     * Fetch all FAQ entries for the sidebar chips.
     * @returns {Promise<Array<{question: string}>>}
     */

  }, {
    key: "fetchFAQs",
    value: function fetchFAQs() {
      var response, data;
      return regeneratorRuntime.async(function fetchFAQs$(_context2) {
        while (1) {
          switch (_context2.prev = _context2.next) {
            case 0:
              _context2.next = 2;
              return regeneratorRuntime.awrap(fetch("/api/faqs"));

            case 2:
              response = _context2.sent;

              if (response.ok) {
                _context2.next = 5;
                break;
              }

              throw new Error("Failed to load FAQs.");

            case 5:
              _context2.next = 7;
              return regeneratorRuntime.awrap(response.json());

            case 7:
              data = _context2.sent;
              return _context2.abrupt("return", data.faqs || []);

            case 9:
            case "end":
              return _context2.stop();
          }
        }
      });
    }
  }]);

  return ApiClient;
}(); // ═══════════════════════════════════════════════════
// CLASS: TypingIndicator
// Controls the animated "Assistant is typing…" indicator (OOP - UI Component)
// ═══════════════════════════════════════════════════


var TypingIndicator =
/*#__PURE__*/
function () {
  /**
   * @param {HTMLElement} el - The typing indicator DOM element
   */
  function TypingIndicator(el) {
    _classCallCheck(this, TypingIndicator);

    this._el = el; // Reference to the typing indicator element
  }
  /** Show the typing dots animation. */


  _createClass(TypingIndicator, [{
    key: "show",
    value: function show() {
      this._el.classList.add("visible");

      this._el.scrollIntoView({
        behavior: "smooth"
      });
    }
    /** Hide the typing dots animation. */

  }, {
    key: "hide",
    value: function hide() {
      this._el.classList.remove("visible");
    }
  }]);

  return TypingIndicator;
}(); // ═══════════════════════════════════════════════════
// CLASS: FAQSidebar
// Loads and renders quick-reply chips in the sidebar (OOP - UI Component)
// ═══════════════════════════════════════════════════


var FAQSidebar =
/*#__PURE__*/
function () {
  /**
   * @param {HTMLElement} container   - The #faqChips element
   * @param {ApiClient}   apiClient   - Shared API client instance
   * @param {Function}    onSelect    - Callback when a chip is clicked
   */
  function FAQSidebar(container, apiClient, onSelect) {
    _classCallCheck(this, FAQSidebar);

    this._container = container; // Sidebar chips container

    this._api = apiClient; // API client for fetching FAQs

    this._onSelect = onSelect; // Callback for chip click
  }
  /** Fetch FAQs from backend and render chips. */


  _createClass(FAQSidebar, [{
    key: "load",
    value: function load() {
      var faqs;
      return regeneratorRuntime.async(function load$(_context3) {
        while (1) {
          switch (_context3.prev = _context3.next) {
            case 0:
              _context3.prev = 0;
              _context3.next = 3;
              return regeneratorRuntime.awrap(this._api.fetchFAQs());

            case 3:
              faqs = _context3.sent;

              this._render(faqs);

              _context3.next = 10;
              break;

            case 7:
              _context3.prev = 7;
              _context3.t0 = _context3["catch"](0);
              this._container.innerHTML = "<p style=\"font-size:12px;color:var(--gray-300);padding:8px;\">\n           Could not load topics.\n         </p>";

            case 10:
            case "end":
              return _context3.stop();
          }
        }
      }, null, this, [[0, 7]]);
    }
    /**
     * Render a chip button for each FAQ entry.
     * @param {Array<{question: string}>} faqs
     */

  }, {
    key: "_render",
    value: function _render(faqs) {
      var _this = this;

      this._container.innerHTML = ""; // Clear skeleton loaders

      faqs.forEach(function (_ref) {
        var question = _ref.question;
        var btn = document.createElement("button");
        btn.className = "chip";
        btn.textContent = question; // Trigger the parent ChatApp's send flow on click

        btn.addEventListener("click", function () {
          return _this._onSelect(question);
        });

        _this._container.appendChild(btn);
      });
    }
  }]);

  return FAQSidebar;
}(); // ═══════════════════════════════════════════════════
// CLASS: ChatApp
// Top-level application controller (OOP - Controller / Orchestrator)
// ═══════════════════════════════════════════════════


var ChatApp =
/*#__PURE__*/
function () {
  function ChatApp() {
    var _this2 = this;

    _classCallCheck(this, ChatApp);

    // ── DOM References ────────────────────────────
    this._inputEl = document.getElementById("userInput");
    this._sendBtn = document.getElementById("sendBtn");
    this._clearBtn = document.getElementById("clearBtn");
    this._msgWindow = document.getElementById("messagesWindow");
    this._typingEl = document.getElementById("typingIndicator");
    this._chipsEl = document.getElementById("faqChips"); // ── Instantiate sub-components (OOP - Composition) ──

    this._api = new ApiClient();
    this._renderer = new MessageRenderer(this._msgWindow);
    this._typing = new TypingIndicator(this._typingEl);
    this._sidebar = new FAQSidebar(this._chipsEl, this._api, function (question) {
      return _this2._sendMessage(question);
    } // Chip click sends FAQ question
    );
    this._isBusy = false; // Prevent double-sends while waiting for response
  }
  /** Initialize the app: render welcome, load FAQs, bind events. */


  _createClass(ChatApp, [{
    key: "init",
    value: function init() {
      this._renderer.renderWelcome(); // Show welcome banner + greeting


      this._sidebar.load(); // Load FAQ chips into sidebar


      this._bindEvents(); // Attach all event listeners

    }
    /** Attach keyboard and click event listeners. */

  }, {
    key: "_bindEvents",
    value: function _bindEvents() {
      var _this3 = this;

      // Send on button click
      this._sendBtn.addEventListener("click", function () {
        return _this3._sendMessage(_this3._inputEl.value);
      }); // Send on Enter key; Shift+Enter = new line


      this._inputEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();

          _this3._sendMessage(_this3._inputEl.value);
        }
      }); // Auto-grow textarea height with content


      this._inputEl.addEventListener("input", function () {
        _this3._inputEl.style.height = "auto";
        _this3._inputEl.style.height = "".concat(_this3._inputEl.scrollHeight, "px");
      }); // Clear chat history


      this._clearBtn.addEventListener("click", function () {
        return _this3._clearChat();
      });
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

  }, {
    key: "_sendMessage",
    value: function _sendMessage(text) {
      var _this4 = this;

      var trimmed, reply;
      return regeneratorRuntime.async(function _sendMessage$(_context4) {
        while (1) {
          switch (_context4.prev = _context4.next) {
            case 0:
              trimmed = text.trim(); // Guard: skip if empty or already waiting

              if (!(!trimmed || this._isBusy)) {
                _context4.next = 3;
                break;
              }

              return _context4.abrupt("return");

            case 3:
              this._isBusy = true;

              this._setInputDisabled(true); // Step 1: Show the user's message (with edit callback)


              this._renderer.append(trimmed, "user", function (originalText, msgEl) {
                return _this4._editMessage(originalText, msgEl);
              });

              this._clearInput(); // Step 2: Show typing animation


              this._typing.show();

              _context4.prev = 8;
              _context4.next = 11;
              return regeneratorRuntime.awrap(this._delay(300 + Math.random() * 400));

            case 11:
              _context4.next = 13;
              return regeneratorRuntime.awrap(this._api.sendMessage(trimmed));

            case 13:
              reply = _context4.sent;

              // Step 5: Hide typing, show bot reply
              this._typing.hide();

              this._renderer.append(reply, "bot");

              _context4.next = 22;
              break;

            case 18:
              _context4.prev = 18;
              _context4.t0 = _context4["catch"](8);

              this._typing.hide();

              this._renderer.append("⚠️ Sorry, I'm having trouble connecting. Please try again.", "bot");

            case 22:
              _context4.prev = 22;
              this._isBusy = false;

              this._setInputDisabled(false);

              this._inputEl.focus(); // Return focus to input field


              return _context4.finish(22);

            case 27:
            case "end":
              return _context4.stop();
          }
        }
      }, null, this, [[8, 18, 22, 27]]);
    }
    /** Clear all messages and re-render the welcome screen. */

  }, {
    key: "_clearChat",
    value: function _clearChat() {
      this._renderer.clear();

      this._renderer.renderWelcome();
    }
    /** Enable or disable input and send button. */

  }, {
    key: "_setInputDisabled",
    value: function _setInputDisabled(disabled) {
      this._inputEl.disabled = disabled;
      this._sendBtn.disabled = disabled;
    }
    /** Reset the input textarea to empty. */

  }, {
    key: "_clearInput",
    value: function _clearInput() {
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

  }, {
    key: "_editMessage",
    value: function _editMessage(originalText, msgEl) {
      if (this._isBusy) return; // Remove the message being edited and everything after it

      var allMessages = _toConsumableArray(this._msgWindow.querySelectorAll(".message"));

      var idx = allMessages.indexOf(msgEl);

      if (idx !== -1) {
        allMessages.slice(idx).forEach(function (el) {
          return el.remove();
        });
      } // Pre-fill input with the original text for correction


      this._inputEl.value = originalText;
      this._inputEl.style.height = "auto";
      this._inputEl.style.height = "".concat(this._inputEl.scrollHeight, "px");

      this._inputEl.focus(); // Move cursor to end of text


      this._inputEl.selectionStart = this._inputEl.selectionEnd = originalText.length;
    }
    /**
     * Simple async delay helper.
     * @param {number} ms - Milliseconds to wait
     * @returns {Promise<void>}
     */

  }, {
    key: "_delay",
    value: function _delay(ms) {
      return new Promise(function (resolve) {
        return setTimeout(resolve, ms);
      });
    }
  }]);

  return ChatApp;
}(); // ─────────────────────────────────────────────
// Bootstrap: Initialize app when DOM is ready
// ─────────────────────────────────────────────


document.addEventListener("DOMContentLoaded", function () {
  var app = new ChatApp(); // Instantiate main app

  app.init(); // Start the application
});
//# sourceMappingURL=chat.dev.js.map
