
import json
import random
import re
import string
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI(title="DxIsle Backend")

MAX_PLAYERS = 8

PLAYER_COLORS = [
    "#5ccfe6",
    "#e06c75",
    "#98c379",
    "#c678dd",
    "#e5c07b",
    "#61afef",
    "#d19a66",
    "#56b6c2",
]


# Aktive Räume und Verbindungen
rooms = {}


def generate_room_code():
    """Erzeugt einen eindeutigen sechsstelligen Raumcode."""
    while True:
        code = "".join(
            random.choices(string.ascii_uppercase + string.digits, k=6)
        )
        if code not in rooms:
            return code


def create_player(name):
    return {
        "id": str(uuid.uuid4()),
        "name": name,
        "color": PLAYER_COLORS[
            sum(len(room["players"]) for room in rooms.values())
            % len(PLAYER_COLORS)
        ],
        "lat": None,
        "long": None,
        "alt": None,
        "lastUpdate": None,
        "waypoint": None,
    }


async def send_message(websocket, message):
    await websocket.send_text(json.dumps(message))


async def broadcast(room_code, message, exclude=None):
    """Sendet eine Nachricht an alle Spieler eines Raumes."""
    room = rooms.get(room_code)
    print(f"[DxIsle] Join-Versuch: Raum={room_code} | Existiert={room is not None} | Spieler vorher={len(room['players']) if room else 0}")

    if not room:
        return

    disconnected = []

    for player_id, connection in room["connections"].items():
        if player_id == exclude:
            continue

        try:
            await send_message(connection, message)
        except Exception:
            disconnected.append(player_id)

    for player_id in disconnected:
        room["connections"].pop(player_id, None)
        room["players"].pop(player_id, None)


@app.get("/")
async def home():
    return {
        "name": "DxIsle Backend",
        "status": "online",
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    current_room = None
    current_player = None

    try:
        while True:
            raw_message = await websocket.receive_text()

            try:
                message = json.loads(raw_message)
            except json.JSONDecodeError:
                await send_message(
                    websocket,
                    {"type": "error", "message": "Invalid JSON"}
                )
                continue

            message_type = message.get("type")
            if message_type == "vitals":
                print("[DxIsle] Private Vitaldaten empfangen (werden nicht protokolliert).")
            else:
                print(f"[DxIsle] Nachricht empfangen: {message}")

            # Raum erstellen
            if message_type == "create":

                name = str(message.get("name", "")).strip()

                if not name:
                    await send_message(
                        websocket,
                        {"type": "error", "message": "Name is required"}
                    )
                    continue

                room_code = generate_room_code()
                player = create_player(name)

                rooms[room_code] = {
                    "players": {
                        player["id"]: player
                    },
                    "connections": {
                        player["id"]: websocket
                    },
                }

                current_room = room_code
                current_player = player["id"]
                print(f"[DxIsle] Raum erstellt: {room_code} | Spieler: {name} | Anzahl: {len(rooms[room_code]['players'])}")

                await send_message(
                    websocket,
                    {
                        "type": "created",
                        "room": room_code,
                        "playerId": player["id"],
                        "color": player["color"],
                    }
                )

            # Einem Raum beitreten
            elif message_type == "join":

                room_code = str(
                    message.get("room", "")
                ).strip().upper()

                name = str(message.get("name", "")).strip()

                room = rooms.get(room_code)
                print(f"[DxIsle] Join-Versuch: Raum={room_code} | Existiert={room is not None} | Spieler vorher={len(room['players']) if room else 0}")

                if not name:
                    await send_message(
                        websocket,
                        {"type": "error", "message": "Name is required"}
                    )
                    continue

                if not room:
                    await send_message(
                        websocket,
                        {"type": "error", "message": "Room not found"}
                    )
                    continue

                if len(room["players"]) >= MAX_PLAYERS:
                    await send_message(
                        websocket,
                        {"type": "error", "message": "Room is full"}
                    )
                    continue

                player = create_player(name)

                existing_players = [
                    {
                        "id": p["id"],
                        "name": p["name"],
                        "color": p["color"],
                        "lat": p["lat"],
                        "long": p["long"],
                        "alt": p["alt"],
                        "lastUpdate": p["lastUpdate"],
                    }
                    for p in room["players"].values()
                ]

                room["players"][player["id"]] = player
                room["connections"][player["id"]] = websocket

                print(f"[DxIsle] Spieler hinzugefügt: {name} | Spieler jetzt={len(room['players'])}")

                current_room = room_code
                current_player = player["id"]

                await send_message(
                    websocket,
                    {
                        "type": "joined",
                        "room": room_code,
                        "playerId": player["id"],
                        "color": player["color"],
                        "players": existing_players,
                    }
                )

                print(f"[DxIsle] Joined-Antwort gesendet an: {name}")

                await broadcast(
                    room_code,
                    {
                        "type": "player_joined",
                        "playerId": player["id"],
                        "name": player["name"],
                        "color": player["color"],
                    },
                    exclude=player["id"],
                )

            # Spielerfarbe ändern und an den Raum übertragen
            elif message_type == "set_color":
                if not current_room or not current_player:
                    continue

                room = rooms.get(current_room)
                if not room:
                    continue

                color = str(message.get("color", "")).strip()
                if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
                    await send_message(
                        websocket,
                        {"type": "error", "message": "Invalid marker color"}
                    )
                    continue

                player = room["players"].get(current_player)
                if not player:
                    continue

                player["color"] = color.lower()
                await broadcast(
                    current_room,
                    {
                        "type": "player_color",
                        "playerId": current_player,
                        "color": player["color"],
                    }
                )

            # Position übertragen
            elif message_type == "position":

                if not current_room or not current_player:
                    continue

                room = rooms.get(current_room)

                if not room:
                    continue

                player = room["players"].get(current_player)

                if not player:
                    continue

                player["lat"] = message.get("lat")
                player["long"] = message.get("long")
                player["alt"] = message.get("alt")
                player["lastUpdate"] = datetime.now(
                    timezone.utc
                ).timestamp() * 1000

                await broadcast(
                    current_room,
                    {
                        "type": "update",
                        "playerId": current_player,
                        "lat": player["lat"],
                        "long": player["long"],
                        "alt": player["alt"],
                        "lastUpdate": player["lastUpdate"],
                    }
                )

            # Eigene Survival-Vitals: niemals an den Raum broadcasten.
            # Die Daten werden ausschließlich an genau diese WebSocket-Verbindung
            # zurückgegeben. Sie werden nicht im Raum-/Spielerobjekt gespeichert.
            elif message_type == "vitals":
                if not current_room or not current_player:
                    continue

                room = rooms.get(current_room)
                if not room or room["connections"].get(current_player) is not websocket:
                    continue

                valid = message.get("valid") is True
                if not valid:
                    await send_message(
                        websocket,
                        {
                            "type": "vitals_update",
                            "valid": False,
                            "message": str(message.get("message", "Keine aktuellen lokalen Spieldaten."))[:180],
                        }
                    )
                    continue

                try:
                    values = {
                        key: float(message.get(key))
                        for key in ("health", "food", "water", "growth")
                    }
                except (TypeError, ValueError):
                    continue

                if any(not (0.0 <= value <= 1.0) for value in values.values()):
                    continue

                dinosaur = str(message.get("dinosaur", "")).strip()[:48]
                if not dinosaur:
                    continue

                await send_message(
                    websocket,
                    {
                        "type": "vitals_update",
                        "valid": True,
                        **values,
                        "dinosaur": dinosaur,
                        "modified_local": str(message.get("modified_local", ""))[:16],
                    }
                )

            # Wegpunkt setzen oder entfernen
            elif message_type == "waypoint":

                if not current_room or not current_player:
                    continue

                room = rooms.get(current_room)

                if not room:
                    continue

                player = room["players"].get(current_player)

                if not player:
                    continue

                lat = message.get("lat")
                long = message.get("long")

                if lat is None or long is None:
                    player["waypoint"] = None
                else:
                    player["waypoint"] = {
                        "lat": lat,
                        "long": long,
                    }

                await broadcast(
                    current_room,
                    {
                        "type": "waypoint",
                        "playerId": current_player,
                        "lat": lat,
                        "long": long,
                    }
                )

    except WebSocketDisconnect:
        pass

    finally:
        if current_room and current_player:
            room = rooms.get(current_room)

            if room:
                room["players"].pop(current_player, None)
                room["connections"].pop(current_player, None)

                await broadcast(
                    current_room,
                    {
                        "type": "player_left",
                        "playerId": current_player,
                    }
                )

                if not room["players"]:
                    rooms.pop(current_room, None)

