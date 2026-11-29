import json
import sys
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


DXISLE_URL = "http://127.0.0.1:5500/"
BAR_COLOR = "#171819"
BAR_TEXT = "#F2F2F2"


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



VITALS_BRIDGE_SCRIPT = r"""
if (typeof window.dxIsleSubmitVitals === 'function') {
    window.dxIsleSubmitVitals(window.__dxIsleVitalsPayload || {});
}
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

    def refresh_vitals(self):
        payload = self.vitals_reader.read_latest()
        script = (
            "window.__dxIsleVitalsPayload = "
            + json.dumps(payload, ensure_ascii=True)
            + ";"
            + VITALS_BRIDGE_SCRIPT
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

    def _download_requested(self, download):
        downloads = Path.home() / "Downloads"
        downloads.mkdir(parents=True, exist_ok=True)
        download.setDownloadDirectory(str(downloads))
        download.accept()


def main():
    app = QApplication(sys.argv)
    app.setApplicationName("DxIsle")
    app.setOrganizationName("DxIsle")
    window = DxIsleWindow()
    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
