// ═══════════════════════════════════════════════════════════════════
//  The Isle - Multiplayer Position Tracker (app.js)
//  Room management, WebSocket sync, multi-player map rendering
// ═══════════════════════════════════════════════════════════════════

// ── Language support (German / English) ──
const TRANSLATIONS = {
  en: {
    pageTitle:'DxIsle – Multiplayer Map for The Isle', subtitle:'FIND YOUR FRIENDS IN-GAME', namePlaceholder:'Your name', createRoom:'CREATE ROOM', joinRoom:'JOIN ROOM',
    roomCodePlaceholder:'CODE', join:'JOIN', howItWorks:'HOW IT WORKS ▾',
    howStep1:'1. Enter your name and Create or Join a room', howStep2:'2. Share the 6-letter room code with your friends',
    howStep3:'3. Click Share Screen and select your game window', howStep4:'4. Draw a rectangle around the Asset Location box',
    howStep5:'5. Press Tab in-game to sync your position to the map', howStep6:'6. Right-click the map to drop a waypoint for friends',
    browserNote:'Works in Chrome & Edge. No installs needed.', copy:'copy', copyTitle:'Click to copy', hideCodeTitle:'Hide/show room code',
    connecting:'Connecting...', players:'Players', markerColor:'Marker Color', yourMarker:'Your marker',
    chooseMarkerColor:'Choose your marker color', colorNote:'Color changes are visible to everyone in this room.',
    yourLocation:'Your Location', shareScreen:'SHARE SCREEN', shareGuideTitle:'Select The Isle now', shareGuideIntro:'Your browser selection window will open next. Choose your game window there.', shareGuideTargetTitle:'What you need to select', shareGuideTargetText:'Choose the The Isle window or tab in the browser dialog. If prompted, confirm screen sharing.', shareGuideCancel:'CANCEL', shareGuideContinue:'SELECT GAME WINDOW NOW', guideTitle:'HOW TO USE DXISLE', trackStep1:'1. Join a server in The Isle and press Tab to open the dinosaur menu.',
    trackStep2:'2. Go to the website or open the app and click Share Screen.', trackStep3:'3. Select The Isle application from the dropdown menu.',
    trackStep4:'4. Draw a box around your coordinates.', trackStep5:'5. Your position updates every time you press Tab in the game.', manualCoordinates:'Manual Coordinates',
    apply:'APPLY', mapOverlays:'Map Overlays', migration:'MIGRATION', sanctuaries:'SANCTUARIES', salt:'SALT',
    foodOverlays:'Food Overlays', boar:'BOAR', bunny:'BUNNY', chicken:'CHICKEN', crab:'CRAB', deer:'DEER', frog:'FROG',
    goat:'GOAT', turtle:'TURTLE', leaveRoom:'LEAVE ROOM', disconnected:'(Disconnected)', copied:'copied!',
    enterName:'Enter your name', roomCodeLength:'Room code must be 6 characters',
    failedConnect:'Failed to connect: ', trackingActive:'Tracking (OCR active)',
    trackingStale:'Tracking (last known position)', waitingOCR:'Waiting for OCR data... Press Tab in-game',
    waitingPlayers:'Waiting for players...', shareMapHint:'Share your screen and press Tab in-game',
    startingCapture:'Starting capture...', selectRegion:'Select region...', loadingOCR:'Loading OCR engine...', ocrActive:'OCR ACTIVE',
    shareDenied:'Screen sharing was denied. Click "Share Screen" to try again.',
    captureFailed:'Screen capture failed: ', captureNeedsHttps:'Screen capture requires a modern browser with HTTPS.',
    selectAssetRegion:'Click and drag to select the Asset Location region  |  ESC to cancel',
    waypointSuffix:"'s waypoint", you:'you', updated:'updated'
  },
  de: {
    pageTitle:'DxIsle – Multiplayer-Karte für The Isle', subtitle:'Finde deine Freunde im Spiel', namePlaceholder:'Dein Name', createRoom:'RAUM ERSTELLEN', joinRoom:'RAUM BEITRETEN',
    roomCodePlaceholder:'CODE', join:'BEITRETEN', howItWorks:'SO FUNKTIONIERT ES ▾',
    howStep1:'1. Gib deinen Namen ein und erstelle einen Raum oder tritt einem bei',
    howStep2:'2. Teile den 6-stelligen Raumcode mit deinen Freunden',
    howStep3:'3. Klicke auf Bildschirm teilen und wähle dein Spielfenster',
    howStep4:'4. Ziehe einen Rahmen um den Bereich Asset Location',
    howStep5:'5. Drücke im Spiel Tab, um deine Position auf der Karte zu synchronisieren',
    howStep6:'6. Rechtsklicke auf die Karte, um einen Wegpunkt für Freunde zu setzen',
    browserNote:'Funktioniert mit Chrome und Edge. Keine Installation nötig.', copy:'kopieren',
    copyTitle:'Zum Kopieren klicken', hideCodeTitle:'Raumcode verbergen/anzeigen', connecting:'Verbinde...',
    players:'Spieler', markerColor:'Markerfarbe', yourMarker:'Dein Marker', chooseMarkerColor:'Markerfarbe auswählen',
    colorNote:'Farbänderungen sind für alle in diesem Raum sichtbar.', yourLocation:'Deine Position',
    shareScreen:'BILDSCHIRM TEILEN', shareGuideTitle:'Wähle jetzt The Isle aus', shareGuideIntro:'Gleich öffnet sich das Auswahlfenster deines Browsers. Wähle dort dein Spielfenster aus.', shareGuideTargetTitle:'Das musst du auswählen', shareGuideTargetText:'Wähle im Browserdialog das Fenster oder den Tab von The Isle. Bestätige anschließend die Bildschirmfreigabe, falls du gefragt wirst.', shareGuideCancel:'ABBRECHEN', shareGuideContinue:'JETZT SPIELFENSTER AUSWÄHLEN', guideTitle:'ANLEITUNG', trackStep1:'1. Gehe auf einen Server in The Isle und drücke Tab, um das Dino Menü zu öffnen.',
    trackStep2:'2. Wechsle anschließend zur Website oder zum Programm und klicke auf „Bildschirm teilen“.',
    trackStep3:'3. Wähle die Anwendung The Isle im Dropdown Menü aus.',
    trackStep4:'4. Ziehe nun einen Rahmen um deine Koordinaten.',
    trackStep5:'5. Jedes Mal, wenn du im Spiel Tab drückst, wird deine Position aktualisiert.',
    manualCoordinates:'Koordinaten manuell eingeben', apply:'ÜBERNEHMEN', mapOverlays:'Kartenebenen',
    migration:'MIGRATION', sanctuaries:'SCHUTZGEBIETE', salt:'SALZ', foodOverlays:'Nahrungspunkte',
    boar:'WILDSCHWEIN', bunny:'HASE', chicken:'HUHN', crab:'KRABBE', deer:'HIRSCH', frog:'FROSCH', goat:'ZIEGE',
    turtle:'SCHILDKRÖTE', leaveRoom:'RAUM VERLASSEN', disconnected:'(Getrennt)', copied:'kopiert!',
    enterName:'Bitte gib deinen Namen ein', roomCodeLength:'Der Raumcode muss 6 Zeichen lang sein',
    failedConnect:'Verbindung fehlgeschlagen: ', trackingActive:'Tracking (OCR aktiv)',
    trackingStale:'Tracking (letzte bekannte Position)', waitingOCR:'Warte auf OCR-Daten... Drücke Tab im Spiel',
    waitingPlayers:'Warte auf Spieler...', shareMapHint:'Teile deinen Bildschirm und drücke Tab im Spiel',
    startingCapture:'Bildschirmaufnahme wird gestartet...', selectRegion:'Bereich auswählen...', loadingOCR:'OCR wird geladen...',
    ocrActive:'OCR AKTIV', shareDenied:'Bildschirmfreigabe verweigert. Klicke erneut auf „Bildschirm teilen“.',
    captureFailed:'Bildschirmaufnahme fehlgeschlagen: ', captureNeedsHttps:'Die Bildschirmaufnahme benötigt einen aktuellen Browser und HTTPS.',
    selectAssetRegion:'Klicke und ziehe, um den Bereich Asset Location auszuwählen  |  ESC zum Abbrechen',
    waypointSuffix:' – Wegpunkt', you:'du', updated:'aktualisiert'
  }
};
let currentLanguage = localStorage.getItem('dxisle-language') || 'de';
function t(key) { return (TRANSLATIONS[currentLanguage] && TRANSLATIONS[currentLanguage][key]) || TRANSLATIONS.en[key] || key; }
function setLanguage(language) {
  currentLanguage = language === 'en' ? 'en' : 'de';
  localStorage.setItem('dxisle-language', currentLanguage);
  document.documentElement.lang = currentLanguage;
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  const germanFlag = '<svg viewBox="0 0 60 40" role="img" aria-label="German flag"><rect width="60" height="40" fill="#ffce00"/><rect width="60" height="26.67" fill="#dd0000"/><rect width="60" height="13.33" fill="#000000"/></svg>';
  const ukFlag = '<svg viewBox="0 0 60 40" role="img" aria-label="United Kingdom flag"><rect width="60" height="40" fill="#012169"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" stroke-width="9"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0 V40 M0 20 H60" stroke="#fff" stroke-width="13"/><path d="M30 0 V40 M0 20 H60" stroke="#c8102e" stroke-width="7"/></svg>';
  document.querySelectorAll('#language-flag, .language-flag').forEach(el => { el.innerHTML = currentLanguage === 'de' ? germanFlag : ukFlag; });
  document.querySelectorAll('#language-label, .language-label').forEach(el => { el.textContent = currentLanguage.toUpperCase(); });
  document.querySelectorAll('#language-toggle, .language-toggle').forEach(el => { el.title = currentLanguage === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln'; });
  const capture = document.getElementById('capture-btn');
  if (capture && !ocrRunning) capture.textContent = t('shareScreen');
  if (typeof updateOCRStatus === 'function' && document.getElementById('ocr-dot')) {
    const dot = document.getElementById('ocr-dot');
    if (dot.classList.contains('active')) updateOCRStatus('active');
    else if (dot.classList.contains('stale')) updateOCRStatus('stale');
  }
  renderSidebarIfReady();
}
function renderSidebarIfReady() { if (typeof renderSidebar === 'function' && document.getElementById('player-list')) renderSidebar(); }
function toggleLanguage() { setLanguage(currentLanguage === 'de' ? 'en' : 'de'); }
function closeShareGuide() { const dialog = document.getElementById('screen-share-guide'); if (dialog) dialog.classList.remove('open'); }
async function confirmScreenShare() { closeShareGuide(); await startCaptureAfterGuide(); }

// ── Server Config ──
// For local dev: 'ws://localhost:3000'
// For production: 'wss://your-app.fly.dev'
const WS_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
  ? 'ws://127.0.0.1:8000/ws'
  : 'wss://api.dxisle.de/ws';

// ── Constants ──
const MAX_PLAYERS = 8;
const MAX_TRAIL = 25;
const TRAIL_EXPIRE_MS = 20 * 60 * 1000; // 20 minutes
const WRITE_THROTTLE_MS = 500;

// ── State ──
let ws = null;
let roomCode = null;
let playerId = null;
let playerName = '';
let playerColor = '#5ccfe6';
let players = new Map(); // id → {name, color, lat, long, alt, lastUpdate, trail:[]}

// Map image — bounds in game coordinates (official map grid coords × 1000)
// X = horizontal = Long, Y = vertical = Lat
// Image corners: top-left (Lat=-615, Long=-560), bottom-right (Lat=615, Long=675)
const MAP_BOUNDS = { minX: -560000, maxX: 675000, minY: -615000, maxY: 615000 };
const mapImg = new Image();
mapImg.src = 'map-light.png';
let mapLoaded = false;
mapImg.onload = () => { mapLoaded = true; };

const waterImg = new Image();
waterImg.src = 'water.png';
let waterLoaded = false;
waterImg.onload = () => { waterLoaded = true; };

const mudImg = new Image();
mudImg.src = 'mudOverlay.png';
let mudLoaded = false;
mudImg.onload = () => { mudLoaded = true; };

const structImg = new Image();
structImg.src = 'structures.png';
let structLoaded = false;
structImg.onload = () => { structLoaded = true; };

const migrationImg = new Image();
migrationImg.src = 'migration.png';
let migrationLoaded = false;
migrationImg.onload = () => { migrationLoaded = true; };

const sanctImg = new Image();
sanctImg.src = 'sanctuaries.png';
let sanctLoaded = false;
sanctImg.onload = () => { sanctLoaded = true; };

// Toggle state for optional overlays
let showMigration = false;
let showSanctuaries = false;
let showSalt = false;
let showBoar = false;
let showBunny = false;
let showChicken = false;
let showCrab = false;
let showDeer = false;
let showFrog = false;
let showGoat = false;
let showTurtle = false;

// Salt deposit locations (long × 1000, lat × 1000)
const SALT_LOCATIONS = [
  [-320000, 315000],
  [-136000, 270000],
  [-285000, 130000],
  [-180000, 125000],
  [-92000, 37000],
  [13000, 286000],
  [35000, 403000],
  [123000, 178000],
  [55000, 74000],
  [55000, 72000],
  [54000, 73000],
  [278000, 57000],
  [385000, 142000],
  [332000, 519000],
  [478000, 322000],
  [457000, -51000],
  [541000, -251000],
  [420000, -205000],
  [367000, -270000],
  [468000, -492000],
  [-24000, -384000],
  [49000, -232000],
  [155000, -182000],
  [236000, -323000],
  [230000, -441000],
  [297000, -162000],
  [157000, -53000],
  [-20000, -54000],
  [-152000, -115000],
  [-302000, -25000],
  [-395000, -110000],
];

// Boar sighting locations (long, lat) — extracted from Gateway Isle Map
const BOAR_LOCATIONS = [
  [148000, -390000],
  [198000, -320000],
  [316000, -166000],
  [348000, -230000],
  [-312000, -16000],
  [-86000, 268000],
  [114000, 110000],
  [92000, -314000],
  [286000, 66000],
  [-24000, -374000],
  [64000, 98000],
  [334000, -78000],
  [276000, -232000],
  [-92000, 198000],
  [206000, -374000],
  [190000, -340000],
  [106000, -428000],
  [148000, -280000],
  [184000, 52000],
  [388000, -176000],
  [290000, -206000],
  [68000, 112000],
  [56000, 90000],
  [46000, 98000],
  [-162000, 6000],
  [-394000, 318000],
  [-306000, 244000],
  [178000, -408000],
  [-318000, 82000],
  [462000, -138000],
  [266000, -426000],
];

// Bunny sighting locations (long, lat) — extracted from Gateway Isle Map
const BUNNY_LOCATIONS = [
  [128000, -36000],
  [202000, -42000],
  [-128000, -72000],
  [-108000, 202000],
  [-150000, 234000],
  [-180000, 268000],
  [-200000, 256000],
  [-212000, 246000],
  [-202000, 272000],
  [-232000, 280000],
  [-178000, 178000],
  [-166000, 168000],
  [-80000, -18000],
  [-62000, -22000],
  [-90000, -74000],
  [-122000, -64000],
  [-52000, -202000],
  [-10000, -216000],
  [24000, -174000],
  [-10000, -92000],
  [-18000, -62000],
  [8000, -34000],
  [120000, -50000],
  [134000, -58000],
  [134000, -114000],
  [164000, -130000],
  [204000, -128000],
  [258000, -80000],
  [180000, -12000],
  [210000, 34000],
  [236000, 100000],
  [236000, 102000],
  [302000, -284000],
  [302000, -284000],
  [336000, -286000],
  [344000, -268000],
  [360000, -270000],
  [410000, -286000],
  [386000, -346000],
  [414000, -422000],
  [406000, -456000],
  [368000, -484000],
  [350000, -476000],
  [342000, -408000],
  [290000, -406000],
  [358000, -380000],
  [198000, 48000],
  [200000, 84000],
  [502000, -136000],
  [266000, -282000],
  [262000, -288000],
];

// Chicken sighting locations (long, lat) — extracted from Gateway Isle Map
const CHICKEN_LOCATIONS = [
  [92000, -194000],
  [56000, -118000],
  [330000, -144000],
  [386000, -146000],
  [-116000, -78000],
  [-396000, -116000],
  [-320000, 346000],
  [-206000, 50000],
  [118000, 28000],
  [132000, 240000],
  [456000, -50000],
  [-226000, 244000],
  [530000, -182000],
  [504000, 284000],
  [458000, 338000],
  [478000, 362000],
  [-260000, -374000],
  [310000, -330000],
  [134000, -374000],
  [166000, -304000],
  [128000, -46000],
  [-224000, 158000],
  [-250000, 140000],
  [396000, 196000],
  [414000, 14000],
  [400000, -44000],
  [372000, -142000],
  [328000, -404000],
  [262000, -274000],
];

// Crab sighting locations (long, lat) — extracted from Gateway Isle Map
const CRAB_LOCATIONS = [
  [348000, -12000],
  [432000, -546000],
  [464000, 178000],
  [488000, 154000],
  [538000, 262000],
  [462000, 308000],
  [502000, 340000],
  [440000, 376000],
  [416000, 370000],
  [416000, 442000],
  [310000, 462000],
  [288000, 490000],
  [290000, 502000],
  [366000, 550000],
  [524000, 538000],
  [556000, 440000],
  [514000, 362000],
  [468000, -42000],
  [510000, -26000],
  [426000, -508000],
  [398000, -468000],
  [76000, -330000],
  [-98000, -380000],
  [-280000, -322000],
  [-264000, -400000],
  [-200000, -220000],
  [-294000, -156000],
  [-452000, -218000],
  [-462000, -62000],
  [-440000, -66000],
  [-290000, 110000],
  [-278000, 188000],
  [-382000, 164000],
  [-394000, 182000],
  [-466000, 314000],
  [-448000, 346000],
  [-326000, 370000],
  [-234000, 420000],
  [-170000, 342000],
  [-60000, 384000],
  [182000, 258000],
  [220000, 152000],
  [312000, 94000],
  [468000, 98000],
  [208000, -122000],
  [212000, -110000],
  [-292000, 176000],
];

// Deer sighting locations (long, lat) — extracted from Gateway Isle Map
const DEER_LOCATIONS = [
  [-72000, 282000],
  [-276000, 238000],
  [-134000, 186000],
  [372000, -34000],
  [332000, -88000],
  [-342000, -124000],
  [94000, -180000],
  [120000, -328000],
  [196000, -350000],
  [114000, -354000],
  [132000, 240000],
  [-16000, -114000],
  [466000, 200000],
  [454000, 338000],
  [-252000, -362000],
  [-298000, 330000],
  [-290000, 312000],
  [132000, 222000],
  [120000, -110000],
  [94000, -30000],
  [-132000, 206000],
  [-212000, 254000],
  [-240000, 132000],
  [-354000, 160000],
  [86000, -136000],
  [176000, 158000],
  [440000, -174000],
  [540000, -216000],
  [472000, -222000],
  [488000, -274000],
  [492000, -106000],
  [406000, -68000],
  [334000, -236000],
  [302000, -398000],
  [268000, -278000],
];

// Frog sighting locations (long, lat) — extracted from Gateway Isle Map
const FROG_LOCATIONS = [
  [488000, -138000],
  [508000, -146000],
  [488000, -150000],
  [332000, -128000],
  [322000, -154000],
  [134000, -220000],
  [158000, -168000],
  [-196000, 130000],
  [174000, 92000],
  [-196000, 130000],
  [-296000, 12000],
  [-202000, 136000],
  [-334000, -92000],
  [142000, -390000],
  [114000, -230000],
  [134000, -220000],
  [160000, -198000],
  [154000, -180000],
  [154000, 250000],
  [-202000, 28000],
  [168000, 18000],
  [186000, 52000],
  [206000, 80000],
  [206000, 80000],
  [168000, -18000],
  [-210000, 216000],
  [76000, 322000],
  [126000, 304000],
  [130000, 282000],
  [120000, 242000],
  [110000, 194000],
  [54000, 262000],
  [200000, -152000],
  [222000, -154000],
  [78000, -12000],
  [320000, -156000],
  [184000, -170000],
  [218000, -72000],
  [220000, -58000],
  [148000, 64000],
  [246000, 94000],
  [182000, 52000],
];

// Goat sighting locations (long, lat) — extracted from Gateway Isle Map
const GOAT_LOCATIONS = [
  [-146000, -12000],
  [14000, -114000],
  [68000, -6000],
  [98000, -32000],
  [108000, -124000],
  [50000, -118000],
  [72000, 22000],
  [16000, -112000],
  [-166000, -120000],
  [98000, 26000],
  [98000, 26000],
  [114000, 14000],
  [96000, 98000],
  [-128000, -30000],
  [-116000, -50000],
  [472000, -116000],
  [308000, -412000],
  [316000, -454000],
];

// Turtle sighting locations (long, lat) — extracted from Gateway Isle Map
const TURTLE_LOCATIONS = [
  [348000, -10000],
  [342000, -22000],
  [364000, -38000],
  [190000, 352000],
  [330000, 114000],
  [356000, 140000],
  [466000, 178000],
  [494000, 142000],
  [400000, 374000],
  [410000, 432000],
  [418000, 454000],
  [182000, 260000],
  [404000, 460000],
  [260000, 510000],
  [350000, 538000],
  [434000, 528000],
  [458000, 468000],
  [474000, 456000],
  [464000, -46000],
  [484000, -310000],
  [454000, -420000],
  [452000, -430000],
  [428000, -488000],
  [76000, -340000],
  [-50000, -540000],
  [-276000, -430000],
  [-238000, -184000],
  [-310000, -220000],
  [-452000, -216000],
  [-492000, -132000],
  [-496000, -102000],
  [-492000, -94000],
  [-488000, -94000],
  [-416000, -44000],
  [-310000, 122000],
  [-318000, 118000],
  [-300000, 160000],
  [-300000, 160000],
  [-258000, 210000],
  [-294000, 176000],
  [-394000, 226000],
  [-294000, 374000],
  [-184000, 350000],
  [-92000, 360000],
  [-62000, 378000],
  [-42000, 404000],
  [174000, 292000],
  [206000, 248000],
  [214000, 174000],
  [236000, 134000],
  [488000, -30000],
  [-312000, 164000],
  [200000, -70000],
];

// Map state
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let viewX = 0, viewY = 0, zoom = 0.0008;
let dragging = false, dragStartX = 0, dragStartY = 0, dragViewX = 0, dragViewY = 0;
let autoCenter = true;
let lastWrite = 0;
let mouseWorldX = 0, mouseWorldY = 0;
let mouseOnCanvas = false;
// Waypoints: playerId → {lat, long} or null
let waypoints = new Map();

// Subtle click sound for waypoint placement
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playWaypointSound() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.1);
}

// ── WebSocket ──

function connectWebSocket() {
  return new Promise((resolve, reject) => {
    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      const connectionStatus = document.getElementById('connection-status');
      if (connectionStatus) connectionStatus.textContent = '';
      resolve();
    };

    ws.onerror = () => {
      reject(new Error('Could not connect to server'));
    };

    ws.onclose = () => {
      const connectionStatus = document.getElementById('connection-status');
      if (connectionStatus) connectionStatus.textContent = t('disconnected');
      ws = null;
    };

    ws.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      handleServerMessage(msg);
    };
  });
}

function handleServerMessage(msg) {
  switch (msg.type) {
    case 'created':
      roomCode = msg.room;
      playerId = msg.playerId;
      playerColor = msg.color;
      players.set(playerId, { name: playerName, color: msg.color, lat: null, long: null, alt: null, lastUpdate: Date.now(), trail: [] });
      enterTracker();
      break;

    case 'joined':
      playerId = msg.playerId;
      playerColor = msg.color;

      // Load existing players
      for (const p of msg.players) {
        players.set(p.id, { ...p, trail: [] });
      }

      // Add yourself to the player list
      players.set(playerId, {
        name: playerName,
        color: playerColor,
        lat: null,
        long: null,
        alt: null,
        lastUpdate: Date.now(),
        trail: []
      });

      enterTracker();
      break;

    case 'error':
  showLobbyError(msg.message);
  break;

    case 'room_expired':
      alert(msg.message);
      leaveRoom();
      break;

    case 'player_joined':
      players.set(msg.playerId, { name: msg.name, color: msg.color, lat: null, long: null, alt: null, lastUpdate: Date.now(), trail: [] });
      renderSidebar();
      break;

    case 'player_color': {
      const player = players.get(msg.playerId);
      if (player && /^#[0-9a-fA-F]{6}$/.test(msg.color)) {
        player.color = msg.color;
        if (msg.playerId === playerId) {
          playerColor = msg.color;
          const picker = document.getElementById('player-color');
          if (picker) picker.value = msg.color;
        }
        renderSidebar();
      }
      break;
    }

    case 'update': {
      const p = players.get(msg.playerId);
      if (p) {
        if (msg.lat != null && msg.long != null) {
          const last = p.trail[p.trail.length - 1];
          if (!last || last[0] !== msg.lat || last[1] !== msg.long) {
            p.trail.push([msg.lat, msg.long, Date.now()]);
            if (p.trail.length > MAX_TRAIL) p.trail = p.trail.slice(-MAX_TRAIL);
          }
        }
        p.lat = msg.lat;
        p.long = msg.long;
        p.alt = msg.alt;
        p.lastUpdate = msg.lastUpdate;
      }
      renderSidebar();
      break;
    }

    case 'vitals_update':
      // Diese Nachricht wird vom Backend ausschließlich an die sendende
      // WebSocket-Verbindung zurückgegeben.
      renderOwnVitals(msg);
      break;

    case 'player_left':
      players.delete(msg.playerId);
      waypoints.delete(msg.playerId);
      renderSidebar();
      break;

    case 'waypoint':
      if (msg.lat != null && msg.long != null) {
        waypoints.set(msg.playerId, { lat: msg.lat, long: msg.long });
        playWaypointSound();
      } else {
        waypoints.delete(msg.playerId);
      }
      break;
  }
}

function wsSend(msg) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

// ── Lobby ──

function showJoinInput() {
  const section = document.getElementById('join-section');
  section.style.display = section.style.display === 'none' ? 'block' : 'none';
  if (section.style.display === 'block') {
    document.getElementById('room-code-input').focus();
  }
}

function showLobbyError(msg) {
  const known = { 'Name is required': currentLanguage === 'de' ? 'Bitte gib deinen Namen ein' : 'Enter your name', 'Room not found': currentLanguage === 'de' ? 'Raum nicht gefunden' : 'Room not found', 'Room is full': currentLanguage === 'de' ? 'Der Raum ist voll' : 'Room is full' };
  document.getElementById('lobby-error').textContent = known[msg] || msg;
}

async function createRoom() {
  playerName = document.getElementById('player-name').value.trim();
  if (!playerName) { showLobbyError(t('enterName')); return; }

  try {
    await connectWebSocket();
    wsSend({ type: 'create', name: playerName });
  } catch (e) {
    showLobbyError(t('failedConnect') + e.message);
  }
}

async function joinRoom() {
  playerName = document.getElementById('player-name').value.trim();
  if (!playerName) { showLobbyError(t('enterName')); return; }

  const code = document.getElementById('room-code-input').value.trim().toUpperCase();
  if (code.length !== 6) { showLobbyError(t('roomCodeLength')); return; }

  roomCode = code;

  try {
    await connectWebSocket();
    wsSend({ type: 'join', room: code, name: playerName });
  } catch (e) {
    showLobbyError(t('failedConnect') + e.message);
  }
}

function enterTracker() {
  document.getElementById('lobby').classList.add('hidden');
  document.getElementById('tracker').classList.add('active');
  document.getElementById('room-code-display').textContent = roomCode;
  const colorPicker = document.getElementById('player-color');
  if (colorPicker) {
    colorPicker.value = playerColor;
    colorPicker.disabled = false;
  }
  resize();
  draw();
  renderOwnVitals(ownVitalsState);
}

function leaveRoom() {
  if (ws) { ws.close(); ws = null; }
  stopOCR();
  players.clear();
  roomCode = null;
  playerId = null;
  clearOwnVitals();

  document.getElementById('lobby').classList.remove('hidden');
  document.getElementById('tracker').classList.remove('active');
  document.getElementById('lobby-error').textContent = '';
  document.getElementById('capture-btn').textContent = t('shareScreen');
  document.getElementById('capture-btn').classList.remove('active-capture');
  const colorPicker = document.getElementById('player-color');
  if (colorPicker) {
    colorPicker.value = '#5ccfe6';
    colorPicker.disabled = true;
  }
}

let codeHidden = false;
function toggleCodeVisibility(e) {
  e.stopPropagation();
  codeHidden = !codeHidden;
  const display = document.getElementById('room-code-display');
  const btn = document.getElementById('hide-code-btn');
  if (codeHidden) {
    display.textContent = '******';
    btn.style.color = '#e06c75';
  } else {
    display.textContent = roomCode;
    btn.style.color = '#556';
  }
}

function copyRoomCode() {
  navigator.clipboard.writeText(roomCode).then(() => {
    const badge = document.getElementById('room-badge');
    const hint = badge.querySelector('.copy-hint');
    hint.textContent = t('copied');
    setTimeout(() => { hint.textContent = t('copy'); }, 1500);
  });
}

// ── Player marker customization ──

function changePlayerColor(color) {
  if (!/^#[0-9a-fA-F]{6}$/.test(color) || !playerId) return;

  playerColor = color;
  const localPlayer = players.get(playerId);
  if (localPlayer) localPlayer.color = color;

  wsSend({ type: 'set_color', color });
  renderSidebar();
}

// ── Sidebar ──

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

function formatAgo(ms) {
  const sec = Math.floor(ms / 1000);
  if (sec < 3) return 'now';
  if (sec < 60) return sec + 's ago';
  const min = Math.floor(sec / 60);
  if (min < 60) return min + 'm ago';
  return Math.floor(min / 60) + 'h ago';
}

// Re-render sidebar every second to keep "ago" times fresh
// Also prune expired trail entries
setInterval(() => {
  if (players.size === 0) return;
  const cutoff = Date.now() - TRAIL_EXPIRE_MS;
  for (const [, p] of players) {
    if (p.trail.length > 1 && p.trail[0][2] < cutoff) {
      const fresh = p.trail.filter(t => t[2] >= cutoff);
      // Always keep the last point (current position)
      p.trail = fresh.length > 0 ? fresh : [p.trail[p.trail.length - 1]];
    }
  }
  renderSidebar();
}, 1000);

function renderSidebar() {
  document.getElementById('player-count').textContent = `${players.size}/${MAX_PLAYERS}`;

  const listEl = document.getElementById('player-list');
  listEl.innerHTML = '';
  for (const [id, p] of players) {
    const isStale = p.lastUpdate && (Date.now() - p.lastUpdate > 5000);
    const div = document.createElement('div');
    div.className = 'player-item' + (isStale ? ' player-stale' : '');
    const ago = p.lastUpdate && p.lat != null ? formatAgo(Date.now() - p.lastUpdate) : '';
    div.innerHTML = `
      <span class="player-dot" style="background:${p.color};border:1px solid #000"></span>
      <div style="flex:1;overflow:hidden">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <span class="player-name" style="color:${p.color}">${escapeHtml(p.name)}${id === playerId ? ' (' + t('you') + ')' : ''}</span>
          <span class="player-coords">${p.lat != null ? p.lat.toFixed(0) + ', ' + p.long.toFixed(0) : '---'}</span>
        </div>
        ${ago ? '<div style="color:#556;font-size:9px;margin-top:1px">updated ' + ago + '</div>' : ''}
      </div>
    `;
    listEl.appendChild(div);
  }

  const local = players.get(playerId);
  if (local) {
    document.getElementById('lat-val').textContent = local.lat != null ? local.lat.toFixed(3) : '---';
    document.getElementById('long-val').textContent = local.long != null ? local.long.toFixed(3) : '---';
    document.getElementById('alt-val').textContent = local.alt != null ? local.alt.toFixed(3) : '---';
  }
}

// ── Private Survival Vitals (nur lokale eigene Sitzung) ──

let ownVitalsState = { valid: false };

function ensureOwnVitalsPanel() {
  const map = document.getElementById('map-container');
  if (!map) return null;
  let panel = document.getElementById('dx-own-vitals');
  if (panel) return panel;

  if (!document.getElementById('dx-own-vitals-style')) {
    const style = document.createElement('style');
    style.id = 'dx-own-vitals-style';
    style.textContent = `
      #dx-own-vitals {
        position:absolute; z-index:45; top:14px; left:14px; width:220px;
        padding:12px 13px 10px; color:#eee;
        background:rgba(24,25,27,.94); border:1px solid #484b50;
        border-radius:13px; box-shadow:0 8px 24px rgba(0,0,0,.42);
        font:12px Inter,"Segoe UI",Arial,sans-serif;
        pointer-events:none; backdrop-filter:blur(8px);
        display:none;
      }
      #dx-own-vitals .dx-v-heading {
        display:flex; justify-content:space-between; align-items:center;
        margin-bottom:11px; padding-bottom:8px; border-bottom:1px solid #3b3e42;
        color:#ff922f; font-size:10px; font-weight:900; letter-spacing:1px;
      }
      #dx-own-vitals .dx-v-dot { width:7px; height:7px; border-radius:50%; background:#777; }
      #dx-own-vitals .dx-v-dot.live { background:#83c783; box-shadow:0 0 7px #83c783; }
      #dx-own-vitals .dx-v-row { display:flex; justify-content:space-between; margin:7px 0 4px; }
      #dx-own-vitals .dx-v-row span { color:#c5c7ca; }
      #dx-own-vitals .dx-v-row strong { color:#fff; font-variant-numeric:tabular-nums; }
      #dx-own-vitals .dx-v-track { height:5px; overflow:hidden; background:#383b3f; border-radius:5px; }
      #dx-own-vitals .dx-v-track i { display:block; width:0; height:100%; background:#ff922f; border-radius:5px; }
      #dx-own-vitals-meta { margin-top:10px; color:#92969b; font-size:9px; line-height:1.4; }
    `;
    document.head.appendChild(style);
  }

  panel = document.createElement('section');
  panel.id = 'dx-own-vitals';
  panel.innerHTML = `
    <div class="dx-v-heading"><span>ÜBERLEBENSWERTE · DU</span><span class="dx-v-dot"></span></div>
    <div class="dx-v-row"><span>Leben</span><strong data-v="health">—</strong></div>
    <div class="dx-v-track"><i data-b="health"></i></div>
    <div class="dx-v-row"><span>Essen</span><strong data-v="food">—</strong></div>
    <div class="dx-v-track"><i data-b="food"></i></div>
    <div class="dx-v-row"><span>Trinken</span><strong data-v="water">—</strong></div>
    <div class="dx-v-track"><i data-b="water"></i></div>
    <div class="dx-v-row"><span>Wachstum</span><strong data-v="growth">—</strong></div>
    <div class="dx-v-track"><i data-b="growth"></i></div>
    <div id="dx-own-vitals-meta">Warte auf eigene Spieldaten …</div>`;
  map.appendChild(panel);
  return panel;
}

function renderOwnVitals(payload) {
  ownVitalsState = payload || { valid: false };
  const panel = ensureOwnVitalsPanel();
  if (!panel) return;

  const inRoom = !!(roomCode && playerId && document.getElementById('tracker')?.classList.contains('active'));
  panel.style.display = inRoom ? 'block' : 'none';
  const dot = panel.querySelector('.dx-v-dot');

  for (const key of ['health', 'food', 'water', 'growth']) {
    const label = panel.querySelector(`[data-v="${key}"]`);
    const bar = panel.querySelector(`[data-b="${key}"]`);
    const value = payload && payload.valid ? Number(payload[key]) : null;
    if (label) label.textContent = Number.isFinite(value) ? `${Math.round(value * 100)} %` : '—';
    if (bar) bar.style.width = Number.isFinite(value) ? `${Math.max(0, Math.min(1, value)) * 100}%` : '0%';
  }
  const meta = document.getElementById('dx-own-vitals-meta');
  if (meta) meta.textContent = payload && payload.valid
    ? `${payload.dinosaur || 'Dinosaurier'} · ${payload.modified_local || 'aktuell'}`
    : (payload && payload.message) || 'Keine aktuelle TempData-Datei.';
  if (dot) dot.classList.toggle('live', !!(payload && payload.valid));
}

// Called only by the local PySide6 desktop wrapper.
// The browser-only website never reads local game files.
window.dxIsleSubmitVitals = function(payload) {
  if (!ws || ws.readyState !== WebSocket.OPEN || !playerId || !roomCode) return;
  wsSend({ type: 'vitals', ...payload });
};

function clearOwnVitals() {
  ownVitalsState = { valid: false };
  renderOwnVitals({ valid: false, message: 'Keine aktuellen lokalen Spieldaten.' });
}

// ── Position Update (called from ocr.js) ──

function updateMyPosition(lat, long, alt) {
  if (!ws || !playerId) return;

  const now = Date.now();
  if (now - lastWrite < WRITE_THROTTLE_MS) return;
  lastWrite = now;

  // Update local player trail immediately (don't wait for server echo)
  const local = players.get(playerId);
  if (local) {
    const last = local.trail[local.trail.length - 1];
    if (!last || last[0] !== lat || last[1] !== long) {
      local.trail.push([lat, long, Date.now()]);
      if (local.trail.length > MAX_TRAIL) local.trail = local.trail.slice(-MAX_TRAIL);
    }
    local.lat = lat;
    local.long = long;
    local.alt = alt;
    local.lastUpdate = now;
  }

  wsSend({ type: 'position', lat, long, alt });
  renderSidebar();
}

function clearMyTrail() {
  const local = players.get(playerId);
  if (local) local.trail = [];
}

function updateOCRStatus(status) {
  const dot = document.getElementById('ocr-dot');
  dot.className = 'ocr-dot ' + status;

  const statusEl = document.getElementById('status');
  if (status === 'active') {
    statusEl.textContent = t('trackingActive');
    statusEl.className = '';
  } else if (status === 'stale') {
    statusEl.textContent = t('trackingStale');
    statusEl.className = '';
  } else {
    statusEl.textContent = t('waitingOCR');
    statusEl.className = 'detecting';
  }
}

// ── Manual Coordinates ──

function applyManualCoords() {
  const input = document.getElementById('manual-coords');
  const raw = input.value.trim();
  if (!raw) return;

  // Split on comma followed by whitespace (value separator)
  // Commas within numbers (thousands separators) are NOT followed by spaces
  const parts = raw.split(/,\s+/);
  if (parts.length < 2) {
    input.style.borderColor = '#e06c75';
    setTimeout(() => input.style.borderColor = '#1a3a4a', 1500);
    return;
  }

  const lat = parseFloat(parts[0].replace(/,/g, ''));
  const long = parseFloat(parts[1].replace(/,/g, ''));
  const alt = parts[2] ? parseFloat(parts[2].replace(/,/g, '')) : null;

  if (isNaN(lat) || isNaN(long)) {
    input.style.borderColor = '#e06c75';
    setTimeout(() => input.style.borderColor = '#1a3a4a', 1500);
    return;
  }

  // Update OCR lastCoords so jump filter doesn't reject future OCR reads near this position
  lastCoords = { lat, long, alt };

  updateMyPosition(lat, long, alt);
  updateOCRStatus('active');

  input.style.borderColor = '#2a6a3a';
  setTimeout(() => input.style.borderColor = '#1a3a4a', 1500);
}

// ── Canvas / Map ──

function resize() {
  if (!canvas.parentElement) return;
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resize);

canvas.addEventListener('mousedown', e => {
  dragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragViewX = viewX;
  dragViewY = viewY;
  autoCenter = false;
});
canvas.addEventListener('mousemove', e => {
  if (!dragging) return;
  viewX = dragViewX + (e.clientX - dragStartX) / zoom;
  viewY = dragViewY + (e.clientY - dragStartY) / zoom;
});
canvas.addEventListener('mouseup', () => dragging = false);
canvas.addEventListener('mouseleave', () => dragging = false);
canvas.addEventListener('wheel', e => {
  const factor = e.deltaY > 0 ? 0.85 : 1.18;
  zoom *= factor;
  zoom = Math.max(0.0002, Math.min(0.1, zoom));
  e.preventDefault();
});
canvas.addEventListener('dblclick', () => { autoCenter = true; });
canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  if (!playerId) return;
  const rect = canvas.getBoundingClientRect();
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
  const wLong = (sx - cx) / zoom - viewX;
  const wLat = (sy - cy) / zoom - viewY;
  // If already have a waypoint near where we clicked, clear it
  const existing = waypoints.get(playerId);
  if (existing) {
    const [ex, ey] = worldToScreen(existing.long, existing.lat);
    const dist = Math.sqrt((sx - ex) ** 2 + (sy - ey) ** 2);
    if (dist < 30) {
      waypoints.delete(playerId);
      wsSend({ type: 'waypoint', lat: null, long: null });
      return;
    }
  }
  waypoints.set(playerId, { lat: wLat, long: wLong });
  wsSend({ type: 'waypoint', lat: wLat, long: wLong });
});
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
  mouseWorldX = (sx - cx) / zoom - viewX;
  mouseWorldY = (sy - cy) / zoom - viewY;
  mouseOnCanvas = true;
});
canvas.addEventListener('mouseleave', () => { mouseOnCanvas = false; });

function worldToScreen(wx, wy) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  return [
    cx + (wx + viewX) * zoom,
    cy + (wy + viewY) * zoom  // Y not flipped — matches game convention (positive = south)
  ];
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function draw() {
  if (!document.getElementById('tracker').classList.contains('active')) {
    requestAnimationFrame(draw);
    return;
  }

  ctx.fillStyle = '#0a0e17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let anyReady = false;
  for (const [, p] of players) {
    if (p.lat != null) { anyReady = true; break; }
  }

  if (!anyReady && players.size === 0) {
    ctx.fillStyle = '#5ccfe6';
    ctx.font = '16px Consolas';
    ctx.textAlign = 'center';
    ctx.fillText(t('waitingPlayers'), canvas.width / 2, canvas.height / 2);
    requestAnimationFrame(draw);
    return;
  }

  // Map image
  if (mapLoaded) {
    const [mapSX, mapSY] = worldToScreen(MAP_BOUNDS.minX, MAP_BOUNDS.minY); // top-left (NW corner)
    const [mapEX, mapEY] = worldToScreen(MAP_BOUNDS.maxX, MAP_BOUNDS.maxY); // bottom-right (SE corner)
    const mapW = mapEX - mapSX;
    const mapH = mapEY - mapSY;
    ctx.globalAlpha = 0.85;
    ctx.drawImage(mapImg, mapSX, mapSY, mapW, mapH);
    if (waterLoaded) {
      ctx.drawImage(waterImg, mapSX, mapSY, mapW, mapH);
    }
    if (mudLoaded) {
      ctx.drawImage(mudImg, mapSX, mapSY, mapW, mapH);
    }
    if (structLoaded) {
      ctx.drawImage(structImg, mapSX, mapSY, mapW, mapH);
    }
    if (showMigration && migrationLoaded) {
      ctx.drawImage(migrationImg, mapSX, mapSY, mapW, mapH);
    }
    if (showSanctuaries && sanctLoaded) {
      ctx.drawImage(sanctImg, mapSX, mapSY, mapW, mapH);
    }
    if (showSalt) {
      for (const [lng, lat] of SALT_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(255, 105, 180, 0.7)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 105, 180, 0.9)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showBoar) {
      for (const [lng, lat] of BOAR_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(255, 140, 0, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showBunny) {
      for (const [lng, lat] of BUNNY_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(144, 238, 144, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showChicken) {
      for (const [lng, lat] of CHICKEN_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(255, 255, 0, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showCrab) {
      for (const [lng, lat] of CRAB_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(255, 69, 69, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showDeer) {
      for (const [lng, lat] of DEER_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(180, 130, 70, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showFrog) {
      for (const [lng, lat] of FROG_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(0, 200, 80, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showGoat) {
      for (const [lng, lat] of GOAT_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(200, 200, 200, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (showTurtle) {
      for (const [lng, lat] of TURTLE_LOCATIONS) {
        const [sx, sy] = worldToScreen(lng, lat);
        ctx.fillStyle = 'rgba(0, 180, 180, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1.0;
  }

  // Grid
  const startWX = -viewX - canvas.width / 2 / zoom;
  const endWX = -viewX + canvas.width / 2 / zoom;
  const startWY = -viewY - canvas.height / 2 / zoom;
  const endWY = -viewY + canvas.height / 2 / zoom;

  // Major grid — 100k game units = 100 on official map
  const majorGrid = 100000;
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let gx = Math.floor(startWX / majorGrid) * majorGrid; gx < endWX; gx += majorGrid) {
    const [sx] = worldToScreen(gx, 0);
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, canvas.height); ctx.stroke();
  }
  for (let gy = Math.floor(startWY / majorGrid) * majorGrid; gy < endWY; gy += majorGrid) {
    const [, sy] = worldToScreen(0, gy);
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(canvas.width, sy); ctx.stroke();
  }

  // Minor grid — 50k game units = 50 on official map (subdivides major grid)
  const minorGrid = 50000;
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.05)';
  for (let gx = Math.floor(startWX / minorGrid) * minorGrid; gx < endWX; gx += minorGrid) {
    if (gx % majorGrid === 0) continue; // skip major lines
    const [sx] = worldToScreen(gx, 0);
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, canvas.height); ctx.stroke();
  }
  for (let gy = Math.floor(startWY / minorGrid) * minorGrid; gy < endWY; gy += minorGrid) {
    if (gy % majorGrid === 0) continue;
    const [, sy] = worldToScreen(0, gy);
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(canvas.width, sy); ctx.stroke();
  }

  // Grid labels — major (bold white) and minor (smaller, dimmer)
  // Major labels (every 100)
  ctx.font = 'bold 11px Consolas';
  ctx.textAlign = 'left';
  for (let gx = Math.floor(startWX / majorGrid) * majorGrid; gx < endWX; gx += majorGrid) {
    const [sx] = worldToScreen(gx, startWY);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeText((gx / 1000).toFixed(0), sx + 2, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillText((gx / 1000).toFixed(0), sx + 2, 14);
  }
  ctx.textAlign = 'right';
  for (let gy = Math.floor(startWY / majorGrid) * majorGrid; gy < endWY; gy += majorGrid) {
    const [, sy] = worldToScreen(startWX, gy);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeText((gy / 1000).toFixed(0), 30, sy - 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillText((gy / 1000).toFixed(0), 30, sy - 2);
  }
  // Minor labels (every 50, skip majors)
  ctx.font = '9px Consolas';
  ctx.textAlign = 'left';
  for (let gx = Math.floor(startWX / minorGrid) * minorGrid; gx < endWX; gx += minorGrid) {
    if (gx % majorGrid === 0) continue;
    const [sx] = worldToScreen(gx, startWY);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeText((gx / 1000).toFixed(0), sx + 2, 14);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillText((gx / 1000).toFixed(0), sx + 2, 14);
  }
  ctx.textAlign = 'right';
  for (let gy = Math.floor(startWY / minorGrid) * minorGrid; gy < endWY; gy += minorGrid) {
    if (gy % majorGrid === 0) continue;
    const [, sy] = worldToScreen(startWX, gy);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeText((gy / 1000).toFixed(0), 30, sy - 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillText((gy / 1000).toFixed(0), 30, sy - 2);
  }

  // Sector labels (name, long × 1000, lat × 1000)
  const SECTOR_LABELS = [
    ['Jungle I Sector', 94910, -74000],
    ['Water Access', 56000, -214000],
    ['Northern Jungle', 181000, -359000],
    ['North Lake', 326000, -384000],
    ['East Swamp', 471000, -134000],
    ['Swamps', 71000, 256000],
    ['South Plains', -124000, 171000],
    ['West Rail Access', -239000, 31000],
    ['Highlands J Sector', -119000, -29000],
    ['West Access', -384000, -134000],
    ['Northwest Ridge', -104000, -309000],
  ];
  ctx.font = 'bold 16px Consolas';
  ctx.textAlign = 'center';
  for (const [label, lng, lat] of SECTOR_LABELS) {
    const [sx, sy] = worldToScreen(lng, lat);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(label, sx, sy);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillText(label, sx, sy);
  }

  // Building labels (smaller, less prominent)
  const BUILDING_LABELS = [
    ['D10', -22000, -399000],
    ['C14', 208000, -424000],
    ['Port', 478000, -264000],
    ['Volcano Bunker', 283000, -234000],
    ['I12', 86910, -104000],
    ['K15', 253910, 31000],
    ['Swamp Tunnel', 124910, 118000],
    ['Entrance', 24910, 103000],
    ['Perimeter', -40090, 118000],
    ['H4', -300090, -142000],
    ['North Dome', -110090, -182000],
  ];
  ctx.font = '11px Consolas';
  ctx.textAlign = 'center';
  for (const [label, lng, lat] of BUILDING_LABELS) {
    const [sx, sy] = worldToScreen(lng, lat);
    ctx.strokeStyle = 'rgba(120, 50, 180, 0.9)';
    ctx.lineWidth = 3;
    ctx.strokeText(label, sx, sy);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillText(label, sx, sy);
  }

  // Draw all players
  for (const [id, p] of players) {
    const color = p.color || '#5ccfe6';
    const isLocal = id === playerId;

    // Trail line (trail stores [lat, long], worldToScreen takes (long, lat))
    if (p.trail.length > 1) {
      ctx.strokeStyle = hexToRgba(color, 0.3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      const [sx0, sy0] = worldToScreen(p.trail[0][1], p.trail[0][0]);
      ctx.moveTo(sx0, sy0);
      for (let i = 1; i < p.trail.length; i++) {
        const [sx, sy] = worldToScreen(p.trail[i][1], p.trail[i][0]);
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Trail dots (last 50)
      for (let i = Math.max(0, p.trail.length - 50); i < p.trail.length; i++) {
        const [sx, sy] = worldToScreen(p.trail[i][1], p.trail[i][0]);
        const alpha = (i - p.trail.length + 50) / 50;
        ctx.fillStyle = hexToRgba(color, Math.max(0.1, alpha * 0.6));
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Position marker (long=horizontal, lat=vertical)
    if (p.lat != null && p.long != null) {
      const [px, py] = worldToScreen(p.long, p.lat);

      // Blinking halo for visibility
      const pulse = (Math.sin(Date.now() / 400 + (isLocal ? 0 : 2)) + 1) / 2; // 0-1
      const haloRadius = (isLocal ? 22 : 18) + pulse * 8;
      ctx.fillStyle = hexToRgba(color, 0.06 + pulse * 0.1);
      ctx.beginPath();
      ctx.arc(px, py, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Static glow
      ctx.fillStyle = hexToRgba(color, 0.15);
      ctx.beginPath();
      ctx.arc(px, py, isLocal ? 16 : 12, 0, Math.PI * 2);
      ctx.fill();

      // Inner dot
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, isLocal ? 6 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Name label with black outline for readability
      ctx.font = '11px Consolas';
      ctx.textAlign = 'center';
      const ago = p.lastUpdate ? formatAgo(Date.now() - p.lastUpdate) : '';
      const playerLabel = p.name + (ago ? '  ' + ago : '');
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#000000';
      ctx.strokeText(playerLabel, px, py - 16);
      ctx.fillStyle = color;
      ctx.fillText(playerLabel, px, py - 16);
    }
  }

  // Waypoints
  for (const [id, wp] of waypoints) {
    const p = players.get(id);
    if (!p || wp.lat == null) continue;
    const color = p.color || '#5ccfe6';
    const [wx, wy] = worldToScreen(wp.long, wp.lat);
    const pulse = (Math.sin(Date.now() / 300) + 1) / 2;

    // Pulsing outer ring
    const ringRadius = 12 + pulse * 6;
    ctx.strokeStyle = hexToRgba(color, 0.3 + pulse * 0.4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner diamond shape
    const size = 8;
    ctx.fillStyle = hexToRgba(color, 0.8);
    ctx.beginPath();
    ctx.moveTo(wx, wy - size);
    ctx.lineTo(wx + size, wy);
    ctx.lineTo(wx, wy + size);
    ctx.lineTo(wx - size, wy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Label
    ctx.font = '10px Consolas';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeText(p.name + t('waypointSuffix'), wx, wy - 20);
    ctx.fillStyle = color;
    ctx.fillText(p.name + t('waypointSuffix'), wx, wy - 20);

    // Dashed line from player to waypoint
    if (p.lat != null && p.long != null) {
      const [px, py] = worldToScreen(p.long, p.lat);
      ctx.strokeStyle = hexToRgba(color, 0.25);
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Hint text
  const local = players.get(playerId);
  if (!local || local.lat == null) {
    ctx.fillStyle = '#f0c674';
    ctx.font = '14px Consolas';
    ctx.textAlign = 'center';
    ctx.fillText(t('shareMapHint'), canvas.width / 2, 30);
  }

  // Cursor coordinates
  if (mouseOnCanvas) {
    const coordText = `${(mouseWorldY / 1000).toFixed(0)}, ${(mouseWorldX / 1000).toFixed(0)}`;
    ctx.font = 'bold 13px Consolas';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(coordText, canvas.width / 2, canvas.height - 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillText(coordText, canvas.width / 2, canvas.height - 12);
  }

  // Auto-center on local player (X=Long, Y=Lat)
  if (autoCenter && local && local.lat != null && local.long != null) {
    viewX = -local.long;
    viewY = -local.lat;
  }

  requestAnimationFrame(draw);
}

// ── Overlay Toggles ──

function toggleMigration() {
  showMigration = !showMigration;
  const btn = document.getElementById('toggle-migration');
  btn.classList.toggle('active-capture', showMigration);
}

function toggleSanctuaries() {
  showSanctuaries = !showSanctuaries;
  const btn = document.getElementById('toggle-sanctuaries');
  btn.classList.toggle('active-capture', showSanctuaries);
}

function toggleSalt() {
  showSalt = !showSalt;
  const btn = document.getElementById('toggle-salt');
  btn.classList.toggle('active-capture', showSalt);
}

function toggleBoar() {
  showBoar = !showBoar;
  const btn = document.getElementById('toggle-boar');
  btn.classList.toggle('active-capture', showBoar);
}

function toggleBunny() {
  showBunny = !showBunny;
  const btn = document.getElementById('toggle-bunny');
  btn.classList.toggle('active-capture', showBunny);
}

function toggleChicken() {
  showChicken = !showChicken;
  const btn = document.getElementById('toggle-chicken');
  btn.classList.toggle('active-capture', showChicken);
}

function toggleCrab() {
  showCrab = !showCrab;
  const btn = document.getElementById('toggle-crab');
  btn.classList.toggle('active-capture', showCrab);
}

function toggleDeer() {
  showDeer = !showDeer;
  const btn = document.getElementById('toggle-deer');
  btn.classList.toggle('active-capture', showDeer);
}

function toggleFrog() {
  showFrog = !showFrog;
  const btn = document.getElementById('toggle-frog');
  btn.classList.toggle('active-capture', showFrog);
}

function toggleGoat() {
  showGoat = !showGoat;
  const btn = document.getElementById('toggle-goat');
  btn.classList.toggle('active-capture', showGoat);
}

function toggleTurtle() {
  showTurtle = !showTurtle;
  const btn = document.getElementById('toggle-turtle');
  btn.classList.toggle('active-capture', showTurtle);
}

// ── Keyboard shortcuts ──
document.getElementById('room-code-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') joinRoom();
});
document.getElementById('player-name').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const joinSection = document.getElementById('join-section');
    if (joinSection.style.display === 'block') {
      document.getElementById('room-code-input').focus();
    }
  }
});
document.getElementById('manual-coords').addEventListener('keydown', e => {
  if (e.key === 'Enter') applyManualCoords();
});


// Apply the saved language after all UI functions and state are initialized.
setLanguage(currentLanguage);
