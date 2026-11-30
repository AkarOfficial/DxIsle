import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from survival_vitals import SurvivalVitalsReader

from PySide6.QtCore import Qt, QUrl, QModelIndex, QTimer
from PySide6.QtGui import QAction, QIcon, QKeySequence
from PySide6.QtWidgets import (
    QApplication, QComboBox, QDialog, QDialogButtonBox, QHBoxLayout,
    QLabel, QMainWindow, QMessageBox, QPushButton, QVBoxLayout, QWidget
)
from PySide6.QtWebEngineCore import (
    QWebEnginePage, QWebEngineSettings, QWebEngineProfile
)
from PySide6.QtWebEngineWidgets import QWebEngineView


DXISLE_URL = ""  # Wird beim Start auf den eingebetteten lokalen Website-Server gesetzt.
BAR_COLOR = "#171819"
BAR_TEXT = "#F2F2F2"


class QuietStaticHandler(SimpleHTTPRequestHandler):
    """Statischer Website-Server ohne Konsolenausgaben."""

    def log_message(self, format, *args):
        pass


class LocalWebsiteServer:
    """Stellt die mitgelieferte Website lokal bereit – ohne externen Server."""

    def __init__(self):
        if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
            base_dir = Path(sys._MEIPASS)
        else:
            base_dir = Path(__file__).resolve().parent
        self.website_dir = base_dir / "website"
        if not (self.website_dir / "index.html").is_file():
            raise FileNotFoundError(
                f"Die mitgelieferten Website-Dateien fehlen: {self.website_dir}"
            )

        handler = partial(QuietStaticHandler, directory=str(self.website_dir))
        # Dynamischer lokaler Port vermeidet Konflikte mit anderen Anwendungen.
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.server.daemon_threads = True
        self.thread = threading.Thread(
            target=self.server.serve_forever,
            name="DxIsle-LocalWebsite",
            daemon=True,
        )
        self.url = f"http://127.0.0.1:{self.server.server_address[1]}/"

    def start(self):
        self.thread.start()
        return self.url

    def stop(self):
        if self.thread.is_alive():
            self.server.shutdown()
        self.server.server_close()


class DesktopSourceDialog(QDialog):
    """Zeigt die von Qt WebEngine bereitgestellten Fenster und Bildschirme an."""

    def __init__(self, request, parent=None):
        super().__init__(parent)
        self.request = request
        self.setWindowTitle("DxIsle – Bildschirmquelle auswählen")
        self.setMinimumWidth(440)
        self.setStyleSheet("""
            QDialog { background: #202124; color: #f2f2f2; }
            QLabel { color: #f2f2f2; }
            QComboBox {
                background: #303236; color: #f2f2f2;
                border: 1px solid #55585e; border-radius: 6px; padding: 7px;
            }
            QPushButton {
                background: #303236; color: #f2f2f2;
                border: 1px solid #55585e; border-radius: 6px;
                padding: 7px 16px; min-width: 90px;
            }
            QPushButton#ShareButton {
                background: #f28c28; color: #171819;
                border: none; font-weight: bold;
            }
        """)
        layout = QVBoxLayout(self)
        layout.addWidget(QLabel("Wähle das The-Isle-Fenster oder einen Bildschirm:"))

        self.combo = QComboBox()
        self.sources = []

        self._add_model("Fenster", request.windowsModel(), "window")
        self._add_model("Bildschirme", request.screensModel(), "screen")

        if not self.sources:
            layout.addWidget(QLabel("Windows hat keine freigebbaren Quellen bereitgestellt."))
        layout.addWidget(self.combo)

        buttons = QDialogButtonBox()
        self.share_button = QPushButton("Freigabe starten")
        self.share_button.setObjectName("ShareButton")
        cancel_button = QPushButton("Abbrechen")
        buttons.addButton(self.share_button, QDialogButtonBox.ButtonRole.AcceptRole)
        buttons.addButton(cancel_button, QDialogButtonBox.ButtonRole.RejectRole)
        layout.addWidget(buttons)
        self.share_button.clicked.connect(self.accept)
        cancel_button.clicked.connect(self.reject)
        self.share_button.setEnabled(bool(self.sources))

    def _add_model(self, label, model, kind):
        if model is None:
            return
        for row in range(model.rowCount()):
            index = model.index(row, 0)
            name = str(model.data(index, Qt.ItemDataRole.DisplayRole) or f"{label} {row + 1}")
            self.combo.addItem(f"{label}: {name}")
            self.sources.append((kind, index))

    def selected_source(self):
        if not self.sources:
            return None
        return self.sources[self.combo.currentIndex()]


class DxIslePage(QWebEnginePage):
    def createWindow(self, window_type):
        view = self.parent()
        if isinstance(view, QWebEngineView):
            return view.page()
        return super().createWindow(window_type)


class TitleBar(QWidget):
    """Eigene, dunkle Titelleiste ohne die weiße Windows-Systemleiste."""

    def __init__(self, window):
        super().__init__(window)
        self.window = window
        self._drag_offset = None
        self.setFixedHeight(40)
        self.setObjectName("DxIsleTitleBar")
        self.setAttribute(Qt.WidgetAttribute.WA_StyledBackground, True)
        self.setStyleSheet("""
            QWidget#DxIsleTitleBar { background-color: #171819; }
            QLabel { color: #f2f2f2; background: transparent; }
            QPushButton {
                color: #f2f2f2; background: transparent; border: none;
                min-width: 46px; max-width: 46px; min-height: 34px;
                font-size: 16px; border-radius: 3px;
            }
            QPushButton:hover { background: #383a3d; }
            QPushButton#CloseButton:hover { background: #c42b1c; }
        """)
        layout = QHBoxLayout(self)
        layout.setContentsMargins(12, 0, 4, 0)
        layout.setSpacing(8)

        icon_label = QLabel()
        icon_label.setFixedSize(24, 24)
        icon_label.setPixmap(window.windowIcon().pixmap(24, 24))
        layout.addWidget(icon_label)
        title = QLabel("DxIsle - Live Tracker")
        layout.addWidget(title)
        layout.addStretch(1)

        for text, tip, callback, obj in [
            ("—", "Minimieren", window.showMinimized, "MinButton"),
            ("□", "Maximieren / Wiederherstellen", self.toggle_maximize, "MaxButton"),
            ("×", "Schließen", window.close, "CloseButton"),
        ]:
            button = QPushButton(text)
            button.setToolTip(tip)
            button.setObjectName(obj)
            button.clicked.connect(callback)
            layout.addWidget(button)

    def toggle_maximize(self):
        if self.window.isMaximized():
            self.window.showNormal()
        else:
            self.window.showMaximized()

    def mousePressEvent(self, event):
        if event.button() == Qt.MouseButton.LeftButton and not self.window.isMaximized():
            self._drag_offset = event.globalPosition().toPoint() - self.window.frameGeometry().topLeft()
            event.accept()

    def mouseMoveEvent(self, event):
        if self._drag_offset is not None and event.buttons() & Qt.MouseButton.LeftButton:
            self.window.move(event.globalPosition().toPoint() - self._drag_offset)
            event.accept()

    def mouseReleaseEvent(self, event):
        self._drag_offset = None

    def mouseDoubleClickEvent(self, event):
        if event.button() == Qt.MouseButton.LeftButton:
            self.toggle_maximize()



VITALS_OVERLAY_SCRIPT = r"""
(() => {
    const payload = window.__dxIsleVitalsPayload || {};
    const tracker = document.getElementById('tracker');
    const map = document.getElementById('map-container');
    if (!tracker || !map) return;

    let panel = document.getElementById('dx-vitals-panel');
    if (!panel) {
        panel = document.createElement('section');
        panel.id = 'dx-vitals-panel';
        panel.innerHTML = `
          <div class="dx-vitals-heading">
            <span>ÜBERLEBENSWERTE</span>
            <span class="dx-vitals-dot"></span>
          </div>
          <div class="dx-vitals-row"><span>Leben</span><strong id="dx-vital-health">—</strong></div>
          <div class="dx-vitals-track"><i id="dx-vital-health-bar"></i></div>
          <div class="dx-vitals-row"><span>Essen</span><strong id="dx-vital-food">—</strong></div>
          <div class="dx-vitals-track"><i id="dx-vital-food-bar"></i></div>
          <div class="dx-vitals-row"><span>Trinken</span><strong id="dx-vital-water">—</strong></div>
          <div class="dx-vitals-track"><i id="dx-vital-water-bar"></i></div>
          <div class="dx-vitals-row"><span>Wachstum</span><strong id="dx-vital-growth">—</strong></div>
          <div class="dx-vitals-track"><i id="dx-vital-growth-bar"></i></div>
          <div id="dx-vitals-meta">Warte auf aktuelle Spieldaten …</div>`;
        const style = document.createElement('style');
        style.id = 'dx-vitals-style';
        style.textContent = `
          #dx-vitals-panel {
            position:absolute; z-index:50; top:14px; left:14px;
            width:220px; padding:12px 13px 10px;
            color:#eee; background:rgba(24,25,27,.94);
            border:1px solid #484b50; border-radius:13px;
            box-shadow:0 8px 24px rgba(0,0,0,.42);
            font:12px Inter,"Segoe UI",Arial,sans-serif;
            pointer-events:none; backdrop-filter:blur(8px);
          }
          .dx-vitals-heading {
            display:flex; justify-content:space-between; align-items:center;
            margin-bottom:11px; padding-bottom:8px;
            border-bottom:1px solid #3b3e42; color:#ff922f;
            font-size:10px; font-weight:900; letter-spacing:1px;
          }
          .dx-vitals-dot { width:7px; height:7px; border-radius:50%; background:#777; }
          .dx-vitals-dot.live { background:#83c783; box-shadow:0 0 7px #83c783; }
          .dx-vitals-row { display:flex; justify-content:space-between; margin:7px 0 4px; }
          .dx-vitals-row span { color:#c5c7ca; }
          .dx-vitals-row strong { color:#fff; font-variant-numeric:tabular-nums; }
          .dx-vitals-track { height:5px; overflow:hidden; background:#383b3f; border-radius:5px; }
          .dx-vitals-track i { display:block; width:0; height:100%; background:#ff922f; border-radius:5px; }
          #dx-vitals-meta { margin-top:10px; color:#92969b; font-size:9px; line-height:1.4; }
        `;
        document.head.appendChild(style);
        map.appendChild(panel);
    }

    const roomCode = document.getElementById('room-code-display');
    const inRoom = tracker.classList.contains('active')
        && roomCode && roomCode.textContent.trim()
        && roomCode.textContent.trim() !== '------';
    panel.style.display = inRoom ? 'block' : 'none';
    if (!window.__dxVitalsRoomWatcher) {
        window.__dxVitalsRoomWatcher = setInterval(() => {
            const currentTracker = document.getElementById('tracker');
            const currentCode = document.getElementById('room-code-display');
            const currentPanel = document.getElementById('dx-vitals-panel');
            const joined = currentTracker
                && currentTracker.classList.contains('active')
                && currentCode && currentCode.textContent.trim()
                && currentCode.textContent.trim() !== '------';
            if (currentPanel) currentPanel.style.display = joined ? 'block' : 'none';
        }, 500);
    }
    if (!inRoom) return;

    const setValue = (key, value) => {
        const label = document.getElementById('dx-vital-' + key);
        const bar = document.getElementById('dx-vital-' + key + '-bar');
        if (label) label.textContent = value == null ? '—' : Math.round(value * 100) + ' %';
        if (bar) bar.style.width = value == null ? '0%' : (Math.max(0, Math.min(1, value)) * 100) + '%';
    };

    if (!payload || !payload.valid) {
        ['health','food','water','growth'].forEach(k => setValue(k, null));
        const meta = document.getElementById('dx-vitals-meta');
        if (meta) meta.textContent = payload && payload.message
            ? payload.message : 'Keine aktuelle TempData-Datei (max. 3 Minuten).';
        const dot = panel.querySelector('.dx-vitals-dot');
        if (dot) dot.classList.remove('live');
        return;
    }

    setValue('health', payload.health);
    setValue('food', payload.food);
    setValue('water', payload.water);
    setValue('growth', payload.growth);
    const meta = document.getElementById('dx-vitals-meta');
    if (meta) meta.textContent = (payload.dinosaur || 'Dinosaurier')
        + ' · Datei geändert: ' + payload.modified_local;
    const dot = panel.querySelector('.dx-vitals-dot');
    if (dot) dot.classList.add('live');
})();
"""



DESKTOP_OFFLINE_SCRIPT = r"""
(() => {
    if (window.__dxDesktopOfflineButtonInstalled) return;
    const lobby = document.getElementById('lobby');
    const row = lobby && lobby.querySelector('.btn-row');
    if (!row || typeof players === 'undefined' || typeof enterTracker !== 'function') return;

    window.__dxDesktopOfflineButtonInstalled = true;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'dx-desktop-offline-button';
    button.className = 'btn';
    button.textContent = 'OFFLINE MODE';
    button.title = 'Nur eigene Koordinaten und Vitalwerte lokal anzeigen';
    button.style.cssText = 'width:100%;margin-top:10px;border:1px solid #5ccfe6;color:#000000 !important;-webkit-text-fill-color:#000000 !important;';
    row.insertAdjacentElement('afterend', button);

    window.__dxDesktopOriginalUpdateMyPosition = updateMyPosition;
    window.__dxDesktopOriginalLeaveRoom = leaveRoom;

    window.__dxDesktopStartOffline = function() {
        const nameInput = document.getElementById('player-name');
        const name = nameInput ? nameInput.value.trim() : '';
        if (ws) {
            try { ws.close(); } catch (_) {}
            ws = null;
        }
        // Keep the existing screen-share/OCR session alive when switching to offline mode.
        window.__dxDesktopOfflineMode = true;
        playerName = name || 'You';
        playerColor = playerColor || '#5ccfe6';
        roomCode = 'OFFLINE';
        playerId = 'dx-local-player';
        players.clear();
        players.set(playerId, {
            name: playerName,
            color: playerColor,
            lat: null,
            long: null,
            alt: null,
            lastUpdate: null,
            trail: []
        });

        updateMyPosition = function(lat, long, alt) {
            if (!window.__dxDesktopOfflineMode || !playerId) return;
            const now = Date.now();
            if (now - lastWrite < WRITE_THROTTLE_MS) return;
            lastWrite = now;
            const local = players.get(playerId);
            if (!local) return;
            const last = local.trail[local.trail.length - 1];
            if (!last || last[0] !== lat || last[1] !== long) {
                local.trail.push([lat, long, now]);
                if (local.trail.length > MAX_TRAIL) local.trail = local.trail.slice(-MAX_TRAIL);
            }
            local.lat = lat;
            local.long = long;
            local.alt = alt;
            local.lastUpdate = now;
            renderSidebar();
        };

        leaveRoom = function() {
            window.__dxDesktopOfflineMode = false;
            if (typeof stopOCR === 'function') stopOCR();
            updateMyPosition = window.__dxDesktopOriginalUpdateMyPosition;
            leaveRoom = window.__dxDesktopOriginalLeaveRoom;
            window.__dxDesktopOriginalLeaveRoom();
        };

        enterTracker();
        const badge = document.getElementById('room-badge');
        if (badge) {
            badge.style.cursor = 'default';
            badge.onclick = null;
            badge.title = 'Offline – lokale Erfassung';
        }
        const code = document.getElementById('room-code-display');
        if (code) code.textContent = 'OFFLINE';
        const colorPicker = document.getElementById('player-color');
        if (colorPicker) colorPicker.disabled = false;
        const captureButton = document.getElementById('capture-btn');
        if (captureButton) {
            captureButton.textContent = 'SHARE SCREEN';
            captureButton.classList.remove('active-capture');
        }
        const error = document.getElementById('lobby-error');
        if (error) error.textContent = '';
    };

    button.addEventListener('click', () => window.__dxDesktopStartOffline());
})();
"""


class DxIsleWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("DxIsle - Live Tracker")
        self.setWindowFlags(Qt.WindowType.Window | Qt.WindowType.FramelessWindowHint)
        self.setMinimumSize(1000, 650)
        self.resize(1440, 900)

        icon_path = Path(__file__).resolve().with_name("DxIsle.ico")
        icon = QIcon(str(icon_path)) if icon_path.exists() else QIcon()
        self.setWindowIcon(icon)
        QApplication.instance().setWindowIcon(icon)

        root = QWidget()
        root.setStyleSheet("background-color: #171819;")
        layout = QVBoxLayout(root)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(0)
        self.setCentralWidget(root)

        self.title_bar = TitleBar(self)
        layout.addWidget(self.title_bar)

        self.view = QWebEngineView()
        layout.addWidget(self.view, 1)

        data_dir = Path.home() / "AppData" / "Local" / "DxIsle" / "WebProfile"
        cache_dir = data_dir / "Cache"
        data_dir.mkdir(parents=True, exist_ok=True)
        cache_dir.mkdir(parents=True, exist_ok=True)
        self.profile = QWebEngineProfile("DxIsle", self)
        self.profile.setPersistentStoragePath(str(data_dir))
        self.profile.setCachePath(str(cache_dir))
        self.profile.setPersistentCookiesPolicy(
            QWebEngineProfile.PersistentCookiesPolicy.ForcePersistentCookies
        )

        self.page = DxIslePage(self.profile, self.view)
        self.view.setPage(self.page)
        settings = self.view.settings()
        settings.setAttribute(QWebEngineSettings.WebAttribute.JavascriptEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.LocalStorageEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.FullScreenSupportEnabled, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture, True)
        settings.setAttribute(QWebEngineSettings.WebAttribute.JavascriptCanAccessClipboard, True)

        # Entscheidend: Qt WebEngine deaktiviert Bildschirmaufnahme standardmäßig.
        # Ohne dieses Attribut kann die Quelle zwar im Dialog ausgewählt werden,
        # getDisplayMedia() endet danach jedoch mit "Invalid state".
        settings.setAttribute(QWebEngineSettings.WebAttribute.ScreenCaptureEnabled, True)

        # Wichtig: getDisplayMedia() benötigt in Qt WebEngine einen Handler
        # für desktopMediaRequested. Ohne Auswahl bleibt Chromium im Invalid-State.
        if hasattr(self.page, "desktopMediaRequested"):
            self.page.desktopMediaRequested.connect(self._desktop_media_requested)

        # Qt 6.8+: Berechtigungsanfrage für Desktop-Videoaufnahme beantworten.
        if hasattr(self.page, "permissionRequested"):
            self.page.permissionRequested.connect(self._permission_requested)

        self.page.loadFinished.connect(self._load_finished)
        self.profile.downloadRequested.connect(self._download_requested)

        # Lokaler Survival-Vitals-Reader: liest ausschließlich TempData-Dateien
        # des eigenen Windows-Benutzerprofils. Es findet kein RAM-Zugriff statt.
        self.vitals_reader = SurvivalVitalsReader()
        self.vitals_timer = QTimer(self)
        self.vitals_timer.setInterval(5_000)
        self.vitals_timer.timeout.connect(self.refresh_vitals)
        self.vitals_timer.start()

        reload_action = QAction(self)
        reload_action.setShortcut(QKeySequence.Refresh)
        reload_action.triggered.connect(self.view.reload)
        self.addAction(reload_action)
        hard_reload = QAction(self)
        hard_reload.setShortcut(QKeySequence("Ctrl+Shift+R"))
        hard_reload.triggered.connect(
            lambda: self.page.triggerAction(QWebEnginePage.WebAction.ReloadAndBypassCache)
        )
        self.addAction(hard_reload)

        self.view.setUrl(QUrl(DXISLE_URL))
        # Sofortiger erster Scan; danach erneuter Scan alle 5 Sekunden.
        self.refresh_vitals()


    def closeEvent(self, event):
        try:
            self.local_website_server.stop()
        except Exception:
            pass
        super().closeEvent(event)

    def refresh_vitals(self):
        payload = self.vitals_reader.read_latest()
        script = (
            "window.__dxIsleVitalsPayload = "
            + json.dumps(payload, ensure_ascii=True)
            + ";"
            + VITALS_OVERLAY_SCRIPT
        )
        self.page.runJavaScript(script)

    def _permission_requested(self, permission):
        permission_type = permission.permissionType()
        desktop_capture = getattr(type(permission_type), "DesktopVideoCapture", None)
        desktop_audio_video = getattr(type(permission_type), "DesktopAudioVideoCapture", None)
        if permission_type in (desktop_capture, desktop_audio_video):
            permission.grant()

    def _desktop_media_requested(self, request):
        dialog = DesktopSourceDialog(request, self)
        if dialog.exec() != QDialog.DialogCode.Accepted:
            request.cancel()
            return
        selected = dialog.selected_source()
        if not selected:
            request.cancel()
            return
        kind, index = selected
        if kind == "window":
            request.selectWindow(index)
        else:
            request.selectScreen(index)

    def _load_finished(self, ok):
        if not ok:
            self.setWindowTitle("DxIsle - Verbindung prüfen")
        else:
            self.refresh_vitals()
            # Desktop-only Erweiterung: Offline-Button und lokale OCR-Position.
            # Die Website-Dateien und der öffentliche Online-Modus bleiben unverändert.
            self.page.runJavaScript(DESKTOP_OFFLINE_SCRIPT)

    def _download_requested(self, download):
        downloads = Path.home() / "Downloads"
        downloads.mkdir(parents=True, exist_ok=True)
        download.setDownloadDirectory(str(downloads))
        download.accept()


def main():
    global DXISLE_URL

    app = QApplication(sys.argv)
    app.setApplicationName("DxIsle")
    app.setOrganizationName("DxIsle")

    try:
        local_website_server = LocalWebsiteServer()
        DXISLE_URL = local_website_server.start()
    except Exception as exc:
        QMessageBox.critical(
            None,
            "DxIsle – Startfehler",
            "Die lokale Website konnte nicht gestartet werden.\\n\\n"
            f"{exc}",
        )
        raise SystemExit(1)

    window = DxIsleWindow()
    window.local_website_server = local_website_server
    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
