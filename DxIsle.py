
import sys

from PySide6.QtWidgets import (
    QApplication,
    QWidget,
    QLabel,
    QPushButton,
    QVBoxLayout,
    QHBoxLayout
)
from PySide6.QtCore import Qt


class DxIsle(QWidget):

    def __init__(self):
        super().__init__()

        self.setWindowTitle("DxIsle")
        self.setFixedSize(340, 205)

        self.client_running = False

        self.setup_ui()
        self.update_status()

    def setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 16, 20, 16)
        layout.setSpacing(14)

        title = QLabel("DxIsle")
        title.setObjectName("title")

        self.room_label = QLabel("Kein Raum verbunden")
        self.room_label.setMinimumHeight(46)
        self.room_label.setAlignment(Qt.AlignVCenter | Qt.AlignLeft)
        self.room_label.setObjectName("room")

        self.status_label = QLabel("Client ist gestoppt")
        self.status_label.setObjectName("status")

        button_layout = QHBoxLayout()
        button_layout.setSpacing(10)

        self.start_button = QPushButton("Start")
        self.stop_button = QPushButton("Stop")

        self.start_button.clicked.connect(self.start_client)
        self.stop_button.clicked.connect(self.stop_client)

        button_layout.addWidget(self.start_button)
        button_layout.addWidget(self.stop_button)

        layout.addWidget(title)
        layout.addWidget(self.room_label)
        layout.addWidget(self.status_label)
        layout.addStretch()
        layout.addLayout(button_layout)

        self.setStyleSheet("""
            QWidget {
                background-color: #101722;
                color: #e6edf3;
                font-family: Segoe UI;
            }

            QLabel#title {
                color: #5ccfe6;
                font-size: 22px;
                font-weight: bold;
            }

            QLabel#room {
                 background-color: #1a2635;
                 border: 1px solid #293b50;
                 border-radius: 8px;
                 padding: 6px 12px;
                 font-size: 13px;
            }

            QLabel#status {
                color: #8999aa;
                font-size: 11px;
            }

            QPushButton {
                background-color: #193b50;
                color: #5ccfe6;
                border: 1px solid #28617a;
                border-radius: 7px;
                padding: 9px;
                font-size: 13px;
                font-weight: bold;
            }

            QPushButton:hover {
                background-color: #24536b;
            }

            QPushButton:disabled {
                background-color: #202a35;
                color: #65717d;
                border-color: #303b47;
            }
        """)

    def start_client(self):
        self.client_running = True
        self.update_status()

    def stop_client(self):
        self.client_running = False
        self.update_status()

    def update_status(self):
        self.start_button.setEnabled(not self.client_running)
        self.stop_button.setEnabled(self.client_running)

        if self.client_running:
            self.status_label.setText("Client gestartet – warte auf Raum")
        else:
            self.status_label.setText("Client ist gestoppt")
            self.room_label.setText("Kein Raum verbunden")


if __name__ == "__main__":
    app = QApplication(sys.argv)

    window = DxIsle()
    window.show()

    sys.exit(app.exec())
