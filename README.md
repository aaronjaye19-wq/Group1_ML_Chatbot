# 🎓 Registrar FAQ Chatbot

A desktop chatbot application for the school Registrar's office.
Built with **Python (OOP)**, **Flask**, **pywebview**, and a clean **HTML/CSS/JS** frontend.
No browser required — runs as a native desktop window.

---

## 📁 Folder Structure

```
registrar_chatbot/
│
├── app.py                  # Main entry point (RegistrarApp class)
│
├── chatbot/
│   ├── __init__.py         # Package marker
│   └── engine.py           # Core OOP chatbot logic
│                           #   ├── FAQEntry      (data model)
│                           #   ├── KnowledgeBase (data store)
│                           #   ├── ResponseMatcher (service)
│                           #   └── ChatBot       (controller)
│
├── ui/
│   ├── index.html          # Main HTML interface
│   ├── css/
│   │   └── style.css       # White monochromatic theme
│   └── js/
│       └── chat.js         # Frontend OOP JS
│                           #   ├── TimeHelper       (utility)
│                           #   ├── MessageRenderer  (view)
│                           #   ├── ApiClient        (service)
│                           #   ├── TypingIndicator  (UI component)
│                           #   ├── FAQSidebar       (UI component)
│                           #   └── ChatApp          (controller)
│
├── build.spec              # PyInstaller config for .exe build
├── requirements.txt        # Python dependencies
└── README.md               # This file
```

---

## ⚙️ Setup & Run (Development)

### 1. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the app
```bash
python app.py
```

A native desktop window will open — no browser needed! ✅

---

## 📦 Build as .exe (Windows)

### 1. Install PyInstaller
```bash
pip install pyinstaller
```

### 2. Build the executable
```bash
pyinstaller build.spec
```

### 3. Find your .exe
```
dist/RegistrarFAQ/RegistrarFAQ.exe
```

Share the entire `dist/RegistrarFAQ/` folder — or zip it for distribution.

---

## 💬 Supported FAQ Topics

| # | Topic |
|---|-------|
| 1 | Enrollment requirements |
| 2 | Transcript of Records (TOR) |
| 3 | Document release time |
| 4 | Graduation requirements |
| 5 | Name/personal info correction |
| 6 | Transfer requirements |
| 7 | Adding/dropping subjects |
| 8 | Registrar office hours |
| 9 | Grade concerns |
| 10 | Certificate of Enrollment |

---

## 🏗️ OOP Architecture

### Python Backend
| Class | Role |
|---|---|
| `FAQEntry` | Data model for a single FAQ item |
| `KnowledgeBase` | Stores and retrieves all FAQEntry objects |
| `ResponseMatcher` | Scores and finds best FAQ match for user input |
| `ChatBot` | Orchestrates matching, greetings, and fallbacks |
| `RegistrarApp` | Manages Flask server + pywebview window |

### JavaScript Frontend
| Class | Role |
|---|---|
| `TimeHelper` | Utility for timestamp formatting |
| `MessageRenderer` | Builds and injects message bubbles into DOM |
| `ApiClient` | Handles HTTP requests to Flask backend |
| `TypingIndicator` | Controls the animated typing dots |
| `FAQSidebar` | Loads and renders sidebar quick-reply chips |
| `ChatApp` | Top-level controller, orchestrates all components |

---

## 🎨 Design

- **Theme:** White monochromatic with deep navy accent (`#1e2d4d`)
- **Fonts:** DM Serif Display (headings) + DM Sans (body)
- **Layout:** Sidebar with FAQ chips + main chat area
- **Animations:** Smooth message entrance, typing indicator, hover effects
