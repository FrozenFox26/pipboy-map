
/* ==========================================
   PIP-BOY MODEL 3000 X1
   Vault 82 Cartographic System
   ========================================== */

// MAP CONFIGURATIONS

const maps = {
    world: {
        image: "assets/map/world-map.png",
        width: 2674,
        height: 2935,
        startingZoomAdjustment: 2.05
    },

    cleveland: {
        image: "assets/map/cleveland-map.png",
        width: 2048,
        height: 1559,
        startingZoomAdjustment: 1.05
    }
};

// ZOOM SETTINGS

const maximumZoomStep = 8;
const zoomStepSize = 1;

// ==========================================
// AUDIO CONFIGURATION
// ==========================================

// Wheel click

const tunerSound = new Audio(
    "assets/audio/ui_pipboy_tuner.wav"
);

tunerSound.volume = 1.0;

// Random static pool

const staticSounds = [
    "ui_static_c_01.wav",
    "ui_static_c_02.wav",
    "ui_static_c_03.wav",
    "ui_static_c_04.wav",
    "ui_static_c_05.wav",
    "ui_static_d_01.wav",
    "ui_static_d_02.wav",
    "ui_static_d_03.wav",
    "ui_static_d_04.wav",
    "ui_static_d_05.wav"
].map(filename => {

    const sound = new Audio(
        `assets/audio/static/${filename}`
    );

    sound.volume = 0.18;

    return sound;
});

// PLAY WHEEL AUDIO

function playPipBoySounds() {

    tunerSound.currentTime = 0;
    tunerSound.play().catch(() => {});

    const randomIndex = Math.floor(
        Math.random() * staticSounds.length
    );

    const staticSound = staticSounds[randomIndex];

    staticSound.currentTime = 0;
    staticSound.play().catch(() => {});
}

// ==========================================
// STARTUP AUDIO
// ==========================================

let bootAudioContext = null;

function startBootAudio() {

    const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContextClass) return;

    try {

        bootAudioContext = new AudioContextClass();

        bootAudioContext.resume().then(() => {

            if (bootFinished) return;

            const now = bootAudioContext.currentTime;

            const hum = bootAudioContext.createOscillator();
            const humGain = bootAudioContext.createGain();

            hum.type = "sawtooth";
            hum.frequency.setValueAtTime(65, now);
            hum.frequency.exponentialRampToValueAtTime(
                90,
                now + 1.2
            );

            humGain.gain.setValueAtTime(0.0001, now);
            humGain.gain.linearRampToValueAtTime(
                0.035,
                now + 0.25
            );
            humGain.gain.linearRampToValueAtTime(
                0.0001,
                now + 1.4
            );

            hum.connect(humGain);
            humGain.connect(bootAudioContext.destination);

            hum.start(now);
            hum.stop(now + 1.5);

        }).catch(() => {});

    } catch (error) {

        console.warn("Startup audio unavailable.");

    }
}

// Individual electronic confirmation chirps

function playBootChirp() {

    if (!bootAudioContext ||
        bootAudioContext.state !== "running") return;

    const now = bootAudioContext.currentTime;

    const oscillator = bootAudioContext.createOscillator();
    const gain = bootAudioContext.createGain();

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(740, now);
    oscillator.frequency.setValueAtTime(980, now + 0.07);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.18
    );

    oscillator.connect(gain);
    gain.connect(bootAudioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.2);
}

// ==========================================
// BOOT SEQUENCE
// ==========================================

const bootScreen = document.getElementById("boot-screen");
const bootMessages = document.getElementById("boot-messages");
const bootReady = document.getElementById("boot-ready");

const bootLines = [
    "VITAL SIGNS",
    "NEURAL MESH CONNECTION",
    "CARTOGRAPHIC DATABASE",
    "MAP INTERFACE",
    "VAULT 82 NETWORK"
];

const bootStatuses = [
    "DETERIORATING",
    "COMPROMISED",
    "CORRUPTED",
    "ONLINE",
    "ONLINE"
];

let bootTimers = [];
let bootFinished = false;

// ==========================================
// TYPEWRITER EFFECT
// ==========================================

function typeBootLine(message, status) {

    if (bootFinished) return;

    const line = document.createElement("div");
    line.className = "boot-line";

    const label = document.createElement("span");
    label.className = "boot-label";

    const leader = document.createElement("span");
    leader.className = "boot-leader";

    const statusElement = document.createElement("span");
    statusElement.className = "boot-status";
    statusElement.textContent = status;
    statusElement.style.visibility = "hidden";

    line.appendChild(label);
    line.appendChild(leader);
    line.appendChild(statusElement);

    bootMessages.appendChild(line);

    let characterIndex = 0;
    let dotCount = 0;

    // Type the diagnostic label

    function typeCharacter() {

        if (bootFinished) return;

        if (characterIndex < message.length) {

            label.textContent += message[characterIndex];
            characterIndex++;

            const timer = setTimeout(typeCharacter, 25);
            bootTimers.push(timer);

            return;
        }

        typeDots();
    }

    // Animate the dotted leader

    function typeDots() {

        if (bootFinished) return;

        if (dotCount < 6) {

            leader.textContent += ".";
            dotCount++;

            const timer = setTimeout(typeDots, 22);
            bootTimers.push(timer);

            return;
        }

        statusElement.style.visibility = "visible";

        playBootChirp();
    }

    typeCharacter();
}

// FINISH BOOT

function finishBoot() {

    if (bootFinished) return;

    bootFinished = true;

    bootTimers.forEach(timer => clearTimeout(timer));

    bootScreen.classList.add("boot-hidden");

    setTimeout(() => {
        bootScreen.style.display = "none";
    }, 750);

    if (bootAudioContext &&
        bootAudioContext.state === "running") {

        bootAudioContext.close().catch(() => {});

    }
}

// RUN BOOT SEQUENCE

function startBoot() {

    startBootAudio();

    bootLines.forEach((message, index) => {

        const timer = setTimeout(() => {

            if (bootFinished) return;

            typeBootLine(
                message,
                bootStatuses[index]
            );

        }, 500 + (index * 550));

        bootTimers.push(timer);
    });

    const readyTimer = setTimeout(() => {

        if (bootFinished) return;

        bootReady.classList.add("visible");

        playBootChirp();

    }, 3500);

    bootTimers.push(readyTimer);

    const finishTimer = setTimeout(() => {

        finishBoot();

    }, 4300);

    bootTimers.push(finishTimer);
}

// CLICK SCREEN TO SKIP

bootScreen.addEventListener("click", finishBoot);

// ==========================================
// INITIALIZE MAP
// ==========================================

const map = L.map("map", {
    crs: L.CRS.Simple,

    zoomSnap: zoomStepSize,
    zoomDelta: zoomStepSize,

    zoomControl: false,
    attributionControl: false,

    maxBoundsViscosity: 1
});

// MAP STATE

let currentMapName = "world";
let currentOverlay = null;

const savedViews = {
    world: null,
    cleveland: null
};

// GET MAP BOUNDS

function getMapBounds(mapData) {
    return [
        [0, 0],
        [mapData.height, mapData.width]
    ];
}

// CALCULATE STARTING ZOOM

function getStartingZoom(bounds, adjustment) {
    return map.getBoundsZoom(bounds, true)
        - Math.log2(adjustment);
}

// DISPLAY MAP

function displayMap(mapName) {

    const mapData = maps[mapName];
    const bounds = getMapBounds(mapData);

    if (currentOverlay) {

        savedViews[currentMapName] = {
            center: map.getCenter(),
            zoom: map.getZoom()
        };

        map.removeLayer(currentOverlay);
    }

    currentOverlay = L.imageOverlay(
        mapData.image,
        bounds
    ).addTo(map);

    currentMapName = mapName;

    const startingZoom = getStartingZoom(
        bounds,
        mapData.startingZoomAdjustment
    );

    map.setMinZoom(startingZoom);

    map.setMaxZoom(
        startingZoom + (maximumZoomStep - 2)
    );

    if (savedViews[mapName]) {

        map.setView(
            savedViews[mapName].center,
            savedViews[mapName].zoom
        );

    } else {

        const mapCenter = [
            mapData.height / 2,
            mapData.width / 2
        ];

        map.setView(mapCenter, startingZoom);

    }

    map.setMaxBounds(bounds);
}

// ==========================================
// MAP SWITCH BUTTON
// ==========================================

const mapSwitchButton = document.getElementById("map-switch");

mapSwitchButton.addEventListener("click", () => {

    playPipBoySounds();

    const nextMap =
        currentMapName === "world"
            ? "cleveland"
            : "world";

    displayMap(nextMap);

});

// ==========================================
// HANDLE WINDOW RESIZING
// ==========================================

window.addEventListener("resize", () => {

    map.invalidateSize();

    const mapData = maps[currentMapName];
    const bounds = getMapBounds(mapData);

    const newStartingZoom = getStartingZoom(
        bounds,
        mapData.startingZoomAdjustment
    );

    map.setMinZoom(newStartingZoom);

    map.setMaxZoom(
        newStartingZoom + (maximumZoomStep - 2)
    );

    map.setMaxBounds(bounds);

});

// ==========================================
// STARTUP
// ==========================================

displayMap("world");

startBoot();

console.log("PIP-BOY MODEL 3000 X1");
console.log("Vault 82 cartographic system online.");
console.log("Map switching system online.");
console.log("Pip-Boy audio system online.");
console.log("Startup sequence initiated.");
