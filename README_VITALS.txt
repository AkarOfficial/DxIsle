DxIsle Desktop – privater Vitalwerte-Upload

Die Dateien DxIsle.py und survival_vitals.py müssen zusammen im Desktop-Programmordner liegen.
Die bestehende lokale Website unter http://127.0.0.1:5500/ muss dieselben aktualisierten
website-Dateien aus diesem Paket ausliefern (website/app.js, website/index.html, website/ocr.js).

Der Desktop-Reader liest lokal TempData und ruft window.dxIsleSubmitVitals(payload) auf.
Die Website sendet die Daten über ihre bestehende WebSocket-Verbindung als Nachricht vom Typ
'vitals'. Das Backend antwortet ausschließlich auf derselben WebSocket-Verbindung mit
'vitals_update'. Es gibt keinen Raum-Broadcast und keine Speicherung im Spielerobjekt.

Browser-only Nutzer ohne Desktop-Reader senden keine Vitaldaten. Andere Raumteilnehmer
erhalten keine Vitaldaten-Nachrichten.
