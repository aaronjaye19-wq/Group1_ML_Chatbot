# build.spec
# ──────────────────────────────────────────────────────────────────────────────
# PyInstaller spec file for bundling the Registrar FAQ Chatbot into a single
# executable (.exe) — no browser, no Python installation required by end users.
#
# HOW TO BUILD:
#   1. Install dependencies: pip install pyinstaller flask pywebview
#   2. Run: pyinstaller build.spec
#   3. Your .exe will be in: dist/RegistrarFAQ/RegistrarFAQ.exe
# ──────────────────────────────────────────────────────────────────────────────

import os

block_cipher = None

# ── Collect all UI files to bundle as data files ──────────────────────────────
ui_dir = os.path.join(os.path.dirname(os.path.abspath(SPEC)), 'ui')

datas = [
    (os.path.join(ui_dir, 'index.html'),      'ui'),
    (os.path.join(ui_dir, 'css', 'style.css'), os.path.join('ui', 'css')),
    (os.path.join(ui_dir, 'js', 'chat.js'),    os.path.join('ui', 'js')),
]

# ── Analysis: trace all imports from app.py ───────────────────────────────────
a = Analysis(
    ['app.py'],                      # Entry point
    pathex=['.'],                    # Search path
    binaries=[],
    datas=datas,                     # Include static UI files
    hiddenimports=[
        'webview',
        'webview.platforms.winforms', # Windows-specific backend
        'flask',
        'chatbot.engine',
    ],
    hookspath=[],
    runtime_hooks=[],
    excludes=[],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

# ── EXE configuration ─────────────────────────────────────────────────────────
exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='RegistrarFAQ',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,          # Hide the black console window
    icon=None,              # Add an .ico file path here to set a custom icon
)

# ── Collect all binaries into a folder ────────────────────────────────────────
coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=True,
    name='RegistrarFAQ',    # Output folder name inside dist/
)
