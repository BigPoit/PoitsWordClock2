document.addEventListener("DOMContentLoaded", function () {
    // ===========================
    // Globals and helpers
    // ===========================
    let wsEffect;
    let effectData = null;
    let activeEffect;
    let clockTimer;
    let pendingClock;
    let clockInFlight;
    let lastClockSend = -Infinity;
    let clockImmediate = false;
    let pendingClockPersist = false;
    let clockInFlightPersist = false;

    function wsSendText(text) {
        if (wsEffect && wsEffect.readyState === WebSocket.OPEN) {
            wsEffect.send(text);
        } else {
            setStatus("Geen verbinding: opdracht niet verzonden.", true);
        }
    }

    function wsSendJSON(payload) {
        if (wsEffect && wsEffect.readyState === WebSocket.OPEN) {
            wsEffect.send(JSON.stringify(payload));
        } else {
            setStatus("Geen verbinding: opdracht niet verzonden.", true);
        }
    }

    // ===========================
    // DOM elements
    // ===========================
    const HETISynSlider             = document.getElementById("HETIS-yn");
    const brightnessClockSlider     = document.getElementById("brightness-clock");
    const brightnessClockValue      = document.getElementById("brightness-clock-value");
    const clockTransition           = document.getElementById("clock-transition");
    const clockColor                = document.getElementById("clock-color");
    const clockPalette              = document.getElementById("clock-palette");
    const clockPaletteSpeed         = document.getElementById("clock-palette-speed");
    const clockPaletteSpeedValue    = document.getElementById("clock-palette-speed-value");

    const scrollOptions             = document.getElementById("scroll-options");
    const scrollText                = document.getElementById("scroll-text");
    const scrollDuration            = document.getElementById("scroll-duration");
    const scrollSpeedSlider         = document.getElementById("scroll-speed");
    const scrollSpeedValue          = document.getElementById("scroll-speed-value");
    const scrollBrightnessSlider    = document.getElementById("scroll-brightness");
    const scrollBrightnessValue     = document.getElementById("scroll-brightness-value");

    const rainbowControls           = document.getElementById("rainbowControls");
    const rainbowSpeedSlider        = document.getElementById("rainbow-speed");
    const rainbowSpeedValue         = document.getElementById("rainbow-speed-value");
    const brightnessRainbowSlider   = document.getElementById("brightness-rainbow");
    const brightnessRainbowValue    = document.getElementById("brightness-rainbow-value");

    const matrixControls            = document.getElementById("matrixControls");
    const matrixSpeedSlider         = document.getElementById("matrix-speed");
    const matrixSpeedValue          = document.getElementById("matrix-speed-value");
    const brightnessMatrixSlider    = document.getElementById("brightness-matrix");
    const brightnessMatrixValue     = document.getElementById("brightness-matrix-value");
    const matrixTrail               = document.getElementById("matrix-trail");
    const matrixTrailValue          = document.getElementById("matrix-trail-value");

    const fireControls              = document.getElementById("fireControls");
    const fireSpeedSlider           = document.getElementById("fire-speed");
    const fireSpeedValue            = document.getElementById("fire-speed-value");
    const fireIntensitySlider       = document.getElementById("fire-intensity");
    const fireIntensityValue        = document.getElementById("fire-intensity-value");
    const brightnessFireSlider      = document.getElementById("brightness-fire");
    const brightnessFireValue       = document.getElementById("brightness-fire-value");

    const wavesControls             = document.getElementById("wavesControls");
    const wavePalette               = document.getElementById("wave-palette");
    const waveSpeedSlider           = document.getElementById("wave-speed");
    const waveSpeedValue            = document.getElementById("wave-speed-value");
    const waveScrollSlider          = document.getElementById("wave-scroll");
    const waveScrollValue           = document.getElementById("wave-scroll-value");
    const waveColorShiftSlider      = document.getElementById("wave-color-shift");
    const waveColorShiftValue       = document.getElementById("wave-color-shift-value");
    const waveColorSpeedSlider      = document.getElementById("wave-color-speed");
    const waveColorSpeedValue       = document.getElementById("wave-color-speed-value");
    const brightnessWaveSlider      = document.getElementById("brightness-wave");
    const brightnessWaveValue       = document.getElementById("brightness-wave-value");

    const plasmaControls            = document.getElementById("plasmaControls");
    const plasmaPalette             = document.getElementById("plasma-palette");
    const plasmaSpeedSlider         = document.getElementById("plasma-speed");
    const plasmaSpeedValue          = document.getElementById("plasma-speed-value");
    const plasmaScaleSlider         = document.getElementById("plasma-scale");
    const plasmaScaleValue          = document.getElementById("plasma-scale-value");
    const brightnessPlasmaSlider    = document.getElementById("brightness-plasma");
    const brightnessPlasmaValue     = document.getElementById("brightness-plasma-value");

    const snowControls              = document.getElementById("snowControls");
    const snowSpeedSlider           = document.getElementById("snow-speed");
    const snowSpeedValue            = document.getElementById("snow-speed-value");
    const snowCountSlider           = document.getElementById("snow-count");
    const snowCountValue            = document.getElementById("snow-count-value");
    const snowWindSlider            = document.getElementById("snow-wind");
    const snowWindValue             = document.getElementById("snow-wind-value");
    const brightnessSnowSlider      = document.getElementById("brightness-snow");
    const brightnessSnowValue       = document.getElementById("brightness-snow-value");

    const starsControls             = document.getElementById("starsControls");
    const starsCountSlider          = document.getElementById("stars-count");
    const starsCountValue           = document.getElementById("stars-count-value");
    const starsDimTimeSlider        = document.getElementById("stars-dimtime");
    const starsDimTimeValue         = document.getElementById("stars-dimtime-value");
    const starsAppSpeedSlider       = document.getElementById("stars-appspeed");
    const starsAppSpeedValue        = document.getElementById("stars-appspeed-value");
    const starsColorModeSlider      = document.getElementById("stars-colormode");
    const starsColorModeValue       = document.getElementById("stars-colormode-value");
    const brightnessStarsSlider     = document.getElementById("brightness-stars");
    const brightnessStarsValue      = document.getElementById("brightness-stars-value");

    const warpControls              = document.getElementById("warpControls");
    const warpPalette               = document.getElementById("warp-palette");
    const warpSpeedSlider           = document.getElementById("warp-speed");
    const warpSpeedValue            = document.getElementById("warp-speed-value");
    const brightnessWarpSlider      = document.getElementById("brightness-warp");
    const brightnessWarpValue       = document.getElementById("brightness-warp-value");
    const warpAngleStepSlider       = document.getElementById("warp-anglestep");
    const warpAngleStepValue        = document.getElementById("warp-anglestep-value");
    const warpColorStepSlider       = document.getElementById("warp-colorstep");
    const warpColorStepValue        = document.getElementById("warp-colorstep-value");
    const warpDirectionSlider       = document.getElementById("warp-direction");
    const warpMode                  = document.getElementById("warp-mode");

    const fwControls                = document.getElementById("fwControls");
    const fwCountSlider             = document.getElementById("fw-count");
    const fwCountValue              = document.getElementById("fw-count-value");
    const fwSpeedSlider             = document.getElementById("fw-speed");
    const fwSpeedValue              = document.getElementById("fw-speed-value");
    const fwFadeSpeedSlider         = document.getElementById("fw-fade-speed");
    const fwFadeSpeedValue          = document.getElementById("fw-fade-speed-value");
    const fwTwinkleSlider           = document.getElementById("fw-twinkle");
    const fwTwinkleValue            = document.getElementById("fw-twinkle-value");
    const fwCometSlider             = document.getElementById("fw-comet");
    const fwCometValue              = document.getElementById("fw-comet-value");
    const fwBurstSlider             = document.getElementById("fw-burst");
    const fwBurstValue              = document.getElementById("fw-burst-value");
    const fwBrightnessSlider        = document.getElementById("fw-brightness");
    const fwBrightnessValue         = document.getElementById("fw-brightness-value");

    const auControls                = document.getElementById("auControls");
    const auPalette                 = document.getElementById("au-palette");
    const auTimeSlider              = document.getElementById("au-time");
    const auTimeValue               = document.getElementById("au-time-value");
    const auSpeedSlider             = document.getElementById("au-speed");
    const auSpeedValue              = document.getElementById("au-speed-value");
    const auScaleSlider             = document.getElementById("au-scale");
    const auScaleValue              = document.getElementById("au-scale-value");
    const auYoffsetSlider           = document.getElementById("au-yoffset");
    const auYoffsetValue            = document.getElementById("au-yoffset-value");
    const brightnessAuSlider        = document.getElementById("brightness-au");
    const brightnessAuValue         = document.getElementById("brightness-au-value");

    const confControls              = document.getElementById("confControls");
    const confDensitySlider         = document.getElementById("conf-density");
    const confDensityValue          = document.getElementById("conf-density-value");
    const confSpeedSlider           = document.getElementById("conf-speed");
    const confSpeedValue            = document.getElementById("conf-speed-value");
    const confFadeSlider            = document.getElementById("conf-fade");
    const confFadeValue             = document.getElementById("conf-fade-value");
    const confSatSlider             = document.getElementById("conf-sat");
    const confSatValue              = document.getElementById("conf-sat-value");
    const brightnessConfSlider      = document.getElementById("brightness-conf");

    const brightnessConfValue       = document.getElementById("brightness-conf-value");

    const snakeControls             = document.getElementById("snakeControls");
    const snakeLengthModeSlider     = document.getElementById("snake-lengthmode");
    const snakeLengthModeValue      = document.getElementById("snake-lengthmode-value");
    const brightnessSnakeSlider     = document.getElementById("brightness-snake");
    const brightnessSnakeValue      = document.getElementById("brightness-snake-value");
    const snakeTargetsSlider        = document.getElementById("snake-targets");
    const snakeTargetsValue         = document.getElementById("snake-targets-value");
    const snakeScore                = document.getElementById("snake-score");
    const snakeHighScore            = document.getElementById("snake-highscore");
    const snakeStatus               = document.getElementById("snake-status");
    const snakeRestart              = document.getElementById("snake-restart");
    const snakeButtons              = ["snake-up", "snake-right", "snake-down", "snake-left"].map(id => document.getElementById(id));

    const rippleControls            = document.getElementById("rippleControls");
    const ripplePalette             = document.getElementById("ripple-palette");
    const rippleSpeed               = document.getElementById("ripple-speed");
    const rippleSpeedValue          = document.getElementById("ripple-speed-value");
    const rippleCount               = document.getElementById("ripple-count");
    const rippleCountValue          = document.getElementById("ripple-count-value");
    const rippleBrightness          = document.getElementById("ripple-brightness");
    const rippleBrightnessValue     = document.getElementById("ripple-brightness-value");
    const hourglassControls         = document.getElementById("hourglassControls");
    const hourglassSpeed            = document.getElementById("hourglass-speed");
    const hourglassSpeedValue       = document.getElementById("hourglass-speed-value");
    const hourglassBrightness       = document.getElementById("hourglass-brightness");
    const hourglassBrightnessValue  = document.getElementById("hourglass-brightness-value");
    const firefliesControls         = document.getElementById("firefliesControls");
    const flyPalette                = document.getElementById("fly-palette");
    const flySpeed                  = document.getElementById("fly-speed");
    const flySpeedValue             = document.getElementById("fly-speed-value");
    const flyCount                  = document.getElementById("fly-count");
    const flyCountValue             = document.getElementById("fly-count-value");
    const flyBrightness             = document.getElementById("fly-brightness");
    const flyBrightnessValue        = document.getElementById("fly-brightness-value");

    const effectSelect              = document.getElementById("effect");
    const startButton               = document.getElementById("start-effect");
    const connectionStatus          = document.getElementById("connection-status");
    const statusError               = document.getElementById("status-error");
    let connectionErrorShown = false;
    function clearStatusError() {
        statusError.hidden = true;
        connectionErrorShown = false;
    }
    function setStatus(message, isError = false, connectionError = false) {
        if (isError) {
            console.error(message);
            connectionStatus.textContent = message;
            connectionErrorShown = connectionError;
            statusError.hidden = false;
        } else {
            console.log(message);
        }
    }
    document.getElementById("dismiss-status").addEventListener("click", clearStatusError);
    const connectionIndicator       = document.getElementById("connection-indicator");
    const connectionLabel           = document.getElementById("connection-label");
    const otaSummary                = document.getElementById("ota-summary");
    const otaAppStatus              = document.getElementById("ota-app-status");
    const otaWebStatus              = document.getElementById("ota-web-status");
    const otaStart                  = document.getElementById("ota-start");

    otaStart.addEventListener("click", () => {
        otaStart.disabled = true;
        wsSendText("otastart");
    });

    document.querySelectorAll("#effect-wrapper input, #effect-wrapper button, #effect-wrapper select").forEach(element => {
        if (element !== effectSelect) element.disabled = true;
    });

    Array.from(effectSelect.options).forEach(option => {
        option.disabled = !["SCROLLMESSAGE", 
                            "WORDCLOCK", 
                            "RAINBOW", 
                            "MATRIX_RAIN", 
                            "FIRE", 
                            "WAVES", 
                            "PLASMA", 
                            "SNOW", 
                            "STARS", 
                            "WARP", 
                            "FIREWORK", 
                            "AURORA", 
                            "CONFETTI", 
                            "SNAKE", 
                            "RIPPLES", 
                            "HOURGLASS", 
                            "FIREFLIES"].includes(option.value);
    });

    effectSelect.value                  = "SCROLLMESSAGE";
    scrollText.disabled                 = false;
    HETISynSlider.disabled              = false;
    brightnessClockSlider.disabled      = false;
    clockTransition.disabled            = false;
    scrollDuration.disabled             = false;
    scrollSpeedSlider.disabled          = false;
    scrollBrightnessSlider.disabled     = false;
    rainbowSpeedSlider.disabled         = false;
    brightnessRainbowSlider.disabled    = false;
    matrixSpeedSlider.disabled          = false;
    brightnessMatrixSlider.disabled     = false;
    matrixTrail.disabled                = false;
    fireSpeedSlider.disabled            = false;
    fireIntensitySlider.disabled        = false;
    brightnessFireSlider.disabled       = false;
    wavePalette.disabled                = false;
    waveSpeedSlider.disabled            = false;
    waveScrollSlider.disabled           = false;
    waveColorShiftSlider.disabled       = false;
    waveColorSpeedSlider.disabled       = false;
    brightnessWaveSlider.disabled       = false;
    plasmaPalette.disabled              = false;
    plasmaSpeedSlider.disabled          = false;
    plasmaScaleSlider.disabled          = false;
    brightnessPlasmaSlider.disabled     = false;
    snowSpeedSlider.disabled            = false;
    snowCountSlider.disabled            = false;
    snowWindSlider.disabled             = false;
    brightnessSnowSlider.disabled       = false;
    starsCountSlider.disabled           = false;
    starsDimTimeSlider.disabled         = false;
    starsAppSpeedSlider.disabled        = false;
    starsColorModeSlider.disabled       = false;
    brightnessStarsSlider.disabled      = false;
    warpPalette.disabled                = false;
    warpMode.disabled                   = false;
    warpSpeedSlider.disabled            = false;
    brightnessWarpSlider.disabled       = false;
    warpAngleStepSlider.disabled        = false;
    warpColorStepSlider.disabled        = false;
    warpDirectionSlider.disabled        = false;

    [fwCountSlider, 
        fwSpeedSlider, 
        fwFadeSpeedSlider, 
        fwTwinkleSlider, 
        fwCometSlider, 
        fwBurstSlider, 
        fwBrightnessSlider].forEach(slider => { slider.disabled = false; });
    
    [auPalette, 
        auTimeSlider, 
        auSpeedSlider, 
        auScaleSlider, 
        auYoffsetSlider, 
        brightnessAuSlider].forEach(control => { control.disabled = false; });
    
    [confDensitySlider, 
        confSpeedSlider, 
        confFadeSlider, 
        confSatSlider, 
        brightnessConfSlider].forEach(control => { control.disabled = false; });
    
    [snakeLengthModeSlider, 
        brightnessSnakeSlider, 
        snakeTargetsSlider, 
        snakeRestart, 
        ...snakeButtons].forEach(control => { control.disabled = false; });
    
    [ripplePalette, 
        rippleSpeed, 
        rippleCount, 
        rippleBrightness].forEach(control => { control.disabled = false; });
    
    [hourglassSpeed, 
        hourglassBrightness].forEach(control => { control.disabled = false; });
    
    [flyPalette, 
        flySpeed, 
        flyCount, 
        flyBrightness].forEach(control => { control.disabled = false; });
    
    document.getElementById("clock-choose-color").disabled = false;
    document.getElementById("scroll-choose-color").disabled = false;
    startButton.disabled = false;

    // ===========================
    // Palettes
    // ===========================
    const paletteOptions = [
        { value: "analogous",                   label: "analogous" },
        { value: "aurora_green",                label: "aurora_green" },
        { value: "aurora_purple",               label: "aurora_purple" },
        { value: "autumn_19",                   label: "autumn_19" },
        { value: "bhw1_28",                     label: "bhw1_28" },
        { value: "bhw2_49",                     label: "bhw2_49" },
        { value: "black_blue_magenta_white",    label: "black_blue_magenta_white" },
        { value: "black_magenta_red",           label: "black_magenta_red" },
        { value: "black_red_maganta_yellow",    label: "black_red_maganta_yellow" },
        { value: "black_white",                 label: "black_white" },
        { value: "blue_cyan_yellow",            label: "blue_cyan_yellow" },
        { value: "cloud",                       label: "cloud" },
        { value: "colorfull",                   label: "colorfull" },
        { value: "coral_reef",                  label: "coral_reef" },
        { value: "departure",                   label: "departure" },
        { value: "dry_wet",                     label: "dry_wet" },
        { value: "emerald_dragon",              label: "emerald_dragon" },
        { value: "fire",                        label: "fire" },
        { value: "forest",                      label: "forest" },
        { value: "fuschia_7",                   label: "fuschia_7" },
        { value: "hate_thursday",               label: "hate_thursday" },
        { value: "heat",                        label: "heat" },
        { value: "hult_gr64",                   label: "hult_gr64" },
        { value: "hult_gr65",                   label: "hult_gr65" },
        { value: "ib_jul_01",                   label: "ib_jul_01" },
        { value: "ib15",                        label: "ib15" },
        { value: "landscape_33",                label: "landscape_33" },
        { value: "landscape_64",                label: "landscape_64" },
        { value: "lava",                        label: "lava" },
        { value: "lava_2",                      label: "lava_2" },
        { value: "magenta_evening",             label: "magenta_evening" },
        { value: "morn_coffee",                 label: "morn_coffee" },
        { value: "ocean",                       label: "ocean" },
        { value: "ocean_breeze",                label: "ocean_breeze" },
        { value: "ocean_breeze_036",            label: "ocean_breeze_036" },
        { value: "party",                       label: "party" },
        { value: "pink_purple",                 label: "pink_purple" },
        { value: "pinksplah_07",                label: "pinksplah_07" },
        { value: "pinksplash_08",               label: "pinksplash_08" },
        { value: "quagga",                      label: "quagga" },
        { value: "rainbow",                     label: "rainbow" },
        { value: "rainbowstripe",               label: "rainbowstripe" },
        { value: "raindowsherbet",              label: "raindowsherbet" },
        { value: "retro",                       label: "retro" },
        { value: "rgi_15",                      label: "rgi_15" },
        { value: "rivendell",                   label: "rivendell" },
        { value: "sunrise",                     label: "sunrise" },
        { value: "sunset",                      label: "sunset" },
        { value: "vintage_01",                  label: "vintage_01" },
        { value: "vintage_57",                  label: "vintage_57" },
    ];

    function fillPaletteSelect(selectElement) {
        paletteOptions.forEach((opt) => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            selectElement.appendChild(option);
        });
    }

    fillPaletteSelect(clockPalette);
    fillPaletteSelect(wavePalette);
    fillPaletteSelect(plasmaPalette);
    fillPaletteSelect(warpPalette);
    fillPaletteSelect(auPalette);
    fillPaletteSelect(ripplePalette);
    fillPaletteSelect(flyPalette);

    // ===========================
    // Wrapper activator
    // ===========================
    function toggleControls(effect) {
        startButton.disabled = effect !== "SCROLLMESSAGE";
        startButton.hidden = effect !== "SCROLLMESSAGE";
        const wordclockControls = document.getElementById("wordclockControls");
        if (wordclockControls) wordclockControls.style.display = effect === "WORDCLOCK" ? "flex" : "none";
        scrollOptions.style.display     = effect === "SCROLLMESSAGE"    ? "flex" : "none";
        rainbowControls.style.display   = effect === "RAINBOW"          ? "flex" : "none";
        matrixControls.style.display    = effect === "MATRIX_RAIN"      ? "flex" : "none";
        fireControls.style.display      = effect === "FIRE"             ? "flex" : "none";
        wavesControls.style.display     = effect === "WAVES"            ? "flex" : "none";
        plasmaControls.style.display    = effect === "PLASMA"           ? "flex" : "none";
        snowControls.style.display      = effect === "SNOW"             ? "flex" : "none";
        starsControls.style.display     = effect === "STARS"            ? "flex" : "none";
        warpControls.style.display      = effect === "WARP"             ? "flex" : "none";
        fwControls.style.display        = effect === "FIREWORK"         ? "flex" : "none";
        auControls.style.display        = effect === "AURORA"           ? "flex" : "none";
        confControls.style.display      = effect === "CONFETTI"         ? "flex" : "none";
        snakeControls.style.display     = effect === "SNAKE"            ? "flex" : "none";
        rippleControls.style.display    = effect === "RIPPLES"          ? "flex" : "none";
        hourglassControls.style.display = effect === "HOURGLASS"        ? "flex" : "none";
        firefliesControls.style.display = effect === "FIREFLIES"        ? "flex" : "none";
    }

    // ===========================
    // Event bindings (voorbeeld)
    // ===========================
    window.sendSnakeCmd = function (cmd) {
        wsSendText(`snakedir:${cmd}`);
    };
    snakeRestart.addEventListener("click", () => wsSendText("snakerestart"));

    function sendPendingClock() {
        if (clockInFlight !== undefined || pendingClock === undefined) return;
        const remaining = 200 - (performance.now() - lastClockSend);
        if (!clockImmediate && remaining > 0) {
            if (clockTimer === undefined) {
                clockTimer = setTimeout(() => {
                    clockTimer = undefined;
                    sendPendingClock();
                }, remaining);
            }
            return;
        }
        clearTimeout(clockTimer);
        clockTimer = undefined;
        if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
            pendingClock = undefined;
            setStatus("Geen verbinding: woordklokinstellingen niet opgeslagen.", true);
            return;
        }
        clockInFlight = pendingClock;
        clockInFlightPersist = pendingClockPersist;
        pendingClock = undefined;
        clockImmediate = false;
        lastClockSend = performance.now();
        setStatus(clockInFlightPersist ? "Woordklokinstellingen opslaan..." : "Woordklok live aanpassen...");
        wsSendText(`${clockInFlightPersist ? "clockcfg" : "clocklive"}:${clockInFlight}`);
    }

    function queueClockSettings(immediate) {
        if (immediate) {
            clearTimeout(clockTimer);
            clockTimer = undefined;
        }
        const brightness = Number(brightnessClockSlider.value);
        if (!Number.isInteger(brightness) || brightness < 0 || brightness > 255) {
            setStatus("Helderheid moet 0-255 zijn.", true);
            return;
        }
        pendingClock = `${HETISynSlider.checked ? 1 : 0},${brightness}`;
        clockImmediate = immediate;
        pendingClockPersist = immediate;
        setStatus("Woordklokinstellingen nog niet opgeslagen...");
        sendPendingClock();
    }

    HETISynSlider.addEventListener("change", () => queueClockSettings(true));
    clockTransition.addEventListener("change", () => {
        if (wsEffect && wsEffect.readyState === WebSocket.OPEN) {
            wsSendText(`clockmode:${clockTransition.value}`);
            setStatus("Woordklokovergang opslaan...");
        } else {
            setStatus("Geen verbinding: overgang niet opgeslagen.", true);
        }
    });
    brightnessClockSlider.addEventListener("input", () => {
        brightnessClockValue.textContent = brightnessClockSlider.value;
        queueClockSettings(false);
    });
    brightnessClockSlider.addEventListener("change", () => queueClockSettings(true));
    
    function liveSlider(slider, valueElement, minimum, maximum, livePrefix, savePrefix, label) {
        let timer;
        let pending;
        let inFlight;
        let lastSend = -Infinity;

        function sendPending() {
            if (inFlight !== undefined || pending === undefined) return;
            const remaining = 200 - (performance.now() - lastSend);
            if (!pending.persist && remaining > 0) {
                if (timer === undefined) {
                    timer = setTimeout(() => {
                        timer = undefined;
                        sendPending();
                    }, remaining);
                }
                return;
            }
            clearTimeout(timer);
            timer = undefined;
            if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
                pending = undefined;
                setStatus(`Geen verbinding: ${label} niet opgeslagen.`, true);
                return;
            }
            inFlight = pending;
            pending = undefined;
            lastSend = performance.now();
            setStatus(`${label} ${inFlight.persist ? "opslaan" : "live aanpassen"}...`);
            wsSendText(`${inFlight.persist ? savePrefix : livePrefix}:${inFlight.value}`);
        }

        function queue(persist) {
            if (persist) {
                clearTimeout(timer);
                timer = undefined;
            }
            const value = Number(slider.value);
            if (!Number.isInteger(value) || value < minimum || value > maximum) {
                setStatus(`${label} moet ${minimum}-${maximum} zijn.`, true);
                return;
            }
            pending = {value, persist};
            sendPending();
        }

        slider.addEventListener("input", () => {
            valueElement.textContent = slider.value;
            queue(false);
        });
        slider.addEventListener("change", () => queue(true));
        return {
            hasPending: () => pending !== undefined || inFlight !== undefined,
            reset() {
                clearTimeout(timer);
                timer = pending = inFlight = undefined;
                lastSend = -Infinity;
            },
            receive(message) {
                if (!message.startsWith(`${livePrefix}:`) && !message.startsWith(`${savePrefix}:`)) return false;
                const saved = message.startsWith(`${savePrefix}:`);
                const value = Number(message.slice((saved ? savePrefix : livePrefix).length + 1));
                if (inFlight !== undefined && (value !== inFlight.value || saved !== inFlight.persist)) return true;
                inFlight = undefined;
                if (pending !== undefined && pending.value === value && (saved || !pending.persist)) {
                    clearTimeout(timer);
                    timer = pending = undefined;
                }
                if (pending !== undefined) {
                    if (timer === undefined) sendPending();
                    return true;
                }
                slider.value = String(value);
                valueElement.textContent = String(value);
                setStatus(`${label} ${saved ? "opgeslagen" : "live aangepast; nog niet opgeslagen"}.`);
                return true;
            }
        };
    }

    const clockPaletteSpeedControl = liveSlider(clockPaletteSpeed, clockPaletteSpeedValue, 1, 10,
        "clockpalspeedlive", "clockpalspeedcfg", "Woordklokpaletsnelheid");
    const speedControl = liveSlider(scrollSpeedSlider, scrollSpeedValue, 1, 100,
        "speedlive", "speedcfg", "Scrollsnelheid");
    const brightnessControl = liveSlider(scrollBrightnessSlider, scrollBrightnessValue, 0, 255,
        "brightlive", "brightcfg", "Scrollhelderheid");

    const rainbowSpeedControl = liveSlider(rainbowSpeedSlider, rainbowSpeedValue, 0, 100,
        "rnbspeedlive", "rnbspeedcfg", "Regenboogsnelheid");
    const rainbowBrightnessControl = liveSlider(brightnessRainbowSlider, brightnessRainbowValue, 0, 255,
        "rnbbrightlive", "rnbbrightcfg", "Regenbooghelderheid");

    const matrixSpeedControl = liveSlider(matrixSpeedSlider, matrixSpeedValue, 1, 100,
        "mtrxspeedlive", "mtrxspeedcfg", "Matrixvalsnelheid");
    const matrixBrightnessControl = liveSlider(brightnessMatrixSlider, brightnessMatrixValue, 1, 255,
        "mtrxbrightlive", "mtrxbrightcfg", "Matrixhelderheid");
    const matrixTrailControl = liveSlider(matrixTrail, matrixTrailValue, 1, 12,
        "mtrxtraillive", "mtrxtrailcfg", "Matrixstaartlengte");

    const fireSpeedControl = liveSlider(fireSpeedSlider, fireSpeedValue, 30, 200,
        "firespeedlive", "firespeedcfg", "Vuursnelheid");
    const fireIntensityControl = liveSlider(fireIntensitySlider, fireIntensityValue, 1, 255,
        "fireintensitylive", "fireintensitycfg", "Vuurintensiteit");
    const fireBrightnessControl = liveSlider(brightnessFireSlider, brightnessFireValue, 1, 255,
        "firebrightlive", "firebrightcfg", "Vuurhelderheid");
    const waveSpeedControl = liveSlider(waveSpeedSlider, waveSpeedValue, 1, 60,
        "wavespeedlive", "wavespeedcfg", "Golfsnelheid");
    const waveScrollControl = liveSlider(waveScrollSlider, waveScrollValue, 1, 20,
        "wavescrolllive", "wavescrollcfg", "Golfscroll");
    const waveShiftControl = liveSlider(waveColorShiftSlider, waveColorShiftValue, 1, 50,
        "waveshiftlive", "waveshiftcfg", "Kleurverschuiving");
    const waveColorSpeedControl = liveSlider(waveColorSpeedSlider, waveColorSpeedValue, 1, 50,
        "wavecolorspeedlive", "wavecolorspeedcfg", "Kleursnelheid");
    const waveBrightnessControl = liveSlider(brightnessWaveSlider, brightnessWaveValue, 1, 255,
        "wavebrightlive", "wavebrightcfg", "Golfhelderheid");
    const waveControls = [waveSpeedControl, waveScrollControl, waveShiftControl,
        waveColorSpeedControl, waveBrightnessControl];
    const plasmaSpeedControl = liveSlider(plasmaSpeedSlider, plasmaSpeedValue, 1, 10,
        "plasmaspeedlive", "plasmaspeedcfg", "Plasmasnelheid");
    const plasmaScaleControl = liveSlider(plasmaScaleSlider, plasmaScaleValue, 1, 50,
        "plasmascalelive", "plasmascalecfg", "Plasmaschaal");
    const plasmaBrightnessControl = liveSlider(brightnessPlasmaSlider, brightnessPlasmaValue, 1, 255,
        "plasmabrightlive", "plasmabrightcfg", "Plasmahelderheid");
    const plasmaControlsLive = [plasmaSpeedControl, plasmaScaleControl, plasmaBrightnessControl];

    function paletteControl(select, prefix, label = "Kleurpalet") {
        let inFlight;
        let pending;
        function sendPending() {
            if (inFlight !== undefined || pending === undefined) return;
            if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
                pending = undefined;
                setStatus(`Geen verbinding: ${label.toLowerCase()} niet opgeslagen.`, true);
                return;
            }
            inFlight = pending;
            pending = undefined;
            setStatus(`${label} opslaan...`);
            wsSendText(`${prefix}:${inFlight}`);
        }
        select.addEventListener("change", () => {
            pending = select.value;
            sendPending();
        });
        return {
            hasPending: () => inFlight !== undefined || pending !== undefined,
            reset() { inFlight = pending = undefined; },
            receive(message) {
                if (!message.startsWith(`${prefix}:`)) return false;
                const palette = message.slice(prefix.length + 1);
                if (inFlight !== undefined && palette !== inFlight) return true;
                inFlight = undefined;
                if (pending !== undefined) sendPending();
                else {
                    select.value = palette;
                    setStatus(`${label} opgeslagen.`);
                }
                return true;
            }
        };
    }
    const clockColorControl     = paletteControl(clockColor, "clockcolor", "Woordklokkleur");
    const clockChooseColor = document.getElementById("clock-choose-color");
    const clockPaletteOptions = document.getElementById("clock-palette-options");
    function updateClockColorControls() {
        clockChooseColor.hidden = clockColor.value !== "0";
        clockPaletteOptions.hidden = clockColor.value !== "1";
    }
    clockColor.addEventListener("change", updateClockColorControls);
    updateClockColorControls();
    const clockPaletteControl   = paletteControl(clockPalette, "clockpalette", "Woordklokpalet");
    const wavePaletteControl    = paletteControl(wavePalette, "wavepalette");
    const plasmaPaletteControl  = paletteControl(plasmaPalette, "plasmapalette");
    const warpPaletteControl    = paletteControl(warpPalette, "warppalette");
    const warpModeControl       = paletteControl(warpMode, "warpmode", "Warpmodus");
    const warpDirectionControl  = paletteControl(warpDirectionSlider, "warpdir", "Draairichting");

    const snowSpeedControl = liveSlider(snowSpeedSlider, snowSpeedValue, 1, 10,
        "snowspeedlive", "snowspeedcfg", "Sneeuwsnelheid");
    const snowCountControl = liveSlider(snowCountSlider, snowCountValue, 1, 30,
        "snowcountlive", "snowcountcfg", "Aantal sneeuwvlokjes");
    const snowWindControl = liveSlider(snowWindSlider, snowWindValue, 1, 10,
        "snowwindlive", "snowwindcfg", "Sneeuwwind");
    const snowBrightnessControl = liveSlider(brightnessSnowSlider, brightnessSnowValue, 1, 255,
        "snowbrightlive", "snowbrightcfg", "Sneeuwhelderheid");
    const snowControlsLive = [snowSpeedControl, snowCountControl, snowWindControl, snowBrightnessControl];

    const starsCountControl = liveSlider(starsCountSlider, starsCountValue, 1, 100,
        "starscountlive", "starscountcfg", "Aantal sterren");
    const starsDimControl = liveSlider(starsDimTimeSlider, starsDimTimeValue, 1, 3000,
        "starsdimtimelive", "starsdimtimecfg", "Uitdooftijd");
    const starsAppearanceControl = liveSlider(starsAppSpeedSlider, starsAppSpeedValue, 1, 3000,
        "starsappspeedlive", "starsappspeedcfg", "Sterreninterval");
    const starsColorControl = liveSlider(starsColorModeSlider, starsColorModeValue, 1, 2,
        "starscolormodelive", "starscolormodecfg", "Sterrenkleur");
    const starsBrightnessControl = liveSlider(brightnessStarsSlider, brightnessStarsValue, 1, 255,
        "starsbrightlive", "starsbrightcfg", "Sterrenhelderheid");
    const starsControlsLive = [starsCountControl, starsDimControl, starsAppearanceControl,
        starsColorControl, starsBrightnessControl];

    const warpSpeedControl = liveSlider(warpSpeedSlider, warpSpeedValue, 1, 10,
        "warpspeedlive", "warpspeedcfg", "Warpsnelheid");
    const warpBrightnessControl = liveSlider(brightnessWarpSlider, brightnessWarpValue, 1, 255,
        "warpbrightlive", "warpbrightcfg", "Warphelderheid");
    const warpAngleControl = liveSlider(warpAngleStepSlider, warpAngleStepValue, 1, 128,
        "warpanglesteplive", "warpanglestepcfg", "Spiraalstap");
    const warpColorControl = liveSlider(warpColorStepSlider, warpColorStepValue, 1, 128,
        "warpcolorsteplive", "warpcolorstepcfg", "Kleurstap");
    const warpControlsLive = [warpSpeedControl, warpBrightnessControl, warpAngleControl, warpColorControl];

    const fwControlsLive = [
        liveSlider(fwCountSlider, fwCountValue, 1, 10, "fwcountlive", "fwcountcfg", "Aantal vuurpijlen"),
        liveSlider(fwSpeedSlider, fwSpeedValue, 1, 12, "fwspeedlive", "fwspeedcfg", "Vuurwerksnelheid"),
        liveSlider(fwFadeSpeedSlider, fwFadeSpeedValue, 1, 255, "fwfadespeedlive", "fwfadespeedcfg", "Fade"),
        liveSlider(fwTwinkleSlider, fwTwinkleValue, 0, 20, "fwtwinklelive", "fwtwinklecfg", "Vonkkans"),
        liveSlider(fwCometSlider, fwCometValue, 0, 20, "fwcometlive", "fwcometcfg", "Komeetkans"),
        liveSlider(fwBurstSlider, fwBurstValue, 0, 100, "fwburstlive", "fwburstcfg", "Burstkans"),
        liveSlider(fwBrightnessSlider, fwBrightnessValue, 1, 255, "fwbrightlive", "fwbrightcfg", "Vuurwerkhelderheid")
    ];

    const auroraPaletteControl = paletteControl(auPalette, "aurorapalette");
    const auroraControlsLive = [
        liveSlider(auTimeSlider, auTimeValue, 0, 12, "autimelive", "autimecfg", "Aurorabeginpositie"),
        liveSlider(auSpeedSlider, auSpeedValue, 1, 10, "auspeedlive", "auspeedcfg", "Aurorasnelheid"),
        liveSlider(auScaleSlider, auScaleValue, 1, 100, "auscalelive", "auscalecfg", "Auroraschaal"),
        liveSlider(auYoffsetSlider, auYoffsetValue, 1, 100, "auyoffsetlive", "auyoffsetcfg", "Auroraoffset"),
        liveSlider(brightnessAuSlider, brightnessAuValue, 1, 255, "aubrightlive", "aubrightcfg", "Aurorahelderheid")
    ];

    const confettiControlsLive = [
        liveSlider(confDensitySlider, confDensityValue, 1, 255, "confdensitylive", "confdensitycfg", "Snipperkans"),
        liveSlider(confSpeedSlider, confSpeedValue, 1, 200, "confspeedlive", "confspeedcfg", "Confettisnelheid"),
        liveSlider(confFadeSlider, confFadeValue, 1, 200, "conffadelive", "conffadecfg", "Confettifade"),
        liveSlider(confSatSlider, confSatValue, 1, 255, "confsatlive", "confsatcfg", "Verzadiging"),
        liveSlider(brightnessConfSlider, brightnessConfValue, 1, 255, "confbrightlive", "confbrightcfg", "Confettihelderheid")
    ];

    const snakeControlsLive = [
        liveSlider(snakeLengthModeSlider, snakeLengthModeValue, 1, 2, "snlengthmodelive", "snlengthmodecfg", "Lengtemodus"),
        liveSlider(brightnessSnakeSlider, brightnessSnakeValue, 1, 255, "snbrightnesslive", "snbrightnesscfg", "Snakehelderheid"),
        liveSlider(snakeTargetsSlider, snakeTargetsValue, 1, 5, "sntargetcountlive", "sntargetcountcfg", "Aantal targets")
    ];

    const ripplePaletteControl = paletteControl(ripplePalette, "ripplepalette");
    const rippleControlsLive = [
        liveSlider(rippleSpeed, rippleSpeedValue, 1, 10, "ripplespeedlive", "ripplespeedcfg", "Rimpelsnelheid"),
        liveSlider(rippleCount, rippleCountValue, 1, 5, "ripplecountlive", "ripplecountcfg", "Aantal rimpels"),
        liveSlider(rippleBrightness, rippleBrightnessValue, 1, 255, "ripplebrightlive", "ripplebrightcfg", "Rimpelhelderheid")
    ];

    const hourglassControlsLive = [
        liveSlider(hourglassSpeed, hourglassSpeedValue, 1, 10, "hgspeedlive", "hgspeedcfg", "Valsnelheid"),
        liveSlider(hourglassBrightness, hourglassBrightnessValue, 1, 255, "hgbrightlive", "hgbrightcfg", "Zandloperhelderheid")
    ];

    const flyPaletteControl = paletteControl(flyPalette, "flypalette");
    const flyControlsLive = [
        liveSlider(flySpeed, flySpeedValue, 1, 10, "flyspeedlive", "flyspeedcfg", "Vuurvliegjesnelheid"),
        liveSlider(flyCount, flyCountValue, 1, 20, "flycountlive", "flycountcfg", "Aantal vuurvliegjes"),
        liveSlider(flyBrightness, flyBrightnessValue, 1, 255, "flybrightlive", "flybrightcfg", "Vuurvliegjeshelderheid")
    ];

    // ===========================
    // Effect selection and toggling
    // ===========================
    effectSelect.addEventListener("change", function () {
        const effect = this.value;
        clearTimeout(clockTimer);
        clockTimer = undefined;
        pendingClock = undefined;
        toggleControls(effect);
        if (Array.from(this.options).some(option => option.value === effect && !option.disabled)) {
            if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
                setStatus("Geen verbinding: effect niet gestart.", true);
            } else {
                wsSendText(`effect:${effect}`);
            }
        }
        // forceer lokaal dat effectData.effect verandert
        if (effectData) {
            effectData.effect = effect;
            syncUIFromEffectData();
        }
    });

    // ===========================
    // UI sync helper from effectData
    // ===========================
    function syncUIFromEffectData() {
        if (!effectData) return;

        // dropdown zetten en wrappers tonen
        effectSelect.value = effectData.effect;
        const effect = effectData.effect;
        toggleControls(effect);

        // WORDCLOCK
        if (effect === "WORDCLOCK") {
            HETISynSlider.checked = (effectData.hetisyn === 1);
            brightnessClockSlider.value = effectData.clkbright;
            brightnessClockValue.textContent = brightnessClockSlider.value;
        }

        // SCROLLMESSAGE
        if (effect === "SCROLLMESSAGE") {
            scrollText.value = effectData.scrtext || "";
            scrollDuration.value = effectData.scrduration;
            scrollSpeedSlider.value = effectData.scrspeed;
            scrollSpeedValue.textContent = scrollSpeedSlider.value;
        }

        // RAINBOW
        if (effect === "RAINBOW") {
            if (!rainbowSpeedControl.hasPending()) {
                rainbowSpeedSlider.value = effectData.rnbspeed;
                rainbowSpeedValue.textContent = rainbowSpeedSlider.value;
            }
            if (!rainbowBrightnessControl.hasPending()) {
                brightnessRainbowSlider.value = effectData.rnbbright;
                brightnessRainbowValue.textContent = brightnessRainbowSlider.value;
            }
        }

        // MATRIX_RAIN
        if (effect === "MATRIX_RAIN") {
            if (!matrixSpeedControl.hasPending()) {
                matrixSpeedSlider.value = effectData.mtrxspeed;
                matrixSpeedValue.textContent = matrixSpeedSlider.value;
            }
            if (!matrixBrightnessControl.hasPending()) {
                brightnessMatrixSlider.value = effectData.mtrxbright;
                brightnessMatrixValue.textContent = brightnessMatrixSlider.value;
            }
            if (!matrixTrailControl.hasPending()) {
                matrixTrail.value = effectData.mtrxtrail;
                matrixTrailValue.textContent = matrixTrail.value;
            }
        }

        // FIRE
        if (effect === "FIRE") {
            if (!fireSpeedControl.hasPending()) {
                fireSpeedSlider.value = effectData.firespeed;
                fireSpeedValue.textContent = fireSpeedSlider.value;
            }
            if (!fireIntensityControl.hasPending()) {
                fireIntensitySlider.value = effectData.fireintensity;
                fireIntensityValue.textContent = fireIntensitySlider.value;
            }
            if (!fireBrightnessControl.hasPending()) {
                brightnessFireSlider.value = effectData.firebright;
                brightnessFireValue.textContent = brightnessFireSlider.value;
            }
        }

        // FIREWORK
        if (effect === "FIREWORK") {
            fwCountSlider.value = effectData.fwcount;
            fwCountValue.textContent = fwCountSlider.value;
            fwSpeedSlider.value = effectData.fwspeed;
            fwSpeedValue.textContent = fwSpeedSlider.value;
            fwFadeSpeedSlider.value = effectData.fwfadespeed;
            fwFadeSpeedValue.textContent = fwFadeSpeedSlider.value;
            fwTwinkleSlider.value = effectData.fwtwinkle;
            fwTwinkleValue.textContent = fwTwinkleSlider.value;
            fwCometSlider.value = effectData.fwcomet;
            fwCometValue.textContent = fwCometSlider.value;
            fwBurstSlider.value = effectData.fwburst;
            fwBurstValue.textContent = fwBurstSlider.value;
        }

        // AURORA
        if (effect === "AURORA") {
            auPalette.value = effectData.aupalette;
            auTimeSlider.value = effectData.autime;
            auTimeValue.textContent = auTimeSlider.value;
            auSpeedSlider.value = effectData.auspeed;
            auSpeedValue.textContent = auSpeedSlider.value;
            auScaleSlider.value = effectData.auscale;
            auScaleValue.textContent = auScaleSlider.value;
            auYoffsetSlider.value = effectData.auyoffset;
            auYoffsetValue.textContent = auYoffsetSlider.value;
            brightnessAuSlider.value = effectData.aubright;
            brightnessAuValue.textContent = brightnessAuSlider.value;
        }

        // CONFETTI
        if (effect === "CONFETTI") {
            confDensitySlider.value = effectData.confdensity;
            confDensityValue.textContent = confDensitySlider.value;
            confSpeedSlider.value = effectData.confspeed;
            confSpeedValue.textContent = confSpeedSlider.value;
            confFadeSlider.value = effectData.conffade;
            confFadeValue.textContent = confFadeSlider.value;
            confSatSlider.value = effectData.confsat;
            confSatValue.textContent = confSatSlider.value;
            brightnessConfSlider.value = effectData.confbright;
            brightnessConfValue.textContent = brightnessConfSlider.value;
        }

        // SNAKE
        if (effect === "SNAKE") {
            snakeLengthModeSlider.value = effectData.snlengthmode;
            snakeLengthModeValue.textContent = snakeLengthModeSlider.value;
            brightnessSnakeSlider.value = effectData.snbrightness;
            brightnessSnakeValue.textContent = brightnessSnakeSlider.value;
            snakeTargetsSlider.value = effectData.sntargetcount;
            snakeTargetsValue.textContent = snakeTargetsSlider.value;
        }
    }


    // ===========================
    // Start button → send JSON payload
    // ===========================
    startButton.addEventListener("click", function () {
        const effect = effectSelect.value;
        if (effect !== "SCROLLMESSAGE") return;
        if (effect === "SCROLLMESSAGE") {
            if (!scrollText.value || new TextEncoder().encode(scrollText.value).length > 118) {
                setStatus("Bericht moet 1 tot 118 UTF-8 bytes bevatten.", true);
                return;
            }
            const duration = Number(scrollDuration.value);
            const speed = Number(scrollSpeedSlider.value);
            if (scrollDuration.value === "" || !Number.isInteger(duration) || duration < 0 || duration > 255 ||
                !Number.isInteger(speed) || speed < 1 || speed > 100) {
                setStatus("Aantal keer moet 0-255 zijn en snelheid 1-100.", true);
                return;
            }
            if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
                setStatus("Geen verbinding: bericht niet opgeslagen.", true);
                return;
            }
            setStatus("Bericht opslaan...");
            wsSendText(`scrollcfg:${duration},${speed},${scrollText.value}`);
            return;
        }
        const payload = { effect };

        if (effect === "WORDCLOCK") {
            payload.hetisyn = HETISynSlider.checked ? 1 : -1;
            payload.clkbright = parseInt(brightnessClockSlider.value, 10);
        }
        if (effect === "SCROLLMESSAGE") {
            payload.scrtext = scrollText.value;
            payload.scrduration = parseInt(scrollDuration.value, 10);
            payload.scrspeed = parseInt(scrollSpeedSlider.value, 10);
        }
        if (effect === "RAINBOW") {
            payload.rnbspeed = parseInt(rainbowSpeedSlider.value, 10);
            payload.rnbbright = parseInt(brightnessRainbowSlider.value, 10);
        }
        if (effect === "MATRIX_RAIN") {
            payload.mtrxspeed = parseInt(matrixSpeedSlider.value, 10);
            payload.mtrxbright = parseInt(brightnessMatrixSlider.value, 10);
            payload.mtrxtrail = parseInt(matrixTrail.value, 10);
        }
        if (effect === "FIRE") {
            payload.firespeed = parseInt(fireSpeedSlider.value, 10);
            payload.fireintensity = parseInt(fireIntensitySlider.value, 10);
            payload.firebright = parseInt(brightnessFireSlider.value, 10);
        }
        if (effect === "WAVES") {
            payload.wavepalette = wavePalette.value;
            payload.wavespeed = parseInt(waveSpeedSlider.value, 10);
            payload.wavescroll = parseInt(waveScrollSlider.value, 10);
            payload.wavecolorspeed = parseInt(waveColorSpeedSlider.value, 10);
            payload.wavebright = parseInt(brightnessWaveSlider.value, 10);
        }
        if (effect === "PLASMA") {
            payload.plasmapalette = plasmaPalette.value;
            payload.plasmaspeed = parseInt(plasmaSpeedSlider.value, 10);
            payload.plasmascale = parseInt(plasmaScaleSlider.value, 10);
            payload.plasmabright = parseInt(brightnessPlasmaSlider.value, 10);
        }
        if (effect === "SNOW") {
            payload.snowspeed = parseInt(snowSpeedSlider.value, 10);
            payload.snowcount = parseInt(snowCountSlider.value, 10);
            payload.snowwind = parseInt(snowWindSlider.value, 10);
            payload.snowbright = parseInt(brightnessSnowSlider.value, 10);
        }
        if (effect === "STARS") {
            payload.starscount = parseInt(starsCountSlider.value, 10);
            payload.starsdimtime = parseInt(starsDimTimeSlider.value, 10);
            payload.starsappspeed = parseInt(starsAppSpeedSlider.value, 10);
            payload.starscolormode = parseInt(starsColorModeSlider.value, 10);
            payload.starsbright = parseInt(brightnessStarsSlider.value, 10);
        }
        if (effect === "WARP") {
            payload.warppalette = warpPalette.value;
            payload.warpspeed = parseInt(warpSpeedSlider.value, 10);
            payload.warpbright = parseInt(brightnessWarpSlider.value, 10);
            payload.warpanglestep = parseInt(warpAngleStepSlider.value, 10);
            payload.warpcolorstep = parseInt(warpColorStepSlider.value, 10);
            payload.warpdir = parseInt(warpDirectionSlider.value, 10);
            payload.warpmode = parseInt(warpMode.value, 10);
        }
        if (effect === "FIREWORK") {
            payload.fwcount = parseInt(fwCountSlider.value, 10);
            payload.fwspeed = parseInt(fwSpeedSlider.value, 10);
            payload.fwfadespeed = parseInt(fwFadeSpeedSlider.value, 10);
            payload.fwtwinkle = parseInt(fwTwinkleSlider.value, 10);
            payload.fwcomet = parseInt(fwCometSlider.value, 10);
            payload.fwburst = parseInt(fwBurstSlider.value, 10);
        }
        if (effect === "AURORA") {
            payload.aupalette = auPalette.value;
            payload.autime = parseInt(auTimeSlider.value, 10);
            payload.auspeed = parseInt(auSpeedSlider.value, 10);
            payload.auscale = parseInt(auScaleSlider.value, 10);
            payload.auyoffset = parseInt(auYoffsetSlider.value, 10);
            payload.aubright = parseInt(brightnessAuSlider.value, 10);
        }
        if (effect === "CONFETTI") {
            payload.confdensity = parseInt(confDensitySlider.value, 10);
            payload.confspeed = parseInt(confSpeedSlider.value, 10);
            payload.conffade = parseInt(confFadeSlider.value, 10);
            payload.confsat = parseInt(confSatSlider.value, 10);
            payload.confbright = parseInt(brightnessConfSlider.value, 10);
        }
        if (effect === "SNAKE") {
            payload.snlengthmode = parseInt(snakeLengthModeSlider.value, 10);
            payload.snbrightness = parseInt(brightnessSnakeSlider.value, 10);
            payload.sntargetcount = parseInt(snakeTargetsSlider.value, 10);
        }

        wsSendJSON(payload);
        console.log("Effect payload sent:", payload);
    });

    // ===========================
    // Color picker
    // ===========================
    const MAX_SIZE = 500;
    const pickerSize = () => Math.max(1, Math.min(document.documentElement.clientWidth * 0.9 - 40,
        window.innerHeight * 0.8, MAX_SIZE * 0.8));
    const size = pickerSize();

    const colorPicker = new iro.ColorPicker("#picker", {
        width: size,
        color: "#ffffff",
        layout: [
            { component: iro.ui.Wheel },
            { component: iro.ui.Slider, options: { sliderType: "value" } },
        ],
    });
    let applyingServerColor = false;
    let colorTimer;
    let pendingColor;
    let colorInFlight;
    let lastColorSend = -Infinity;
    let colorImmediate = false;
    let latestColor;
    let pendingColorPersist = false;
    let colorInFlightPersist = false;
    let pickerBackground = "";

    function showPage() {
        const pickingColor = window.location.hash === "#kleurkiezer";
        document.getElementById("effect-page").hidden = pickingColor;
        document.getElementById("picker-page").hidden = !pickingColor;
        document.body.style.backgroundColor = pickingColor ? pickerBackground : "";
    }

    function openColorPicker() {
        history.pushState({ colorPicker: true }, "", "#kleurkiezer");
        showPage();
        window.scrollTo(0, 0);
    }

    clockChooseColor.addEventListener("click", openColorPicker);
    document.getElementById("scroll-choose-color").addEventListener("click", openColorPicker);
    document.getElementById("back-to-effects").addEventListener("click", () => {
        if (history.state && history.state.colorPicker) {
            history.back();
        } else {
            history.replaceState(null, "", window.location.pathname + window.location.search);
            showPage();
        }
    });
    window.addEventListener("popstate", showPage);
    window.addEventListener("hashchange", showPage);
    showPage();

    function setPickerBackground(color) {
        pickerBackground = color;
        if (window.location.hash === "#kleurkiezer") document.body.style.backgroundColor = color;
    }

    function sendPendingColor() {
        if (colorInFlight !== undefined || pendingColor === undefined) return;
        const remaining = 200 - (performance.now() - lastColorSend);
        if (!colorImmediate && remaining > 0) {
            if (colorTimer === undefined) {
                colorTimer = setTimeout(() => {
                    colorTimer = undefined;
                    sendPendingColor();
                }, remaining);
            }
            return;
        }
        clearTimeout(colorTimer);
        colorTimer = undefined;
        if (!wsEffect || wsEffect.readyState !== WebSocket.OPEN) {
            pendingColor = undefined;
            setStatus("Geen verbinding: kleur niet opgeslagen.", true);
            return;
        }
        colorInFlight = pendingColor;
        colorInFlightPersist = pendingColorPersist;
        pendingColor = undefined;
        colorImmediate = false;
        lastColorSend = performance.now();
        setStatus(colorInFlightPersist ? "Kleur opslaan..." : "Kleur live aanpassen...");
        wsSendText(`${colorInFlightPersist ? "color" : "colorlive"}:${colorInFlight}`);
    }

    window.addEventListener("resize", () => {
        colorPicker.resize(pickerSize());
    });

    colorPicker.on("color:change", function (color) {
        const { r, g, b } = color.rgb;
        setPickerBackground(`rgb(${r}, ${g}, ${b})`);
        if (applyingServerColor) return;
        pendingColor = `${r},${g},${b}`;
        latestColor = pendingColor;
        pendingColorPersist = false;
        colorImmediate = false;
        setStatus("Kleur nog niet opgeslagen...");
        sendPendingColor();
    });

    colorPicker.on("input:end", () => {
        if (latestColor === undefined) return;
        pendingColor = latestColor;
        pendingColorPersist = true;
        colorImmediate = true;
        clearTimeout(colorTimer);
        colorTimer = undefined;
        sendPendingColor();
    });

    // ===========================
    // WebSocket setup
    // ===========================
    function connectEffect() {
        connectionIndicator.dataset.state = "connecting";
        connectionLabel.textContent = "Verbinding maken...";
        wsEffect = new WebSocket("ws://" + window.location.host + "/effect");
        let effectTimer, snakeTimer;

        wsEffect.onopen = () => {
            console.log("WebSocket connected");
            connectionIndicator.dataset.state = "connected";
            connectionLabel.textContent = "Verbonden";
            if (connectionErrorShown) clearStatusError();
            setStatus("Kleur ophalen...");
            try { wsEffect.send("getstate"); } catch (e) { }
            effectTimer = setInterval(() => {
                if (wsEffect.readyState === WebSocket.OPEN) {
                    wsEffect.send("geteffect");
                    wsEffect.send("getota");
                }
            }, 2000);
            snakeTimer = setInterval(() => {
                if (wsEffect.readyState === WebSocket.OPEN && activeEffect === "SNAKE")
                    wsEffect.send("getsnakestate");
            }, 500);
        };

        wsEffect.onclose = () => {
            console.log("WebSocket disconnected");
            connectionIndicator.dataset.state = "disconnected";
            connectionLabel.textContent = "Niet verbonden";
            clearTimeout(colorTimer);
            clearTimeout(clockTimer);
            clockTimer = undefined;
            pendingClock = undefined;
            clockInFlight = undefined;
            lastClockSend = -Infinity;
            speedControl.reset();
            brightnessControl.reset();
            rainbowSpeedControl.reset();
            rainbowBrightnessControl.reset();
            matrixSpeedControl.reset();
            matrixBrightnessControl.reset();
            matrixTrailControl.reset();
            fireSpeedControl.reset();
            fireIntensityControl.reset();
            fireBrightnessControl.reset();
            waveControls.forEach(control => control.reset());
            plasmaControlsLive.forEach(control => control.reset());
            snowControlsLive.forEach(control => control.reset());
            starsControlsLive.forEach(control => control.reset());
            warpControlsLive.forEach(control => control.reset());
            fwControlsLive.forEach(control => control.reset());
            auroraControlsLive.forEach(control => control.reset());
            confettiControlsLive.forEach(control => control.reset());
            snakeControlsLive.forEach(control => control.reset());
            rippleControlsLive.forEach(control => control.reset());
            hourglassControlsLive.forEach(control => control.reset());
            flyControlsLive.forEach(control => control.reset());
            clockPaletteControl.reset();
            clockColorControl.reset();
            clockPaletteSpeedControl.reset();
            clockColor.disabled = true;
            clockPalette.disabled = true;
            clockPaletteSpeed.disabled = true;
            flyPaletteControl.reset();
            ripplePaletteControl.reset();
            auroraPaletteControl.reset();
            wavePaletteControl.reset();
            plasmaPaletteControl.reset();
            warpPaletteControl.reset();
            warpModeControl.reset();
            warpDirectionControl.reset();
            clearInterval(effectTimer);
            clearInterval(snakeTimer);
            colorTimer = undefined;
            pendingColor = undefined;
            colorInFlight = undefined;
            latestColor = undefined;
            lastColorSend = -Infinity;
            setStatus("Verbinding verbroken; opnieuw verbinden...", true, true);
            snakeStatus.textContent = "Verbinding verbroken.";
            otaStart.disabled = true;
            otaSummary.textContent = "Updates";
            otaAppStatus.textContent = "App: verbinding verbroken.";
            otaWebStatus.textContent = "Webbestanden: verbinding verbroken.";
            setTimeout(connectEffect, 3000);
        };

        wsEffect.onmessage = (event) => {
            const msg = event.data;
            if (typeof msg === "string" && msg.startsWith("ERROR ")) {
                const refreshClock = clockPaletteControl.hasPending() || clockColorControl.hasPending() ||
                    clockPaletteSpeedControl.hasPending() ||
                    msg.toLowerCase().includes("woordklokovergang");
                const refreshWavePalette = wavePaletteControl.hasPending();
                const refreshPlasmaPalette = plasmaPaletteControl.hasPending();
                const refreshWarp = warpPaletteControl.hasPending() || warpModeControl.hasPending() ||
                    warpDirectionControl.hasPending();
                const refreshFirework = fwControlsLive.some(control => control.hasPending());
                const refreshAurora = auroraPaletteControl.hasPending() || auroraControlsLive.some(control => control.hasPending());
                const refreshConfetti = confettiControlsLive.some(control => control.hasPending());
                const refreshSnake = snakeControlsLive.some(control => control.hasPending());
                const refreshRipples = ripplePaletteControl.hasPending() || rippleControlsLive.some(control => control.hasPending());
                const refreshHourglass = hourglassControlsLive.some(control => control.hasPending());
                const refreshFireflies = flyPaletteControl.hasPending() || flyControlsLive.some(control => control.hasPending());
                speedControl.reset();
                brightnessControl.reset();
                rainbowSpeedControl.reset();
                rainbowBrightnessControl.reset();
                matrixSpeedControl.reset();
                matrixBrightnessControl.reset();
                matrixTrailControl.reset();
                fireSpeedControl.reset();
                fireIntensityControl.reset();
                fireBrightnessControl.reset();
                waveControls.forEach(control => control.reset());
                plasmaControlsLive.forEach(control => control.reset());
                snowControlsLive.forEach(control => control.reset());
                starsControlsLive.forEach(control => control.reset());
                warpControlsLive.forEach(control => control.reset());
                fwControlsLive.forEach(control => control.reset());
                auroraControlsLive.forEach(control => control.reset());
                confettiControlsLive.forEach(control => control.reset());
                snakeControlsLive.forEach(control => control.reset());
                rippleControlsLive.forEach(control => control.reset());
                hourglassControlsLive.forEach(control => control.reset());
                flyControlsLive.forEach(control => control.reset());
                clockPaletteControl.reset();
                clockColorControl.reset();
                clockPaletteSpeedControl.reset();
                flyPaletteControl.reset();
                ripplePaletteControl.reset();
                auroraPaletteControl.reset();
                wavePaletteControl.reset();
                plasmaPaletteControl.reset();
                warpPaletteControl.reset();
                warpModeControl.reset();
                warpDirectionControl.reset();
                clearTimeout(colorTimer);
                colorTimer = undefined;
                pendingColor = undefined;
                colorInFlight = undefined;
                clearTimeout(clockTimer);
                clockTimer = undefined;
                pendingClock = undefined;
                clockInFlight = undefined;
                setStatus(msg, true);
                if (refreshClock) wsSendText("getstate");
                if (refreshWavePalette) wsSendText("getwaves");
                if (refreshPlasmaPalette) wsSendText("getplasma");
                if (refreshWarp) wsSendText("getwarp");
                if (refreshFirework) wsSendText("getfirework");
                if (refreshAurora) wsSendText("getaurora");
                if (refreshConfetti) wsSendText("getconfetti");
                if (refreshSnake) wsSendText("getsnake");
                if (refreshRipples) wsSendText("getripples");
                if (refreshHourglass) wsSendText("gethourglass");
                if (refreshFireflies) wsSendText("getfireflies");
                return;
            }
            if (typeof msg === "string" && msg.startsWith("otastatus:")) {
                const [state, firmware, web, installed, available, error] = msg.slice(10).split(",");
                const hasUpdate = firmware === "1" || web === "1";
                otaSummary.textContent = state === "ready" && hasUpdate ? "Updates beschikbaar" :
                    state === "updating" ? "Update wordt geïnstalleerd" :
                    state === "error" ? "Updatecontrole mislukt" : "Updates";
                otaStart.hidden = !(state === "ready" && hasUpdate);
                otaStart.disabled = state !== "ready" || !hasUpdate;
                if (state === "checking") {
                    otaAppStatus.textContent = "App: controleren op updates...";
                    otaWebStatus.textContent = "Webbestanden: controleren op wijzigingen...";
                } else if (state === "updating") {
                    otaAppStatus.textContent = firmware === "1"
                        ? "App: update wordt geïnstalleerd; de klok herstart straks."
                        : `App: blijft ongewijzigd (versie ${installed}).`;
                    otaWebStatus.textContent = web === "1"
                        ? "Webbestanden: worden bijgewerkt; de klok herstart straks."
                        : "Webbestanden: blijven ongewijzigd.";
                } else if (state === "error") {
                    const message = `Controle of update mislukt: ${error}. Er wordt opnieuw gecontroleerd; herstart als de fout blijft.`;
                    otaAppStatus.textContent = `App: ${message}`;
                    otaWebStatus.textContent = `Webbestanden: ${message}`;
                } else if (state === "ready") {
                    otaAppStatus.textContent = firmware === "1"
                        ? `App: update beschikbaar (huidig ${installed}, beschikbaar ${available}).`
                        : `App: geen nieuwe versie beschikbaar (huidig ${installed}).`;
                    otaWebStatus.textContent = web === "1"
                        ? "Webbestanden: gewijzigde bestanden beschikbaar."
                        : "Webbestanden: geen wijzigingen beschikbaar.";
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("effect:")) {
                const receivedEffect = msg.slice(7);
                if (receivedEffect !== activeEffect) {
                    activeEffect = receivedEffect;
                    effectSelect.value = receivedEffect;
                    toggleControls(receivedEffect);
                    if (receivedEffect === "SNAKE") wsSendText("getsnakestate");
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("scrollopts:")) {
                const [duration, speed, brightness] = msg.slice(11).split(",");
                scrollDuration.value = duration;
                if (!speedControl.hasPending()) {
                    scrollSpeedSlider.value = speed;
                    scrollSpeedValue.textContent = speed;
                }
                if (brightness !== undefined && !brightnessControl.hasPending()) {
                    scrollBrightnessSlider.value = brightness;
                    scrollBrightnessValue.textContent = brightness;
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("rainbowopts:")) {
                const [speed, brightness] = msg.slice(12).split(",");
                if (!rainbowSpeedControl.hasPending()) {
                    rainbowSpeedSlider.value = speed;
                    rainbowSpeedValue.textContent = speed;
                }
                if (!rainbowBrightnessControl.hasPending()) {
                    brightnessRainbowSlider.value = brightness;
                    brightnessRainbowValue.textContent = brightness;
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("matrixopts:")) {
                const [speed, brightness, trail] = msg.slice(11).split(",");
                if (!matrixSpeedControl.hasPending()) {
                    matrixSpeedSlider.value = speed;
                    matrixSpeedValue.textContent = speed;
                }
                if (!matrixBrightnessControl.hasPending()) {
                    brightnessMatrixSlider.value = brightness;
                    brightnessMatrixValue.textContent = brightness;
                }
                if (!matrixTrailControl.hasPending()) {
                    matrixTrail.value = trail;
                    matrixTrailValue.textContent = trail;
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("fireopts:")) {
                const [speed, intensity, brightness] = msg.slice(9).split(",");
                if (!fireSpeedControl.hasPending()) {
                    fireSpeedSlider.value = speed;
                    fireSpeedValue.textContent = speed;
                }
                if (!fireIntensityControl.hasPending()) {
                    fireIntensitySlider.value = intensity;
                    fireIntensityValue.textContent = intensity;
                }
                if (!fireBrightnessControl.hasPending()) {
                    brightnessFireSlider.value = brightness;
                    brightnessFireValue.textContent = brightness;
                }
                return;
            }
            if (typeof msg === "string" && msg.startsWith("wavesopts:")) {
                const [palette, speed, scroll, shift, colorSpeed, brightness] = msg.slice(10).split(",");
                if (!wavePaletteControl.hasPending()) wavePalette.value = palette;
                const values = [speed, scroll, shift, colorSpeed, brightness];
                const sliders = [waveSpeedSlider, waveScrollSlider, waveColorShiftSlider,
                    waveColorSpeedSlider, brightnessWaveSlider];
                const labels = [waveSpeedValue, waveScrollValue, waveColorShiftValue,
                    waveColorSpeedValue, brightnessWaveValue];
                waveControls.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("plasmaopts:")) {
                const [palette, speed, scale, brightness] = msg.slice(11).split(",");
                if (!plasmaPaletteControl.hasPending()) plasmaPalette.value = palette;
                const values = [speed, scale, brightness];
                const sliders = [plasmaSpeedSlider, plasmaScaleSlider, brightnessPlasmaSlider];
                const labels = [plasmaSpeedValue, plasmaScaleValue, brightnessPlasmaValue];
                plasmaControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("snowopts:")) {
                const values = msg.slice(9).split(",");
                const sliders = [snowSpeedSlider, snowCountSlider, snowWindSlider, brightnessSnowSlider];
                const labels = [snowSpeedValue, snowCountValue, snowWindValue, brightnessSnowValue];
                snowControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("starsopts:")) {
                const values = msg.slice(10).split(",");
                const sliders = [starsCountSlider, starsDimTimeSlider, starsAppSpeedSlider,
                    starsColorModeSlider, brightnessStarsSlider];
                const labels = [starsCountValue, starsDimTimeValue, starsAppSpeedValue,
                    starsColorModeValue, brightnessStarsValue];
                starsControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("warpopts:")) {
                const [palette, mode, speed, brightness, angleStep, colorStep, direction] = msg.slice(9).split(",");
                if (!warpPaletteControl.hasPending()) warpPalette.value = palette;
                if (!warpModeControl.hasPending()) warpMode.value = mode;
                if (!warpDirectionControl.hasPending()) warpDirectionSlider.value = direction;
                const values = [speed, brightness, angleStep, colorStep];
                const sliders = [warpSpeedSlider, brightnessWarpSlider, warpAngleStepSlider, warpColorStepSlider];
                const labels = [warpSpeedValue, brightnessWarpValue, warpAngleStepValue, warpColorStepValue];
                warpControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("fwopts:")) {
                const values = msg.slice(7).split(",");
                const sliders = [fwCountSlider, fwSpeedSlider, fwFadeSpeedSlider, fwTwinkleSlider, fwCometSlider, fwBurstSlider, fwBrightnessSlider];
                const labels = [fwCountValue, fwSpeedValue, fwFadeSpeedValue, fwTwinkleValue, fwCometValue, fwBurstValue, fwBrightnessValue];
                fwControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("auroraopts:")) {
                const [palette, ...values] = msg.slice(11).split(",");
                if (!auroraPaletteControl.hasPending()) auPalette.value = palette;
                const sliders = [auTimeSlider, auSpeedSlider, auScaleSlider, auYoffsetSlider, brightnessAuSlider];
                const labels = [auTimeValue, auSpeedValue, auScaleValue, auYoffsetValue, brightnessAuValue];
                auroraControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("confettiopts:")) {
                const values = msg.slice(13).split(",");
                const sliders = [confDensitySlider, confSpeedSlider, confFadeSlider, confSatSlider, brightnessConfSlider];
                const labels = [confDensityValue, confSpeedValue, confFadeValue, confSatValue, brightnessConfValue];
                confettiControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("rippleopts:")) {
                const [palette, ...values] = msg.slice(11).split(",");
                if (!ripplePaletteControl.hasPending()) ripplePalette.value = palette;
                const sliders = [rippleSpeed, rippleCount, rippleBrightness];
                const labels = [rippleSpeedValue, rippleCountValue, rippleBrightnessValue];
                rippleControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("hourglassopts:")) {
                const values = msg.slice(14).split(",");
                const sliders = [hourglassSpeed, hourglassBrightness];
                const labels = [hourglassSpeedValue, hourglassBrightnessValue];
                hourglassControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("firefliesopts:")) {
                const [palette, ...values] = msg.slice(14).split(",");
                if (!flyPaletteControl.hasPending()) flyPalette.value = palette;
                const sliders = [flySpeed, flyCount, flyBrightness];
                const labels = [flySpeedValue, flyCountValue, flyBrightnessValue];
                flyControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("snakeopts:")) {
                const values = msg.slice(10).split(",");
                const sliders = [snakeLengthModeSlider, brightnessSnakeSlider, snakeTargetsSlider];
                const labels = [snakeLengthModeValue, brightnessSnakeValue, snakeTargetsValue];
                snakeControlsLive.forEach((control, index) => {
                    if (!control.hasPending()) {
                        sliders[index].value = values[index];
                        labels[index].textContent = values[index];
                    }
                });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("snakestate:")) {
                const [score, highScore, active, saveError] = msg.slice(11).split(",");
                snakeScore.textContent = `Score: ${score}`;
                snakeHighScore.textContent = `Hoogste score: ${highScore}`;
                snakeStatus.textContent = saveError === "1" ? "Highscore niet opgeslagen; probeer opnieuw." :
                    active === "1" ? "Spel bezig" : "Spel afgelopen";
                snakeButtons.forEach(button => { button.disabled = active !== "1"; });
                return;
            }
            if (typeof msg === "string" && msg.startsWith("snakedir:")) return;
            if (typeof msg === "string" && msg.startsWith("clockcolor:")) {
                clockColorControl.receive(msg);
                clockColor.disabled = false;
                clockPalette.disabled = clockColor.value !== "1";
                clockPaletteSpeed.disabled = clockColor.value !== "1";
                updateClockColorControls();
                return;
            }
            if (typeof msg === "string" && (clockPaletteControl.receive(msg) || wavePaletteControl.receive(msg) ||
                plasmaPaletteControl.receive(msg) || warpPaletteControl.receive(msg) ||
                warpModeControl.receive(msg) || warpDirectionControl.receive(msg) ||
                auroraPaletteControl.receive(msg) || ripplePaletteControl.receive(msg) ||
                flyPaletteControl.receive(msg))) return;
            if (typeof msg === "string" && (clockPaletteSpeedControl.receive(msg) ||
                speedControl.receive(msg) || brightnessControl.receive(msg) ||
                rainbowSpeedControl.receive(msg) || rainbowBrightnessControl.receive(msg) ||
                matrixSpeedControl.receive(msg) || matrixBrightnessControl.receive(msg) ||
                matrixTrailControl.receive(msg) || fireSpeedControl.receive(msg) ||
                fireIntensityControl.receive(msg) || fireBrightnessControl.receive(msg) ||
                waveControls.some(control => control.receive(msg)) ||
                plasmaControlsLive.some(control => control.receive(msg)) ||
                snowControlsLive.some(control => control.receive(msg)) ||
                starsControlsLive.some(control => control.receive(msg)) ||
                warpControlsLive.some(control => control.receive(msg)) ||
                fwControlsLive.some(control => control.receive(msg)) ||
                auroraControlsLive.some(control => control.receive(msg)) ||
                confettiControlsLive.some(control => control.receive(msg)) ||
                snakeControlsLive.some(control => control.receive(msg)) ||
                rippleControlsLive.some(control => control.receive(msg)) ||
                hourglassControlsLive.some(control => control.receive(msg)) ||
                flyControlsLive.some(control => control.receive(msg)))) return;
            if (typeof msg === "string" && msg.startsWith("clockmode:")) {
                clockTransition.value = msg.slice(10);
                setStatus("Woordklokovergang geladen.");
                return;
            }
            if (typeof msg === "string" && (msg.startsWith("clockopts:") || msg.startsWith("clocklive:"))) {
                const saved = msg.startsWith("clockopts:");
                const received = msg.slice(10);
                if (clockInFlight !== undefined &&
                    (received !== clockInFlight || saved !== clockInFlightPersist)) return;
                clockInFlight = undefined;
                if (pendingClock === received && (saved || !pendingClockPersist)) {
                    clearTimeout(clockTimer);
                    clockTimer = undefined;
                    pendingClock = undefined;
                }
                if (pendingClock !== undefined) {
                    if (clockTimer === undefined) sendPendingClock();
                    return;
                }
                const [hetIs, brightness] = received.split(",");
                HETISynSlider.checked = hetIs === "1";
                brightnessClockSlider.value = brightness;
                brightnessClockValue.textContent = brightness;
                setStatus(saved ? "Woordklokinstellingen opgeslagen." :
                    "Woordklok live aangepast; nog niet opgeslagen.");
                return;
            }
            if (typeof msg === "string" && msg.startsWith("scroll:")) {
                scrollText.value = msg.slice(7);
                setStatus("Bericht opgeslagen.");
                return;
            }

            try {
                const data = JSON.parse(msg);
                if (data.effect !== undefined) {
                    effectData = data;
                    syncUIFromEffectData();
                }

                // Zet colorpicker en achtergrond als kleur aanwezig is
                if (data.color_r !== undefined && data.color_g !== undefined && data.color_b !== undefined) {
                    const receivedColor = `${data.color_r},${data.color_g},${data.color_b}`;
                    const saved = data.saved !== false;
                    if (colorInFlight !== undefined &&
                        (receivedColor !== colorInFlight || saved !== colorInFlightPersist)) return;
                    colorInFlight = undefined;
                    if (pendingColor === receivedColor && (saved || !pendingColorPersist)) {
                        clearTimeout(colorTimer);
                        colorTimer = undefined;
                        pendingColor = undefined;
                    }
                    if (pendingColor !== undefined) {
                        if (colorTimer === undefined) sendPendingColor();
                        return;
                    }
                    applyingServerColor = true;
                    colorPicker.color.rgb = {
                        r: data.color_r,
                        g: data.color_g,
                        b: data.color_b
                    };
                    applyingServerColor = false;
                    setPickerBackground(`rgb(${data.color_r}, ${data.color_g}, ${data.color_b})`);
                    setStatus(saved ? "Kleur opgeslagen." :
                        "Kleur live aangepast; nog niet opgeslagen.");
                }
            } catch (e) {
                console.log("Server message:", msg);
            }
        };
    }

    // ===========================
    // Start
    // ===========================
    toggleControls(effectSelect.value);
    connectEffect();
});
