"""
Lokaler Reader für The Isle: Evrima Survival-Vitals.

Auswahlregeln:
- Durchsucht alle TempData_*.bin im Prelobby-Ordner.
- Entscheidend ist ausschließlich die Datei mit dem neuesten Änderungszeitstempel.
- Diese Datei wird nur akzeptiert, wenn ihr Zeitstempel maximal 180 Sekunden
  von der aktuellen PC-Uhr abweicht (Vergleich über Unix-Zeitstempel).
- Ist die neueste Datei zu alt, zu weit in der Zukunft oder unvollständig,
  werden KEINE älteren Dateien als Ersatz verwendet.
- Der Aufrufer scannt regelmäßig erneut.
- Kein RAM-Zugriff, kein Prozesszugriff, keine Spieländerung.
"""
from __future__ import annotations

import os
import struct
import time
import zlib
from pathlib import Path


MIN_UNCOMPRESSED_SIZE = 21
MAX_UNCOMPRESSED_SIZE = 4096
MAX_CLOCK_DISTANCE_SECONDS = 180


class SurvivalVitalsReader:
    def __init__(self) -> None:
        local_app_data = os.environ.get("LOCALAPPDATA")
        if local_app_data:
            self.pre_lobby_dir = (
                Path(local_app_data) / "TheIsle" / "Saved" / "Prelobby"
            )
        else:
            self.pre_lobby_dir = (
                Path.home() / "AppData" / "Local" / "TheIsle"
                / "Saved" / "Prelobby"
            )

    @staticmethod
    def _decode_file(path: Path) -> dict:
        raw = path.read_bytes()
        if len(raw) < 5:
            raise ValueError("Datei ist zu kurz")

        declared_size = struct.unpack_from("<I", raw, 0)[0]
        if not MIN_UNCOMPRESSED_SIZE <= declared_size <= MAX_UNCOMPRESSED_SIZE:
            raise ValueError("Datensatzlänge außerhalb des erlaubten Bereichs")

        decoded = zlib.decompress(raw[4:])
        if len(decoded) != declared_size:
            raise ValueError("Dekomprimierte Länge stimmt nicht")

        health, food, water, growth, character_id = struct.unpack_from(
            "<4fI", decoded, 0
        )
        dinosaur = decoded[20:].split(b"\0", 1)[0].decode(
            "ascii", errors="strict"
        ).strip()

        values = (health, food, water, growth)
        if not dinosaur or any(not 0.0 <= value <= 1.0 for value in values):
            raise ValueError("Vitalwerte oder Charaktername ungültig")

        return {
            "health": health,
            "food": food,
            "water": water,
            "growth": growth,
            "character_id": character_id,
            "dinosaur": dinosaur,
        }

    def read_latest(self) -> dict:
        if not self.pre_lobby_dir.is_dir():
            return {
                "valid": False,
                "message": "The-Isle-TempData-Ordner nicht gefunden.",
            }

        # Erst die neueste Datei im gesamten Ordner bestimmen.
        # Nicht nach Servernamen, Dino-Namen oder Tagesdatum filtern.
        try:
            candidates = []
            for path in self.pre_lobby_dir.glob("TempData_*.bin"):
                try:
                    stat = path.stat()
                    if path.is_file():
                        candidates.append((stat.st_mtime, path, stat.st_size))
                except OSError:
                    continue
        except OSError:
            candidates = []

        if not candidates:
            return {
                "valid": False,
                "message": "Keine TempData-Datei im Ordner gefunden. Suche läuft weiter.",
            }

        newest_mtime, selected, initial_size = max(
            candidates, key=lambda item: item[0]
        )

        # Unix-Zeitstempel vermeiden lokale Zeitzonen-/Tageswechselprobleme.
        age = time.time() - newest_mtime
        if abs(age) > MAX_CLOCK_DISTANCE_SECONDS:
            return {
                "valid": False,
                "message": (
                    f"Neueste Datei außerhalb des 3-Minuten-Fensters "
                    f"({age:+.0f} s). Suche nach aktueller Datei läuft weiter."
                ),
            }

        try:
            data = self._decode_file(selected)

            # Nach dem Lesen prüfen, ob genau diese Datei während des Lesens
            # verändert/ersetzt wurde und ihr Zeitstempel weiterhin aktuell ist.
            final_stat = selected.stat()
            final_age = time.time() - final_stat.st_mtime
            if abs(final_age) > MAX_CLOCK_DISTANCE_SECONDS:
                raise ValueError("Datei ist nicht mehr innerhalb des Zeitfensters")
            if final_stat.st_mtime != newest_mtime or final_stat.st_size != initial_size:
                raise ValueError("Datei wurde während des Lesens geändert")

        except (OSError, ValueError, zlib.error, struct.error, UnicodeError) as exc:
            return {
                "valid": False,
                "message": (
                    "Die neueste TempData-Datei ist noch unvollständig oder "
                    f"ungültig ({selected.name}). Nächster Scan folgt."
                ),
            }

        return {
            "valid": True,
            **data,
            "filename": selected.name,
            "modified_local": time.strftime(
                "%H:%M:%S", time.localtime(final_stat.st_mtime)
            ),
            "age_seconds": round(final_age, 1),
        }
