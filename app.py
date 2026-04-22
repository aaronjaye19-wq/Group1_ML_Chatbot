"""
app.py
------
Main application entry point.
Uses Flask as a lightweight local web server and webview (pywebview)
to render the UI as a native desktop window — no browser required.
"""

import json
import threading
import webview
from flask import Flask, request, jsonify, send_from_directory
import os
import sys

# ─────────────────────────────────────────────
# Import the ChatBot class from chatbot engine
# ─────────────────────────────────────────────
from chatbot.engine import ChatBot


# ─────────────────────────────────────────────
# CLASS: RegistrarApp
# Main application controller (OOP - Application Layer)
# ─────────────────────────────────────────────
class RegistrarApp:
    """
    Manages the Flask web server and the pywebview desktop window.
    Bridges the Python chatbot backend with the HTML/CSS/JS frontend.
    """

    # Port for the local Flask server
    SERVER_PORT = 5050

    def __init__(self):
        self._bot = ChatBot()              # Instantiate the chatbot
        self._flask_app = Flask(           # Create the Flask app
            __name__,
            static_folder=self._get_ui_path(),   # Serve UI files as static
            static_url_path=""
        )
        self._register_routes()            # Register all Flask routes

    def _get_ui_path(self) -> str:
        """
        Resolve the UI folder path whether running as a script or a compiled .exe.
        PyInstaller extracts files to a temp folder (sys._MEIPASS) when bundled.
        """
        if getattr(sys, 'frozen', False):
            base = sys._MEIPASS   # PyInstaller temp folder
        else:
            base = os.path.dirname(__file__)   # Normal script path

        return os.path.join(base, "ui")

    def _register_routes(self):
        """Register all HTTP routes for the Flask server."""

        flask = self._flask_app   # Local alias for readability

        # ── Serve the main HTML page ──────────────────────────
        @flask.route("/")
        def index():
            return send_from_directory(self._get_ui_path(), "index.html")

        # ── API: Return all FAQs as JSON (for quick-reply chips) ──
        @flask.route("/api/faqs", methods=["GET"])
        def get_faqs():
            faqs = self._bot.get_all_faqs()
            return jsonify({"faqs": faqs})

        # ── API: Handle a chat message and return bot response ──
        @flask.route("/api/chat", methods=["POST"])
        def chat():
            data = request.get_json()
            user_message = data.get("message", "").strip()

            if not user_message:
                return jsonify({"response": "Please type a message first."})

            bot_reply = self._bot.respond(user_message)
            return jsonify({"response": bot_reply})

    def _run_flask(self):
        """Start the Flask server in a background thread (non-blocking)."""
        self._flask_app.run(
            port=self.SERVER_PORT,
            debug=False,        # Disable debug mode for production
            use_reloader=False  # Disable reloader (not compatible with threading)
        )

    def run(self):
        """
        Launch the application:
        1. Start Flask server in a background thread
        2. Open pywebview window pointing to the local Flask server
        """
        # Step 1: Run Flask in a daemon thread (auto-exits when app closes)
        server_thread = threading.Thread(target=self._run_flask, daemon=True)
        server_thread.start()

        # Step 2: Open the desktop window via pywebview
        webview.create_window(
            title="Reggie Registrar Assistant",
            url=f"http://localhost:{self.SERVER_PORT}",
            width=900,
            height=680,
            resizable=True,
            min_size=(700, 550)
        )
        webview.start()   # Blocks until the window is closed


# ─────────────────────────────────────────────
# Entry Point
# ─────────────────────────────────────────────
if __name__ == "__main__":
    app = RegistrarApp()   # Instantiate the main application
    app.run()              # Launch the desktop window
