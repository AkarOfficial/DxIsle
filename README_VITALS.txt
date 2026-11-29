# DxIsle – Survival Vitals (lokaler Reader)

## Dateien
- `DxIsle.py` – PySide6-Desktop-Wrapper mit privatem HUD
- `survival_vitals.py` – lokaler TempData-Reader

Beide Python-Dateien müssen im selben Programmordner liegen. `DxIsle.ico` bleibt ebenfalls dort.

## Verbindliche Dateiauswahl
- DxIsle durchsucht ` %LOCALAPPDATA%\TheIsle\Saved\Prelobby ` nach `TempData_*.bin`.
- Es wird **immer zuerst die Datei mit dem neuesten Änderungszeitstempel im gesamten Ordner** bestimmt.
- Die neueste Datei wird nur akzeptiert, wenn ihr Änderungszeitstempel höchstens 180 Sekunden von der aktuellen PC-Uhr entfernt ist. Der Vergleich erfolgt über Unix-Zeitstempel, nicht über lokales Datum oder Tageswechsel.
- Liegt die neueste Datei außerhalb dieses 3-Minuten-Fensters, ist sie unvollständig oder ungültig, werden **keine älteren Dateien als Ersatz** verwendet.
- DxIsle scannt alle 5 Sekunden erneut, bis die neueste Datei aktuell und lesbar ist. Das läuft dauerhaft, auch nach Server- oder Dinosaurierwechsel.
- Es wird nicht anhand des Servernamens oder Dinosauriernamens gefiltert.

## Datenschutz / Spielintegrität
- Liest nur lokale TempData-Dateien.
- Kein RAM-Zugriff, keine Prozessinjektion, keine Änderung an The Isle.
- Vitalwerte werden nicht an den DxIsle-Server oder andere Spieler gesendet.

## Installation
1. DxIsle schließen.
2. `DxIsle.py` und `survival_vitals.py` zusammen in den bisherigen Programmordner kopieren.
3. Vorhandene `DxIsle.ico` beibehalten.
4. Mit der bisherigen Python-Umgebung starten.

## Korrektur Version 5
Die dekomprimierte Datensatzlänge ist variabel (nachgewiesen: 37 Bytes für Ceratosaurus, 38 Bytes für Herrerasaurus). Die im Dateikopf angegebene Länge wird mit dem tatsächlichen Ergebnis verglichen, statt fest 38 Bytes vorauszusetzen. Alle 5 Sekunden wird neu gescannt, 3-Minuten-Zeitfenster bleibt bestehen.
