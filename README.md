# Willkommen bei DxIsle!

Website: https://dxisle.de

**DxIsle** ist ein Begleittool für **The Isle: Evrima**, das die Positionsanzeige und die lokalen Survival-Vitalwerte in einer übersichtlichen Oberfläche zusammenführt.

Mit DxIsle kannst du deine aktuelle Position auf der Karte verfolgen, Räume erstellen oder bestehenden Räumen beitreten und deine eigenen Vitalwerte direkt in der Desktop-Anwendung anzeigen lassen.

## Wichtig – Sicherheit und Spielintegrität

DxIsle greift nicht in den laufenden Spielprozess ein. Es werden weder Spieldaten manipuliert noch Änderungen am Spiel vorgenommen. Auch ein Auslesen des Arbeitsspeichers (RAM) oder eine Prozessinjektion findet nicht statt.

Alle Informationen werden ausschließlich aus Daten ausgelesen, die The Isle lokal auf deinem eigenen PC speichert. Für die Positionsverfolgung werden die auf deinem Bildschirm angezeigten Koordinaten verwendet. Die Vitalwerte stammen aus den lokal gespeicherten TempData-Dateien.

DxIsle arbeitet somit ausschließlich mit lokal verfügbaren Informationen und verändert weder das Spiel noch dessen Dateien.

Da meine Programme nicht digital signiert sind (ein entsprechendes Zertifikat kostet Geld), erkennt Windows DxIsle noch nicht und zeigt möglicherweise vor der Installation eine Sicherheitswarnung an.

In diesem Fall einfach auf „Weitere Informationen“ und anschließend auf „Trotzdem ausführen“ klicken, um die Installation fortzusetzen.

Der komplette Quellcode ist öffentlich auf GitHub einsehbar. Ihr könnt also jederzeit selbst überprüfen, was das Programm macht. :)


## Funktionen

- **Live-Positionsverfolgung:** Erkennung deiner Koordinaten über die Bildschirmfreigabe und OCR.
- **Gemeinsame Räume:** Erstelle einen Raum oder tritt einem bestehenden Raum bei, um Positionen mit anderen Spielern zu teilen.
- **Survival-Vitalwerte:** Lokales Auslesen von Health, Food, Water und Growth aus den TempData-Dateien von The Isle.
- **Privates Vitalwerte-HUD:** Deine Vitalwerte werden ausschließlich lokal in der Desktop-Anwendung angezeigt und nicht an andere Spieler oder den DxIsle-Server übertragen.
- **Offline-Modus:** Nutze die Positionsverfolgung und deine lokalen Vitalwerte auch ohne Verbindung zum DxIsle-Server.

## Download

Die aktuelle Windows-Setup-Datei findest du im GitHub-Bereich **Releases**:

**[DxIsle – Releases und Downloads](https://github.com/AkarOfficial/DxIsle/releases)**

Dort kannst du die neueste Version auswählen und die Setup-Datei herunterladen. Starte anschließend das heruntergeladene Installationsprogramm und folge den Installationsschritten.

## Hinweise

DxIsle ist ein Community-Projekt und kein offizielles Produkt von The Isle oder dessen Entwicklern.

Viel Spaß mit DxIsle!



# DxIsle – Auslesen der Survival-Vitalwerte

DxIsle kann die Survival-Vitalwerte des eigenen Dinosauriers in **The Isle: Evrima** direkt aus lokalen Spieldateien auslesen und in der Desktop-Anwendung anzeigen.

## Speicherort der Daten

The Isle legt die entsprechenden Dateien lokal unter folgendem Windows-Pfad ab:

```text
%LOCALAPPDATA%\TheIsle\Saved\Prelobby\
```

DxIsle sucht dort nach Dateien mit dem Namen:

```text
TempData_*.bin
```

## Wie funktioniert das Auslesen?

1. DxIsle durchsucht den Prelobby-Ordner nach allen vorhandenen `TempData_*.bin`-Dateien.
2. Es wird ausschließlich die Datei mit dem neuesten Änderungszeitstempel ausgewählt.
3. Die ersten 4 Bytes enthalten die erwartete Größe der unkomprimierten Daten. Der anschließende Datenblock wird mit Zlib dekomprimiert.
4. Die tatsächliche Größe der dekomprimierten Daten wird mit der im Header angegebenen Größe verglichen.
5. Anschließend werden die Vitalwerte und weitere Informationen anhand ihrer Byte-Positionen ausgelesen.

## Aufbau der ausgelesenen Daten

Die ersten 16 Bytes des dekomprimierten Datensatzes enthalten vier Float32-Werte. Jeder Float belegt 4 Bytes.

| Byte-Position | Datentyp | Wert |
|---|---|---|
| 0–3 | Float32 | Health (Gesundheit) |
| 4–7 | Float32 | Food (Nahrung) |
| 8–11 | Float32 | Water (Wasser) |
| 12–15 | Float32 | Growth (Wachstum) |
| 16–19 | UInt32 | Character-ID |
| Ab 20 | ASCII-String | Dinosauriername |

Die Float-Werte werden in folgender Reihenfolge interpretiert:

- **Float 1 – Health:** Aktueller Gesundheitswert des Dinosauriers.
- **Float 2 – Food:** Aktueller Nahrungswert.
- **Float 3 – Water:** Aktueller Wasserwert.
- **Float 4 – Growth:** Aktueller Wachstumsfortschritt.

Alle vier Werte werden als Fließkommazahlen zwischen `0.0` und `1.0` verarbeitet. Für die Anzeige als Prozentwert wird der jeweilige Wert mit 100 multipliziert.

Beispiel: Ein ausgelesener Wert von `0.75` entspricht einer Anzeige von `75 %`.

## Aktualisierung und Dateiprüfung

Der Reader überprüft den Ordner alle **5 Sekunden** erneut.

Eine Datei wird nur akzeptiert, wenn ihr Änderungszeitstempel maximal **180 Sekunden** von der aktuellen PC-Uhr abweicht.

Ist die neueste Datei veraltet, unvollständig oder ungültig, werden bewusst keine älteren Dateien als Ersatz verwendet. DxIsle wartet stattdessen auf einen neuen gültigen Datensatz.

Die Datensatzgröße wird flexibel geprüft, da die dekomprimierte Länge je nach Datensatz variieren kann.

## Datenschutz und Spielintegrität

Das Auslesen erfolgt ausschließlich lokal auf dem eigenen PC.

- Kein Zugriff auf den Arbeitsspeicher (RAM) des Spiels.
- Keine Prozessinjektion.
- Keine Änderungen an Spieldateien oder am Spielprozess.
- Keine Übertragung der Vitalwerte an den DxIsle-Server.
- Keine Weitergabe der Vitalwerte an andere Spieler.

Die Vitalwerte werden ausschließlich in der lokalen DxIsle-Desktop-Anwendung angezeigt. Die Online-Funktionen zur Positionsanzeige bleiben davon vollständig getrennt.

**Wichtig:** DxIsle liest die Werte aus den lokal gespeicherten `TempData`-Dateien. Es greift dafür nicht in den laufenden Spielprozess ein.
