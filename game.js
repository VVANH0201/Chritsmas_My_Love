(function () {
  const CONFIG = window.CHRISTMAS_CONFIG;
  const audio = window.christmasAudio;

  // DOM Elements
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const passcodeOverlay = document.getElementById("passcode-overlay");
  const passcodeCard = document.getElementById("passcode-card");
  const passcodeTitle = document.getElementById("passcode-title");
  const passcodePhotoImg = document.getElementById("passcode-photo-img");
  const pinDisplay = document.getElementById("pin-display");
  const pinLockIcon = document.getElementById("pin-lock-icon");
  const pinDotEls = Array.from(document.querySelectorAll(".pin-digit"));
  const passcodeHint = document.getElementById("passcode-hint");
  const keyBtns = Array.from(document.querySelectorAll(".key-btn"));

  const startOverlay = document.getElementById("start-overlay");
  const btnStart = document.getElementById("btn-start");

  const giftToast = document.getElementById("gift-toast");
  const toastIcon = document.getElementById("toast-icon");
  const toastHeading = document.getElementById("toast-heading");
  const toastBody = document.getElementById("toast-body");

  const giftCardOverlay = document.getElementById("gift-card-overlay");
  const giftCardBadge = document.getElementById("gift-card-badge");
  const giftCardTitle = document.getElementById("gift-card-title");
  const giftCardBody = document.getElementById("gift-card-body");
  const giftCardActions = document.getElementById("gift-card-actions");
  const btnGiftContinue = document.getElementById("btn-gift-continue");

  const victoryOverlay = document.getElementById("victory-overlay");
  const btnOpenEnvelope = document.getElementById("btn-open-envelope");

  const letterOverlay = document.getElementById("letter-overlay");
  const letterBody = document.getElementById("letter-body");
  const letterSignoff = document.getElementById("letter-signoff");
  const letterActions = document.getElementById("letter-actions");
  const btnYes = document.getElementById("btn-yes");
  const btnKhum = document.getElementById("btn-khum");

  const btnOpenAdmin = document.getElementById("btn-open-admin");
  const adminOverlay = document.getElementById("admin-overlay");
  const btnCloseAdmin = document.getElementById("btn-close-admin");
  const inlineAdminLogin = document.getElementById("inline-admin-login");
  const inlineAdminLoginForm = document.getElementById("inline-admin-login-form");
  const inlineAdminPin = document.getElementById("inline-admin-pin");
  const inlineAdminErr = document.getElementById("inline-admin-err");
  const inlineAdminDash = document.getElementById("inline-admin-dash");
  const inlineSyncStatus = document.getElementById("inline-sync-status");
  const inlineStatCount = document.getElementById("inline-stat-count");
  const inlineStatLatest = document.getElementById("inline-stat-latest");
  const inlineWishList = document.getElementById("inline-wish-list");
  const inlineBtnRefresh = document.getElementById("inline-btn-refresh");
  const inlineBtnExport = document.getElementById("inline-btn-export");
  let inlineAdminTimer = null;
  let inlineWishesCache = [];

  const finaleBanner = document.getElementById("finale-banner");
  const finaleKicker = finaleBanner.querySelector(".finale-kicker");
  const finaleTitle = finaleBanner.querySelector(".finale-title");
  const finaleSub = finaleBanner.querySelector(".finale-sub");
  const wishOverlay = document.getElementById("wish-overlay");
  const wishForm = document.getElementById("wish-form");
  const wishInput = document.getElementById("wish-input");
  const wishError = document.getElementById("wish-error");
  const btnCloseWish = document.getElementById("btn-close-wish");
  const btnSendWish = document.getElementById("btn-send-wish");

  const hudGameMode = document.getElementById("hud-game-mode");
  const hudFinaleMode = document.getElementById("hud-finale-mode");
  const hudProgressText = document.getElementById("hud-progress-text");
  const slotEls = Array.from(document.querySelectorAll(".gift-slot"));

  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnJump = document.getElementById("btn-jump");
  const btnMusic = document.getElementById("btn-music");
  const musicIcon = document.getElementById("music-icon");
  const btnFinaleMusic = document.getElementById("btn-finale-music");
  const finaleMusicIcon = document.getElementById("finale-music-icon");
  const btnReplay = document.getElementById("btn-replay");

  // Canvas logical dimensions
  let W = 1280;
  let H = 640;
  let groundY = 560;
  const WORLD_WIDTH = 2500;

  // Game state: 'passcode' | 'start' | 'playing' | 'victory' | 'letter' | 'finale'
  let gameState = "passcode";
  let enteredPin = "";
  let passcodeLocked = false;
  let time = 0;
  let toastTimer = null;
  let victoryTimer = null;

  // Input state
  const keys = { left: false, right: false };

  // Camera
  const camera = { x: 0 };

  // Player (Santa)
  const player = {
    x: 90,
    y: 0,
    w: 36,
    h: 54,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    coyoteTimer: 0,
    walkCycle: 0,
    scaleX: 1,
    scaleY: 1,
    stepTimer: 0,
    airSpin: 0,
  };

  // World scenery & entities (built relative to groundY)
  let stars = [];
  let snowflakes = [];
  let mountains = [];
  let bgTrees = [];
  let cabins = [];
  let xmasTrees = [];
  let snowmen = [];
  let candyCanes = [];
  let platforms = [];
  let worldGifts = [];
  let particles = [];

  // Finale entities
  const sleigh = {
    x: -360,
    y: 120,
    speed: 175,
    dropIndex: 0,
    dropCooldown: 0,
  };
  let fallingGifts = [];
  let hoveredGift = null;
  let wishRainActive = false;
  let wishRainTimer = 0;
  let fallingWords = [];
  let fallingHearts = [];
  let heartRainTimer = 0;
  let coupleAlpha = 0;

  // Typewriter & runaway Khum state
  let typingActive = false;
  let typingTimeout = null;
  let giftCardTypingActive = false;
  let giftCardTypingTimeout = null;
  let giftCardCurrentText = "";
  let giftCardIsFinal = false;
  let khumDodgeCount = 0;

  // ==================== INITIALIZATION ====================
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, Math.floor(rect.width));
    H = Math.max(320, Math.floor(rect.height));
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prevGroundY = groundY;
    groundY = H - 56;

    if (prevGroundY && prevGroundY !== groundY) {
      const dy = groundY - prevGroundY;
      player.y += dy;
      platforms.forEach((p) => (p.y += dy));
      worldGifts.forEach((g) => (g.baseY += dy));
      fallingGifts.forEach((fg) => {
        if (fg.isGiant) fg.x = W * 0.5;
        if (fg.landed) fg.y = groundY - fg.size;
      });
    }
  }

  function buildWorld() {
    stars = [];
    for (let i = 0; i < 85; i++) {
      stars.push({
        x: Math.random() * 1600,
        y: Math.random() * 0.55,
        r: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.2,
      });
    }

    snowflakes = [];
    for (let i = 0; i < 95; i++) {
      snowflakes.push({
        x: Math.random() * 1600,
        y: Math.random() * 700,
        r: 1.3 + Math.random() * 2.6,
        vy: 24 + Math.random() * 44,
        vx: -14 + Math.random() * 10,
        alpha: 0.4 + Math.random() * 0.55,
      });
    }

    mountains = [];
    let mx = -120;
    while (mx < WORLD_WIDTH + 600) {
      const mw = 180 + Math.random() * 150;
      const mh = 150 + Math.random() * 130;
      mountains.push({
        x: mx,
        w: mw,
        h: mh,
        shade: Math.random() > 0.5 ? "#334763" : "#283952",
        snowRatio: 0.34 + Math.random() * 0.1,
      });
      mx += mw * 0.62;
    }

    bgTrees = [];
    for (let tx = -40; tx < WORLD_WIDTH + 300; tx += 52 + Math.random() * 34) {
      const layer = Math.random() > 0.45 ? 1 : 0;
      bgTrees.push({
        x: tx,
        h: layer === 1 ? 115 + Math.random() * 55 : 155 + Math.random() * 65,
        w: layer === 1 ? 62 + Math.random() * 24 : 80 + Math.random() * 30,
        layer,
        color: layer === 1 ? "#355d66" : "#26434c",
        snowCap: Math.random() > 0.3,
      });
    }
    bgTrees.sort((a, b) => a.layer - b.layer);

    // Cozy cabins spaced along the village
    cabins = [
      { x: 320, w: 148, h: 98, roofH: 52 },
      { x: 760, w: 152, h: 100, roofH: 54 },
      { x: 1180, w: 144, h: 96, roofH: 50 },
      { x: 1620, w: 154, h: 100, roofH: 54 },
      { x: 2050, w: 148, h: 98, roofH: 52 },
    ];

    // Decorated Christmas trees
    xmasTrees = [
      { x: 560, h: 156, w: 94 },
      { x: 1020, h: 144, w: 86 },
      { x: 1465, h: 162, w: 98 },
      { x: 1900, h: 150, w: 90 },
      { x: 2300, h: 166, w: 100 },
    ];

    // Cute Snowmen standing around the village
    snowmen = [
      { x: 245, scale: 1.0, scarf: "#dc2626" },
      { x: 945, scale: 0.92, scarf: "#16a34a" },
      { x: 1555, scale: 1.04, scarf: "#dc2626" },
      { x: 2235, scale: 0.95, scarf: "#eab308" },
    ];

    // Classic Red & White Candy Canes along the snowy path
    candyCanes = [
      { x: 195, h: 34, dir: 1 },
      { x: 500, h: 32, dir: -1 },
      { x: 622, h: 36, dir: 1 },
      { x: 1125, h: 34, dir: -1 },
      { x: 1390, h: 36, dir: 1 },
      { x: 1825, h: 34, dir: -1 },
      { x: 1975, h: 36, dir: 1 },
    ];

    // Floating snowy platforms + cabin rooftop colliders
    platforms = [
      // Floating platforms
      { x: 645, y: groundY - 155, w: 138, h: 18, type: "float" },
      { x: 965, y: groundY - 125, w: 134, h: 18, type: "float" },
      { x: 1345, y: groundY - 170, w: 140, h: 18, type: "float" },
      { x: 1810, y: groundY - 145, w: 140, h: 18, type: "float" },
      { x: 2180, y: groundY - 165, w: 146, h: 18, type: "float" },
    ];

    // 6 Collectible Gifts positioned on rooftops and floating platforms
    const giftPositions = [
      { x: cabins[0].x + cabins[0].w / 2, y: groundY - cabins[0].h - 36 },
      { x: platforms[0].x + platforms[0].w / 2, y: platforms[0].y - 34 },
      { x: platforms[1].x + platforms[1].w / 2, y: platforms[1].y - 34 },
      { x: platforms[2].x + platforms[2].w / 2, y: platforms[2].y - 34 },
      { x: cabins[3].x + cabins[3].w / 2, y: groundY - cabins[3].h - 36 },
      { x: platforms[4].x + platforms[4].w / 2, y: platforms[4].y - 34 },
    ];

    worldGifts = CONFIG.gifts.map((g, idx) => ({
      ...g,
      index: idx,
      x: giftPositions[idx].x,
      baseY: giftPositions[idx].y,
      size: 32,
      collected: false,
      bobPhase: idx * 1.1,
    }));

    resetPlayer();
  }

  function resetPlayer() {
    player.x = 80;
    player.y = groundY - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.jumpsLeft = 2;
    player.coyoteTimer = 0;
    player.scaleX = 1;
    player.scaleY = 1;
    player.stepTimer = 0;
    player.airSpin = 0;
    camera.x = 0;
  }

  function resetGame() {
    if (toastTimer) clearTimeout(toastTimer);
    if (victoryTimer) clearTimeout(victoryTimer);
    if (typingTimeout) clearTimeout(typingTimeout);
    if (giftCardTypingTimeout) clearTimeout(giftCardTypingTimeout);
    typingActive = false;
    giftCardTypingActive = false;

    giftToast.classList.add("hidden");
    giftCardOverlay.classList.add("hidden");
    victoryOverlay.classList.add("hidden");
    letterOverlay.classList.add("hidden");
    resetLetterButtons();
    wishOverlay.classList.add("hidden");
    wishInput.value = "";
    wishError.classList.add("hidden");
    finaleBanner.classList.add("hidden");
    finaleKicker.textContent = "• MERRY CHRISTMAS •";
    finaleTitle.textContent = "Ông già Noel đang gửi quà đến em!";
    finaleSub.textContent = "Chạm vào hộp quà khổng lồ rơi xuống để mở bất ngờ 🎁";
    hudFinaleMode.classList.add("hidden");
    hudGameMode.classList.remove("hidden");

    slotEls.forEach((el, i) => {
      el.classList.remove("collected");
      el.style.background = "";
      el.textContent = String(i + 1);
    });
    hudProgressText.textContent = "Thu thập đủ 6 món quà để mở thiệp thư bí mật";

    particles = [];
    fallingGifts = [];
    hoveredGift = null;
    wishRainActive = false;
    wishRainTimer = 0;
    fallingWords = [];
    fallingHearts = [];
    heartRainTimer = 0;
    coupleAlpha = 0;
    canvas.style.cursor = "default";

    buildWorld();
    gameState = "playing";
  }

  // ==================== CONTROLS & UI EVENTS ====================
  function triggerJump() {
    if (gameState !== "playing") return;
    if (player.onGround || player.coyoteTimer > 0) {
      player.vy = -610;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpsLeft = 1;
      player.scaleX = 0.82;
      player.scaleY = 1.22;
      player.airSpin = 0;
      audio.playJump();
      spawnSnowPuff(player.x + player.w / 2, player.y + player.h, 8);
    } else if (player.jumpsLeft > 0) {
      player.vy = -560;
      player.jumpsLeft = 0;
      player.scaleX = 0.85;
      player.scaleY = 1.18;
      player.airSpin = Math.PI * 2;
      audio.playJump();
      spawnSnowPuff(player.x + player.w / 2, player.y + player.h, 10);
      spawnSparkleBurst(player.x + player.w / 2, player.y + player.h, "#fde047", 8, false);
    }
  }

  // ==================== PASSCODE GATE ====================
  function initPasscodeGate() {
    const cfg = CONFIG.passcode || {
      code: "1008",
      title: "Món quà dành cho em",
      hint: "Gợi ý: Sinh nhật của người anh thương",
      photo: CONFIG.memories[0].src,
    };
    passcodeTitle.textContent = cfg.title;
    passcodeHint.textContent = cfg.hint;
    passcodePhotoImg.src = cfg.photo;
    renderPinDots();
  }

  function renderPinDots() {
    pinDotEls.forEach((el, idx) => {
      const hasChar = idx < enteredPin.length;
      el.textContent = hasChar ? enteredPin[idx] : "•";
      el.classList.toggle("filled", hasChar);
    });
  }

  function handlePasscodeKey(key) {
    if (gameState !== "passcode" || passcodeLocked) return;
    const targetCode = String((CONFIG.passcode && CONFIG.passcode.code) || "1008");
    const defaultHint = (CONFIG.passcode && CONFIG.passcode.hint) || "Gợi ý: Sinh nhật của người anh thương";

    if (key === "clear") {
      enteredPin = "";
      audio.playKeyTap();
      pinDisplay.classList.remove("error");
      passcodeHint.classList.remove("error");
      passcodeHint.textContent = defaultHint;
      renderPinDots();
      return;
    }

    if (key === "back") {
      if (enteredPin.length > 0) {
        enteredPin = enteredPin.slice(0, -1);
        audio.playKeyTap();
        pinDisplay.classList.remove("error");
        passcodeHint.classList.remove("error");
        passcodeHint.textContent = defaultHint;
        renderPinDots();
      }
      return;
    }

    if (/^\d$/.test(key) && enteredPin.length < targetCode.length) {
      enteredPin += key;
      audio.playKeyTap();
      renderPinDots();

      if (enteredPin.length === targetCode.length) {
        passcodeLocked = true;
        if (enteredPin === targetCode) {
          pinDisplay.classList.remove("error");
          pinDisplay.classList.add("success");
          pinLockIcon.textContent = "🔓";
          passcodeHint.classList.remove("error");
          passcodeHint.textContent = "Chính xác! Đang mở món quà... 🎄";
          audio.playVictory();

          setTimeout(() => {
            passcodeOverlay.classList.add("hidden");
            startOverlay.classList.remove("hidden");
            gameState = "start";
            passcodeLocked = false;
          }, 680);
        } else {
          pinDisplay.classList.add("error");
          passcodeHint.classList.add("error");
          passcodeHint.textContent = "Sai mật mã rồi, thử lại nhé! ❄️";
          audio.playError();
          passcodeCard.classList.remove("shake");
          void passcodeCard.offsetWidth;
          passcodeCard.classList.add("shake");

          setTimeout(() => {
            enteredPin = "";
            renderPinDots();
            pinDisplay.classList.remove("error");
            passcodeHint.classList.remove("error");
            passcodeHint.textContent = defaultHint;
            passcodeLocked = false;
          }, 720);
        }
      }
    }
  }

  keyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      handlePasscodeKey(btn.dataset.key);
    });
  });

  window.addEventListener("keydown", (e) => {
    if (!adminOverlay.classList.contains("hidden")) {
      if (e.code === "Escape") closeAdminModal();
      return;
    }

    if (gameState === "passcode") {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handlePasscodeKey(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handlePasscodeKey("back");
      } else if (e.key === "Escape" || e.key === "Delete") {
        e.preventDefault();
        handlePasscodeKey("clear");
      }
      return;
    }

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      keys.left = true;
      btnLeft.classList.add("active");
    }
    if (e.code === "ArrowRight" || e.code === "KeyD") {
      keys.right = true;
      btnRight.classList.add("active");
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      if (gameState === "playing") {
        e.preventDefault();
        triggerJump();
        btnJump.classList.add("active");
      }
    }
    if (e.code === "Escape" && !wishOverlay.classList.contains("hidden")) {
      closeWishModal();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      keys.left = false;
      btnLeft.classList.remove("active");
    }
    if (e.code === "ArrowRight" || e.code === "KeyD") {
      keys.right = false;
      btnRight.classList.remove("active");
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      btnJump.classList.remove("active");
    }
  });

  function bindHoldButton(el, onDown, onUp) {
    const start = (e) => {
      e.preventDefault();
      el.classList.add("active");
      onDown();
    };
    const end = (e) => {
      e.preventDefault();
      el.classList.remove("active");
      onUp();
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
  }

  bindHoldButton(btnLeft, () => (keys.left = true), () => (keys.left = false));
  bindHoldButton(btnRight, () => (keys.right = true), () => (keys.right = false));
  btnJump.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    triggerJump();
  });

  function syncMusicIcons(muted) {
    const icon = muted ? "🔇" : "⏸";
    musicIcon.textContent = icon;
    finaleMusicIcon.textContent = icon;
  }

  btnMusic.addEventListener("click", () => syncMusicIcons(audio.toggleMute()));
  btnFinaleMusic.addEventListener("click", () => syncMusicIcons(audio.toggleMute()));

  btnStart.addEventListener("click", () => {
    startOverlay.classList.add("hidden");
    gameState = "playing";
    audio.startBgm();
    syncMusicIcons(audio.isMuted);
  });

  btnOpenEnvelope.addEventListener("click", () => {
    audio.playPop();
    victoryOverlay.classList.add("hidden");
    openLetterModal();
  });

  function resetLetterButtons() {
    khumDodgeCount = 0;
    btnKhum.textContent = "Khum";
    btnKhum.classList.remove("is-running", "khum-anim-spin", "khum-anim-flip", "khum-anim-jelly");
    btnKhum.style.left = "";
    btnKhum.style.top = "";
    if (btnKhum.parentElement !== letterActions) {
      letterActions.appendChild(btnKhum);
    }
    btnYes.style.transform = "";
    btnYes.style.boxShadow = "";
    btnYes.classList.remove("glow-boost");
  }

  let lastKhumDodgeAt = 0;

  function dodgeKhumButton(e) {
    if (gameState !== "letter") return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const now = performance.now();
    if (now - lastKhumDodgeAt < 260) return;
    lastKhumDodgeAt = now;

    khumDodgeCount++;
    audio.playKeyTap();
    btnKhum.blur();

    // Update Khum button text according to attempt count
    if (khumDodgeCount === 1) {
      btnKhum.textContent = "Đồng ý đi chứ";
    } else {
      btnKhum.textContent = "Không được khum";
    }

    // Reparent to full-viewport overlay on first dodge so it can roam the whole screen smoothly
    if (!btnKhum.classList.contains("is-running")) {
      const rect = btnKhum.getBoundingClientRect();
      letterOverlay.appendChild(btnKhum);
      btnKhum.classList.add("is-running");
      btnKhum.style.left = rect.left + "px";
      btnKhum.style.top = rect.top + "px";
      void btnKhum.offsetWidth;
    }

    // Pick a safe random position inside the stage area (above the bottom HUD) away from current spot & Yes button
    const stageRect = document.getElementById("stage-wrap").getBoundingClientRect();
    const btnRect = btnKhum.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const pad = 20;
    const minX = stageRect.left + pad;
    const minY = stageRect.top + pad;
    const maxX = Math.max(minX, stageRect.right - btnRect.width - pad);
    const maxY = Math.max(minY, stageRect.bottom - btnRect.height - pad);

    let nextX = minX;
    let nextY = minY;
    for (let tries = 0; tries < 24; tries++) {
      const cx = minX + Math.random() * (maxX - minX);
      const cy = minY + Math.random() * (maxY - minY);
      const distFromSelf = Math.hypot(cx - btnRect.left, cy - btnRect.top);
      const overlapsYes =
        cx < yesRect.right + 30 &&
        cx + btnRect.width > yesRect.left - 30 &&
        cy < yesRect.bottom + 30 &&
        cy + btnRect.height > yesRect.top - 30;
      if (distFromSelf > 110 && !overlapsYes) {
        nextX = cx;
        nextY = cy;
        break;
      }
      nextX = cx;
      nextY = cy;
    }

    btnKhum.style.left = Math.round(nextX) + "px";
    btnKhum.style.top = Math.round(nextY) + "px";

    // Trigger bouncy spin / flip / jelly animation on each dodge
    const animClasses = ["khum-anim-spin", "khum-anim-flip", "khum-anim-jelly"];
    btnKhum.classList.remove(...animClasses);
    void btnKhum.offsetWidth;
    btnKhum.classList.add(animClasses[(khumDodgeCount - 1) % animClasses.length]);

    // Sparkle puff at takeoff spot
    spawnSparkleBurst(
      btnRect.left + btnRect.width / 2,
      btnRect.top + btnRect.height / 2,
      "#22c55e",
      10,
      true
    );

    // Grow and intensify glow on the Yes button
    const scale = Math.min(1 + khumDodgeCount * 0.16, 1.85);
    const glowSize = 18 + khumDodgeCount * 10;
    const goldAlpha = Math.min(0.45 + khumDodgeCount * 0.12, 0.95);
    btnYes.style.transform = `scale(${scale.toFixed(2)})`;
    btnYes.style.boxShadow = `0 10px 28px rgba(185, 28, 28, 0.65), 0 0 ${glowSize}px rgba(253, 224, 71, ${goldAlpha.toFixed(2)}), 0 0 ${glowSize * 1.6}px rgba(251, 191, 36, 0.45)`;
    btnYes.classList.add("glow-boost");
  }

  btnYes.addEventListener("click", () => {
    audio.playVictory();
    resetLetterButtons();
    letterOverlay.classList.add("hidden");
    enterFinaleMode();
  });

  btnKhum.addEventListener("mouseenter", (e) => {
    // Only trigger mouseenter on non-touch hover (prevents synthetic mobile mouseenter after touchstart)
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    dodgeKhumButton(e);
  });
  btnKhum.addEventListener("touchstart", dodgeKhumButton, { passive: false });
  btnKhum.addEventListener("pointerdown", dodgeKhumButton);
  btnKhum.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    dodgeKhumButton(e);
  });

  // Proximity dodge on mobile touchmove / touchstart near the Khum button
  letterOverlay.addEventListener(
    "touchmove",
    (e) => {
      if (gameState !== "letter" || letterActions.classList.contains("hidden")) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const r = btnKhum.getBoundingClientRect();
      const pad = 26;
      if (
        touch.clientX >= r.left - pad &&
        touch.clientX <= r.right + pad &&
        touch.clientY >= r.top - pad &&
        touch.clientY <= r.bottom + pad
      ) {
        dodgeKhumButton(e);
      }
    },
    { passive: false }
  );

  // ==================== IN-PAGE ADMIN PANEL ====================
  function formatWishTime(iso) {
    try {
      return new Date(iso).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (_) {
      return iso || "";
    }
  }

  async function loadInlineWishes() {
    const backend = CONFIG.wishBackend || {};
    const fbUrl = (backend.firebaseDbUrl || "").replace(/\/+$/, "");
    const localWishes = JSON.parse(localStorage.getItem("christmas_wishes_v1") || "[]");
    const map = new Map();
    localWishes.forEach((w) => map.set(w.id || w.createdAt + w.text, { ...w, source: "local" }));

    let cloudConnected = false;

    // 1. Try Vercel Serverless API (/api/wishes) first
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/wishes");
        if (res.ok) {
          const data = await res.json();
          if (data && data.configured && Array.isArray(data.wishes)) {
            data.wishes.forEach((item) => {
              if (!item || !item.text) return;
              const id = item.id || item.createdAt + item.text;
              map.set(id, { ...item, id, source: "vercel" });
            });
            cloudConnected = true;
            inlineSyncStatus.textContent = "☁️ Đã kết nối Vercel Cloud (tự làm mới mỗi 5s)";
          }
        }
      } catch (_) {}
    }

    // 2. Fallback: Optional Firebase Realtime Database
    if (!cloudConnected && fbUrl) {
      try {
        const res = await fetch(`${fbUrl}/wishes.json`);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === "object") {
            Object.entries(data).forEach(([fbKey, item]) => {
              if (!item || !item.text) return;
              const id = item.id || fbKey;
              map.set(id, { ...item, id, fbKey, source: "cloud" });
            });
          }
          cloudConnected = true;
          inlineSyncStatus.textContent = "☁️ Đã kết nối Firebase Cloud (tự làm mới mỗi 5s)";
        }
      } catch (_) {}
    }

    if (!cloudConnected) {
      inlineSyncStatus.textContent = "💾 Chế độ cục bộ · Kết nối Vercel Storage để nhận từ máy khác";
    }

    inlineWishesCache = Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    renderInlineWishes();
  }

  function renderInlineWishes() {
    inlineStatCount.textContent = String(inlineWishesCache.length);
    inlineStatLatest.textContent = inlineWishesCache.length
      ? formatWishTime(inlineWishesCache[0].createdAt)
      : "Chưa có";

    if (!inlineWishesCache.length) {
      inlineWishList.innerHTML =
        '<div class="admin-wish-empty">🎄 Chưa có lời ước nguyện nào được gửi tới ông già Noel.</div>';
      return;
    }

    inlineWishList.innerHTML = inlineWishesCache
      .map(
        (w, idx) => `
      <div class="admin-wish-item">
        <div class="admin-wish-meta">
          <span>✨ Điều ước #${inlineWishesCache.length - idx} · ${escapeHtml(w.device || "Web")}</span>
          <span>🕒 ${escapeHtml(formatWishTime(w.createdAt))}</span>
        </div>
        <div class="admin-wish-text">${escapeHtml(w.text)}</div>
        <div class="admin-wish-btns">
          <button type="button" class="hud-btn admin-mini-btn" data-icopy="${idx}">📋 Sao chép</button>
          <button type="button" class="hud-btn jump-btn admin-mini-btn" data-idel="${idx}">🗑 Xóa</button>
        </div>
      </div>
    `
      )
      .join("");

    inlineWishList.querySelectorAll("[data-icopy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = inlineWishesCache[Number(btn.dataset.icopy)];
        if (w && navigator.clipboard) {
          navigator.clipboard.writeText(w.text);
          btn.textContent = "✅ Đã chép";
          setTimeout(() => (btn.textContent = "📋 Sao chép"), 1400);
        }
      });
    });

    inlineWishList.querySelectorAll("[data-idel]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const w = inlineWishesCache[Number(btn.dataset.idel)];
        if (!w) return;
        const local = JSON.parse(localStorage.getItem("christmas_wishes_v1") || "[]");
        localStorage.setItem(
          "christmas_wishes_v1",
          JSON.stringify(local.filter((item) => item.id !== w.id))
        );
        if (window.location.protocol.startsWith("http") && w.id) {
          try {
            await fetch(`/api/wishes?id=${encodeURIComponent(w.id)}`, { method: "DELETE" });
          } catch (_) {}
        }
        const fbUrl = ((CONFIG.wishBackend && CONFIG.wishBackend.firebaseDbUrl) || "").replace(/\/+$/, "");
        if (fbUrl && w.fbKey) {
          try {
            await fetch(`${fbUrl}/wishes/${w.fbKey}.json`, { method: "DELETE" });
          } catch (_) {}
        }
        loadInlineWishes();
      });
    });
  }

  function unlockInlineAdmin() {
    inlineAdminLogin.classList.add("hidden");
    inlineAdminDash.classList.remove("hidden");
    loadInlineWishes();
    if (inlineAdminTimer) clearInterval(inlineAdminTimer);
    inlineAdminTimer = setInterval(loadInlineWishes, 5000);
  }

  function openAdminModal() {
    adminOverlay.classList.remove("hidden");
    inlineAdminErr.classList.add("hidden");
    if (sessionStorage.getItem("christmas_admin_ok") === "1") {
      unlockInlineAdmin();
    } else {
      inlineAdminDash.classList.add("hidden");
      inlineAdminLogin.classList.remove("hidden");
      inlineAdminPin.value = "";
      setTimeout(() => inlineAdminPin.focus(), 120);
    }
  }

  function closeAdminModal() {
    adminOverlay.classList.add("hidden");
    if (inlineAdminTimer) {
      clearInterval(inlineAdminTimer);
      inlineAdminTimer = null;
    }
  }

  if (btnOpenAdmin) btnOpenAdmin.addEventListener("click", openAdminModal);
  btnCloseAdmin.addEventListener("click", closeAdminModal);
  adminOverlay.addEventListener("click", (e) => {
    if (e.target === adminOverlay) closeAdminModal();
  });

  inlineAdminLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const expected = String((CONFIG.wishBackend && CONFIG.wishBackend.adminPin) || "1008");
    if (inlineAdminPin.value.trim() === expected) {
      sessionStorage.setItem("christmas_admin_ok", "1");
      inlineAdminErr.classList.add("hidden");
      unlockInlineAdmin();
    } else {
      inlineAdminErr.classList.remove("hidden");
      inlineAdminPin.value = "";
      inlineAdminPin.focus();
    }
  });

  inlineBtnRefresh.addEventListener("click", loadInlineWishes);
  inlineBtnExport.addEventListener("click", () => {
    if (!inlineWishesCache.length) return;
    const content = inlineWishesCache
      .map((w, i) => `#${i + 1} [${formatWishTime(w.createdAt)}]\n${w.text}\n`)
      .join("\n-----------------------------\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dieu-uoc-giang-sinh.txt";
    a.click();
    URL.revokeObjectURL(url);
  });

  if (window.location.hash === "#admin") {
    openAdminModal();
  }
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#admin") openAdminModal();
  });

  btnCloseWish.addEventListener("click", closeWishModal);
  wishOverlay.addEventListener("click", (e) => {
    if (e.target === wishOverlay) closeWishModal();
  });

  async function saveWishRecord(text) {
    const record = {
      id: "wish_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      text,
      createdAt: new Date().toISOString(),
      device: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? "Mobile/Tablet" : "Desktop",
    };

    // 1. Always save locally so admin works immediately on the same device
    try {
      const existing = JSON.parse(localStorage.getItem("christmas_wishes_v1") || "[]");
      existing.unshift(record);
      localStorage.setItem("christmas_wishes_v1", JSON.stringify(existing));
    } catch (_) {}

    // 2. Send to Vercel Serverless API (/api/wishes -> Upstash Redis / Vercel KV)
    if (window.location.protocol.startsWith("http")) {
      try {
        await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
      } catch (_) {}
    }

    const backend = CONFIG.wishBackend || {};

    // 2. Optional Firebase Realtime Database sync (for GitHub Pages cross-device admin)
    if (backend.firebaseDbUrl) {
      const base = backend.firebaseDbUrl.replace(/\/+$/, "");
      try {
        await fetch(`${base}/wishes.json`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
      } catch (_) {}
    }

    // 3. Optional Webhook (Discord / Formspree / Google Apps Script)
    if (backend.webhookUrl) {
      try {
        await fetch(backend.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `🎄 **Điều ước Giáng Sinh mới:**\n${record.text}`,
            ...record,
          }),
        });
      } catch (_) {}
    }
  }

  wishForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = wishInput.value.trim();
    if (!text) {
      wishError.classList.remove("hidden");
      wishInput.focus();
      return;
    }
    wishError.classList.add("hidden");
    btnSendWish.disabled = true;
    btnSendWish.textContent = "✨ Đang gửi tới ông già Noel...";

    await saveWishRecord(text);

    btnSendWish.disabled = false;
    btnSendWish.textContent = "🎁 Gửi ước nguyện tới ông già Noel";
    wishInput.value = "";
    closeWishModal();
    launchGiantGiftToSky();
  });

  function spawnFallingWord(startY = -26) {
    const list =
      (CONFIG.fallingTexts && CONFIG.fallingTexts.length && CONFIG.fallingTexts) || [
        "Yêu em",
        "hẹ hẹ hẹ",
        "trabidao",
        "Mai Anh",
        "Thương em",
        "Nhớ em",
        "Thích em",
      ];
    const text = list[Math.floor(Math.random() * list.length)];
    const margin = Math.min(76, W * 0.14);
    fallingWords.push({
      text,
      baseX: margin + Math.random() * Math.max(40, W - margin * 2),
      y: startY,
      vy: 48 + Math.random() * 42,
      swayAmp: 12 + Math.random() * 18,
      swaySpeed: 1.2 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      size: 22 + Math.random() * 11,
      tilt: (Math.random() - 0.5) * 0.22,
      color: "#ffffff",
      alpha: 0,
    });
  }

  function spawnFallingHeart(startY = -22, customX = null) {
    const colors = ["#fb7185", "#f472b6", "#fda4af", "#ffffff", "#ffe4e6"];
    const margin = 36;
    fallingHearts.push({
      baseX: customX !== null ? customX : margin + Math.random() * Math.max(40, W - margin * 2),
      y: startY,
      vy: 40 + Math.random() * 42,
      swayAmp: 10 + Math.random() * 16,
      swaySpeed: 1.3 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      size: 9 + Math.random() * 11,
      tilt: (Math.random() - 0.5) * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0,
    });
  }

  function launchGiantGiftToSky() {
    audio.playVictory();
    const fg = fallingGifts[0];
    if (fg) {
      fg.flyingToSky = true;
      fg.flyElapsed = 0;
      fg.startX = fg.x;
      fg.vy = -55;
      spawnSparkleBurst(fg.x, fg.y + fg.size / 2, "#fde047", 30, true);
    }
    wishRainActive = true;
    wishRainTimer = 0;
    heartRainTimer = 0;
    coupleAlpha = 0;
    fallingWords = [];
    fallingHearts = [];
    // Seed a first lovely wave of falling words & pink/white hearts
    for (let i = 0; i < 6; i++) {
      spawnFallingWord(-20 - i * 48);
    }
    for (let i = 0; i < 12; i++) {
      spawnFallingHeart(-15 - i * 32);
    }
    finaleKicker.textContent = "• ĐIỀU ƯỚC ĐÃ BAY LÊN TRỜI •";
    finaleTitle.textContent = "Ông già Noel đã nhận được ước nguyện của em! ✨";
    finaleSub.textContent = "Hộp quà đang mang điều ước bay lên bầu trời đầy sao... ❤️";
  }

  btnReplay.addEventListener("click", () => {
    audio.playPop();
    resetGame();
  });

  // Clicking on the letter speeds up / finishes typing immediately
  letterOverlay.addEventListener("click", (e) => {
    if (e.target === btnYes || e.target === btnKhum) return;
    if (typingActive) {
      finishLetterImmediately();
    }
  });

  // Canvas pointer interaction for Finale Gift Boxes
  function getCanvasPointer(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function findGiftAt(px, py) {
    for (let i = fallingGifts.length - 1; i >= 0; i--) {
      const fg = fallingGifts[i];
      const pad = 12;
      if (
        px >= fg.x - fg.size / 2 - pad &&
        px <= fg.x + fg.size / 2 + pad &&
        py >= fg.y - pad &&
        py <= fg.y + fg.size + pad
      ) {
        return fg;
      }
    }
    return null;
  }

  canvas.addEventListener("pointermove", (e) => {
    if (gameState !== "finale") return;
    const { x, y } = getCanvasPointer(e);
    hoveredGift = findGiftAt(x, y);
    canvas.style.cursor = hoveredGift ? "pointer" : "default";
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (gameState !== "finale") return;
    if (!wishOverlay.classList.contains("hidden")) return;
    const { x, y } = getCanvasPointer(e);
    const hit = findGiftAt(x, y);
    if (hit && !hit.flyingToSky && !hit.goneToSky) {
      hit.opened = true;
      audio.playPop();
      spawnSparkleBurst(hit.x, hit.y + hit.size / 2, hit.boxColor, 18, true);
      openWishModal();
    }
  });

  // ==================== MODALS & TOAST ====================
  function showGiftToast(gift) {
    toastIcon.textContent = gift.icon;
    toastHeading.textContent = gift.title;
    toastBody.textContent = gift.message;
    giftToast.classList.remove("hidden");
    // Restart animation
    giftToast.style.animation = "none";
    void giftToast.offsetWidth;
    giftToast.style.animation = "";

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      giftToast.classList.add("hidden");
    }, 4200);
  }

  const WRITING_PEN_SVG =
    '<span class="typing-pen" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M3 21L7.5 19.5L19.8 7.2C20.6 6.4 20.6 5.1 19.8 4.3L19.7 4.2C18.9 3.4 17.6 3.4 16.8 4.2L4.5 16.5L3 21Z" fill="#dc2626" stroke="#fde047" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M14.5 6.5L17.5 9.5" stroke="#fde047" stroke-width="1.5"/>' +
    '<path d="M3 21L6.2 19.9L4.1 17.8L3 21Z" fill="#fde047"/>' +
    "</svg>" +
    "</span>";

  function openGiftCardModal(gift, collectedCount, totalCount) {
    gameState = "gift_card";
    keys.left = false;
    keys.right = false;
    btnLeft.classList.remove("active");
    btnRight.classList.remove("active");

    giftCardIsFinal = collectedCount >= totalCount;
    giftCardBadge.textContent = `🎄 MÓN QUÀ SỐ ${collectedCount} / ${totalCount} · MERRY CHRISTMAS 🎄`;
    giftCardTitle.textContent = `${gift.icon} ${gift.title}`;
    btnGiftContinue.textContent = giftCardIsFinal
      ? "💌 Mở phong thư bí mật"
      : "✨ Tiếp tục hành trình";

    giftCardCurrentText = gift.message || "";
    giftCardBody.innerHTML = "";
    giftCardActions.classList.add("hidden");
    giftCardOverlay.classList.remove("hidden");

    let charIdx = 0;
    giftCardTypingActive = true;
    if (giftCardTypingTimeout) clearTimeout(giftCardTypingTimeout);

    function typeGiftChar() {
      if (!giftCardTypingActive) return;
      charIdx++;
      const current = giftCardCurrentText.slice(0, charIdx);
      giftCardBody.innerHTML =
        "<span>" +
        escapeHtml(current).replace(/\n/g, "<br/>") +
        WRITING_PEN_SVG +
        "</span>";

      if (charIdx < giftCardCurrentText.length) {
        const ch = giftCardCurrentText[charIdx - 1];
        const delay = ch === "\n" ? 200 : ch === "," || ch === "." ? 95 : 26;
        giftCardTypingTimeout = setTimeout(typeGiftChar, delay);
      } else {
        finishGiftCardImmediately();
      }
    }

    giftCardTypingTimeout = setTimeout(typeGiftChar, 220);
  }

  function finishGiftCardImmediately() {
    if (giftCardTypingTimeout) clearTimeout(giftCardTypingTimeout);
    giftCardTypingActive = false;
    giftCardBody.innerHTML =
      "<span>" + escapeHtml(giftCardCurrentText).replace(/\n/g, "<br/>") + "</span>";
    giftCardActions.classList.remove("hidden");
  }

  giftCardOverlay.addEventListener("click", (e) => {
    if (e.target === btnGiftContinue) return;
    if (giftCardTypingActive) {
      finishGiftCardImmediately();
    }
  });

  btnGiftContinue.addEventListener("click", () => {
    audio.playPop();
    giftCardOverlay.classList.add("hidden");
    if (giftCardIsFinal) {
      gameState = "victory";
      audio.playVictory();
      victoryOverlay.classList.remove("hidden");
    } else {
      gameState = "playing";
    }
  });

  function openLetterModal() {
    gameState = "letter";
    resetLetterButtons();
    letterOverlay.classList.remove("hidden");
    letterBody.innerHTML = "";
    letterSignoff.classList.add("hidden");
    letterActions.classList.add("hidden");

    const fullText = CONFIG.letterParagraphs.join("\n\n");
    let charIdx = 0;
    typingActive = true;

    function typeNext() {
      if (!typingActive) return;
      charIdx++;
      const current = fullText.slice(0, charIdx);
      letterBody.innerHTML =
        escapeHtml(current).replace(/\n/g, "<br/>") + WRITING_PEN_SVG;

      if (charIdx < fullText.length) {
        const ch = fullText[charIdx - 1];
        const delay = ch === "\n" ? 260 : ch === "," || ch === "." ? 120 : 28;
        typingTimeout = setTimeout(typeNext, delay);
      } else {
        finishLetterImmediately();
      }
    }

    typingTimeout = setTimeout(typeNext, 350);
  }

  function finishLetterImmediately() {
    if (typingTimeout) clearTimeout(typingTimeout);
    typingActive = false;
    const fullText = CONFIG.letterParagraphs.join("\n\n");
    letterBody.innerHTML = escapeHtml(fullText).replace(/\n/g, "<br/>");
    letterSignoff.classList.remove("hidden");
    letterActions.classList.remove("hidden");
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function enterFinaleMode() {
    gameState = "finale";
    giftToast.classList.add("hidden");
    hudGameMode.classList.add("hidden");
    hudFinaleMode.classList.remove("hidden");
    finaleBanner.classList.remove("hidden");

    // Settle camera on a picturesque village stretch
    camera.x = 300;
    fallingGifts = [];
    sleigh.x = -340;
    sleigh.y = Math.max(90, H * 0.2);
    sleigh.dropIndex = 0;
    sleigh.dropCooldown = 0.7;
  }

  function openWishModal() {
    wishError.classList.add("hidden");
    wishOverlay.classList.remove("hidden");
    setTimeout(() => wishInput.focus(), 180);
  }

  function closeWishModal() {
    wishOverlay.classList.add("hidden");
  }

  // ==================== PARTICLES ====================
  function spawnSnowPuff(x, y, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 90,
        vy: -20 - Math.random() * 55,
        r: 2 + Math.random() * 2.5,
        color: "#ffffff",
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        screenSpace: false,
      });
    }
  }

  function spawnSparkleBurst(x, y, color, count, screenSpace = false) {
    const palette = [color, "#fde047", "#ffffff", "#fb7185"];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: 2.5 + Math.random() * 3,
        color: palette[i % palette.length],
        life: 0.55 + Math.random() * 0.4,
        maxLife: 0.95,
        screenSpace,
      });
    }
  }

  // ==================== UPDATE LOOP ====================
  function update(dt) {
    time += dt;

    // Update snow
    for (const s of snowflakes) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y > H + 10) {
        s.y = -10;
        s.x = Math.random() * (W + 120);
      }
      if (s.x < -20) s.x = W + 20;
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    if (gameState === "playing") {
      updatePlatformer(dt);
    } else if (gameState === "finale") {
      updateFinale(dt);
    }
  }

  function updatePlatformer(dt) {
    const moveSpeed = 290;
    const accel = 1800;
    let targetVx = 0;
    if (keys.left) {
      targetVx -= moveSpeed;
      player.facing = -1;
    }
    if (keys.right) {
      targetVx += moveSpeed;
      player.facing = 1;
    }

    if (player.vx < targetVx) {
      player.vx = Math.min(targetVx, player.vx + accel * dt);
    } else if (player.vx > targetVx) {
      player.vx = Math.max(targetVx, player.vx - accel * dt);
    }

    const wasOnGround = player.onGround;
    const prevVy = player.vy;

    // Smoothly spring squash & stretch back to normal (1, 1)
    player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 13);
    player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 13);

    // Decay double-jump celebratory flip
    if (player.airSpin > 0) {
      player.airSpin = Math.max(0, player.airSpin - dt * 14);
    }

    if (Math.abs(player.vx) > 20 && player.onGround) {
      player.walkCycle += dt * 13.5;
      player.stepTimer -= dt;
      if (player.stepTimer <= 0) {
        spawnSnowPuff(player.x + player.w / 2 - player.facing * 6, player.y + player.h, 2);
        player.stepTimer = 0.19;
      }
    } else if (player.onGround) {
      player.walkCycle = 0;
      player.stepTimer = 0;
    }

    const prevBottom = player.y + player.h;

    // Apply gravity
    player.vy += 1450 * dt;
    if (player.vy > 900) player.vy = 900;

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // World horizontal bounds
    player.x = Math.max(16, Math.min(WORLD_WIDTH - player.w - 16, player.x));

    // One-way landing surfaces: ground, floating platforms, and cabin rooftops
    let landed = false;
    const newBottom = player.y + player.h;

    // Ground collision
    if (newBottom >= groundY) {
      player.y = groundY - player.h;
      player.vy = 0;
      landed = true;
    }

    // Floating platforms & cabin roofs (landable from above)
    if (!landed && player.vy >= 0) {
      const footLeft = player.x + 6;
      const footRight = player.x + player.w - 6;

      // Floating platforms
      for (const p of platforms) {
        if (footRight > p.x && footLeft < p.x + p.w) {
          if (prevBottom <= p.y + 10 && newBottom >= p.y) {
            player.y = p.y - player.h;
            player.vy = 0;
            landed = true;
            break;
          }
        }
      }

      // Cabin roofs (eaves level)
      if (!landed) {
        for (const c of cabins) {
          const roofY = groundY - c.h;
          if (footRight > c.x - 6 && footLeft < c.x + c.w + 6) {
            if (prevBottom <= roofY + 12 && newBottom >= roofY) {
              player.y = roofY - player.h;
              player.vy = 0;
              landed = true;
              break;
            }
          }
        }
      }
    }

    if (landed) {
      if (!wasOnGround && prevVy > 140) {
        // Juicy landing squash + snow puff
        player.scaleX = 1.22;
        player.scaleY = 0.8;
        player.airSpin = 0;
        spawnSnowPuff(player.x + player.w / 2, player.y + player.h, 7);
      }
      player.onGround = true;
      player.jumpsLeft = 2;
      player.coyoteTimer = 0.12;
    } else {
      player.onGround = false;
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    // Smooth camera follow
    const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - W, player.x - W * 0.36));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 6.5);

    // Gift collision check
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    for (const g of worldGifts) {
      if (g.collected) continue;
      const gy = g.baseY + Math.sin(time * 3 + g.bobPhase) * 5;
      const dx = px - g.x;
      const dy = py - (gy + g.size / 2);
      if (Math.hypot(dx, dy) < 42) {
        collectGift(g);
      }
    }
  }

  function collectGift(gift) {
    gift.collected = true;
    audio.playCollect();
    spawnSparkleBurst(gift.x, gift.baseY + 14, gift.boxColor, 22, false);
    giftToast.classList.add("hidden");

    const slot = slotEls[gift.index];
    if (slot) {
      slot.classList.add("collected");
      slot.style.background = gift.slotColor;
      slot.textContent = gift.icon;
    }

    const collectedCount = worldGifts.filter((g) => g.collected).length;
    if (collectedCount < worldGifts.length) {
      hudProgressText.textContent = `Đã mở ${collectedCount}/${worldGifts.length} món quà · Tiếp tục nhé!`;
    } else {
      hudProgressText.textContent = "Chúc mừng em đã về đích! Nhấn mở thiệp thư nhé!";
    }

    openGiftCardModal(gift, collectedCount, worldGifts.length);
  }

  function updateFinale(dt) {
    // Move Santa's sleigh across the sky
    sleigh.x += sleigh.speed * dt;
    sleigh.y = Math.max(85, H * 0.2) + Math.sin(time * 2.2) * 12;

    // Trail sparkles behind sleigh
    if (Math.random() < 0.65) {
      particles.push({
        x: sleigh.x - 10 + (Math.random() - 0.5) * 16,
        y: sleigh.y + 24 + (Math.random() - 0.5) * 12,
        vx: -40 - Math.random() * 40,
        vy: (Math.random() - 0.5) * 20,
        r: 2 + Math.random() * 2.5,
        color: Math.random() > 0.4 ? "#fde047" : "#ffffff",
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        screenSpace: true,
      });
    }

    // Drop 1 GIANT special gift box near the center of the screen
    if (fallingGifts.length === 0) {
      const dropX = sleigh.x + 12;
      const targetCenter = W * 0.5;
      if (dropX >= targetCenter - 24) {
        const giantSize = Math.min(136, Math.max(98, Math.round(W * 0.16)));
        fallingGifts.push({
          x: targetCenter,
          y: sleigh.y + 34,
          vy: 45,
          vx: 0,
          size: giantSize,
          boxColor: "#dc2626",
          ribbonColor: "#fde047",
          memoryIndex: 0,
          landed: false,
          opened: false,
          bobPhase: 0,
          isGiant: true,
        });
        spawnSparkleBurst(targetCenter, sleigh.y + 44, "#fde047", 18, true);
      }
    }

    // Loop sleigh across sky
    if (sleigh.x > W + 420) {
      sleigh.x = -380;
    }

    // Update falling wish words rain, pink/white hearts, and couple fade-in
    if (wishRainActive) {
      coupleAlpha = Math.min(1, coupleAlpha + dt * 0.75);

      wishRainTimer -= dt;
      if (wishRainTimer <= 0 && fallingWords.length < 24) {
        spawnFallingWord(-24);
        wishRainTimer = 0.38 + Math.random() * 0.28;
      }

      heartRainTimer -= dt;
      if (heartRainTimer <= 0 && fallingHearts.length < 34) {
        spawnFallingHeart(-20);
        heartRainTimer = 0.22 + Math.random() * 0.22;
      }

      for (let i = fallingHearts.length - 1; i >= 0; i--) {
        const fh = fallingHearts[i];
        fh.y += fh.vy * dt;
        fh.alpha = Math.min(0.95, fh.alpha + dt * 2.4);
        if (fh.y > groundY + 10) {
          fh.alpha -= dt * 3.5;
        }
        if (fh.y > H + 30 || fh.alpha <= 0) {
          fallingHearts.splice(i, 1);
        }
      }

      // Gentle rising mini pink/white hearts above the couple
      if (coupleAlpha > 0.6 && Math.random() < 0.08) {
        particles.push({
          x: W * 0.5 + (Math.random() - 0.5) * 36,
          y: groundY - 78,
          vx: (Math.random() - 0.5) * 18,
          vy: -36 - Math.random() * 24,
          r: 4 + Math.random() * 3,
          color: Math.random() > 0.45 ? "#fb7185" : "#ffffff",
          life: 1.1 + Math.random() * 0.6,
          maxLife: 1.7,
          screenSpace: true,
          isHeart: true,
        });
      }

      for (let i = fallingWords.length - 1; i >= 0; i--) {
        const fw = fallingWords[i];
        fw.y += fw.vy * dt;
        fw.alpha = Math.min(1, fw.alpha + dt * 2.2);

        // Trailing snow particles drifting behind each falling word
        if (fw.y > 0 && fw.y < groundY && Math.random() < 0.36) {
          const fx = fw.baseX + Math.sin(time * fw.swaySpeed + fw.phase) * fw.swayAmp;
          particles.push({
            x: fx + (Math.random() - 0.5) * (fw.size * 2.4),
            y: fw.y - 8 - Math.random() * 10,
            vx: (Math.random() - 0.5) * 26,
            vy: -18 - Math.random() * 24,
            r: 1.8 + Math.random() * 2.4,
            color: Math.random() > 0.25 ? "#ffffff" : "#e0f2fe",
            life: 0.65 + Math.random() * 0.45,
            maxLife: 1.1,
            screenSpace: true,
          });
        }

        if (fw.y > groundY + 12) {
          fw.alpha -= dt * 3.5;
        }
        if (fw.y > H + 30 || fw.alpha <= 0) {
          fallingWords.splice(i, 1);
        }
      }
    }

    // Update falling / ascending giant gift
    for (const fg of fallingGifts) {
      if (fg.goneToSky) continue;

      if (fg.flyingToSky) {
        fg.flyElapsed = (fg.flyElapsed || 0) + dt;
        // Gently accelerate upward with a magical floating sway toward the starry sky
        fg.vy -= 140 * dt;
        fg.vy = Math.max(-290, fg.vy);
        fg.y += fg.vy * dt;
        fg.x = fg.startX + Math.sin(fg.flyElapsed * 3.4) * 32;
        fg.skyScale = Math.max(0.22, 1 - fg.flyElapsed * 0.24);

        // Shimmering stardust trail beneath the rising gift
        if (Math.random() < 0.85) {
          particles.push({
            x: fg.x + (Math.random() - 0.5) * fg.size * 0.6 * fg.skyScale,
            y: fg.y + fg.size * fg.skyScale,
            vx: (Math.random() - 0.5) * 45,
            vy: 30 + Math.random() * 55,
            r: 2.2 + Math.random() * 3.2,
            color: Math.random() > 0.35 ? "#fde047" : "#ffffff",
            life: 0.7 + Math.random() * 0.5,
            maxLife: 1.2,
            screenSpace: true,
          });
        }

        // Starlight firework bloom when gift reaches the sky
        if (fg.y < -fg.size * 0.5) {
          fg.goneToSky = true;
          spawnSparkleBurst(fg.x, 70, "#fde047", 36, true);
          spawnSparkleBurst(fg.x - 50, 95, "#fb7185", 20, true);
          spawnSparkleBurst(fg.x + 50, 95, "#38bdf8", 20, true);
          finaleSub.textContent = "Chúc em một mùa Giáng Sinh thật ấm áp và hạnh phúc ❤️";
        }
      } else if (!fg.landed) {
        fg.vy += 210 * dt;
        fg.y += fg.vy * dt;
        fg.x = Math.max(fg.size, Math.min(W - fg.size, fg.x));
        if (fg.y >= groundY - fg.size) {
          fg.y = groundY - fg.size;
          fg.vy = 0;
          fg.landed = true;
          spawnSnowPuff(fg.x, groundY, 16);
          spawnSparkleBurst(fg.x, groundY - fg.size / 2, "#fde047", 24, true);
        }
      }
    }
  }

  // ==================== RENDERING ====================
  function draw() {
    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, "#121c30");
    skyGrad.addColorStop(0.65, "#1b2b47");
    skyGrad.addColorStop(1, "#223453");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars
    for (const st of stars) {
      const sx = ((st.x - camera.x * 0.05) % (W + 100) + (W + 100)) % (W + 100) - 50;
      const sy = st.y * H;
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * st.speed + st.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), st.r, st.r);
    }

    // Crescent Moon (upper right, matching the video)
    drawCrescentMoon(W * 0.82, Math.min(115, H * 0.18), 44);

    // Parallax Mountains
    drawMountains();

    // Parallax Pine Forest
    drawBgTrees();

    // World Space Foreground
    ctx.save();
    ctx.translate(-Math.round(camera.x), 0);

    // Cabins
    for (const c of cabins) drawCabin(c);

    // Decorated Christmas Trees
    for (const t of xmasTrees) drawXmasTree(t);

    // Classic Christmas Snowmen & Candy Canes
    for (const sm of snowmen) drawSnowman(sm);
    for (const cc of candyCanes) drawCandyCane(cc);

    // Floating snowy platforms (only in game / victory / letter)
    if (gameState !== "finale") {
      for (const p of platforms) drawPlatform(p);
      for (const g of worldGifts) {
        if (!g.collected) {
          const bobY = g.baseY + Math.sin(time * 3 + g.bobPhase) * 5;
          drawGiftBox(g.x, bobY, g.size, g.boxColor, g.ribbonColor, true);
        }
      }
      drawSanta(player);
    }

    // World-space particles
    for (const p of particles) {
      if (!p.screenSpace) drawParticle(p);
    }

    ctx.restore();

    // Ground road (drawn full-width with scrolling dashed markings)
    drawGround();

    // Finale screen-space entities: Sleigh + Hearts + Falling Words + Couple + Giant Gift
    if (gameState === "finale") {
      drawSleighAndReindeer(sleigh.x, sleigh.y);

      // Pink & white falling hearts
      for (const fh of fallingHearts) {
        const hx = fh.baseX + Math.sin(time * fh.swaySpeed + fh.phase) * fh.swayAmp;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, fh.alpha));
        ctx.translate(hx, fh.y);
        ctx.rotate(fh.tilt);
        ctx.shadowColor = fh.color === "#ffffff" ? "rgba(255,255,255,0.8)" : "rgba(251,113,133,0.85)";
        ctx.shadowBlur = 10;
        drawHeart(0, 0, fh.size, fh.color);
        ctx.restore();
      }

      if (fallingWords.length) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const fw of fallingWords) {
          const fx = fw.baseX + Math.sin(time * fw.swaySpeed + fw.phase) * fw.swayAmp;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, fw.alpha));
          ctx.translate(fx, fw.y);
          ctx.rotate(fw.tilt);
          ctx.font = `700 ${Math.round(fw.size)}px 'Dancing Script', cursive`;
          ctx.shadowColor = "rgba(224, 242, 254, 0.9)";
          ctx.shadowBlur = 14;
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
          ctx.strokeText(fw.text, 0, 0);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(fw.text, 0, 0);
          ctx.restore();
        }
        ctx.restore();
      }
      // Cute Boy & Girl couple standing side-by-side with glowing heart
      if (wishRainActive && coupleAlpha > 0.01) {
        drawCoupleWithHeart(W * 0.5, groundY, coupleAlpha);
      }

      for (const fg of fallingGifts) {
        if (fg.goneToSky) continue;
        const isHovered = hoveredGift === fg && !fg.flyingToSky;
        const bob = fg.landed && !fg.flyingToSky ? Math.sin(time * 3 + fg.bobPhase) * 5 : 0;
        const pulse = fg.landed && !fg.flyingToSky ? 1 + Math.sin(time * 3.5) * 0.035 : 1;
        const flyScale = fg.flyingToSky ? (fg.skyScale || 1) : 1;
        const scale = (isHovered ? 1.09 : 1) * pulse * flyScale;
        ctx.save();
        ctx.translate(fg.x, fg.y + fg.size / 2 + bob);
        if (fg.flyingToSky) {
          ctx.rotate(Math.sin((fg.flyElapsed || 0) * 4) * 0.16);
        }
        ctx.scale(scale, scale);
        drawGiftBox(0, -fg.size / 2, fg.size, fg.boxColor, fg.ribbonColor, true);
        ctx.restore();

        // Floating prompt badge above the giant gift once landed (before flying to sky)
        if (fg.landed && !fg.flyingToSky) {
          ctx.save();
          const labelY = fg.y - 24 + bob;
          ctx.font = "600 14px 'Be Vietnam Pro', sans-serif";
          const labelText = "✨ Chạm để gửi ước nguyện! ✨";
          const textW = ctx.measureText(labelText).width;
          const pillW = textW + 24;
          const pillH = 28;
          ctx.fillStyle = "rgba(19, 40, 32, 0.88)";
          ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(fg.x - pillW / 2, labelY - pillH / 2, pillW, pillH, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(labelText, fg.x, labelY);
          ctx.restore();
        }
      }
    }

    // Screen-space particles (sleigh sparkles & finale pops)
    for (const p of particles) {
      if (p.screenSpace) drawParticle(p);
    }

    // Foreground Snowflakes
    for (const s of snowflakes) {
      ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCrescentMoon(cx, cy, r) {
    ctx.save();
    // Soft moonlight glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 2.4);
    glow.addColorStop(0, "rgba(226, 238, 255, 0.22)");
    glow.addColorStop(1, "rgba(226, 238, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // True crescent shape (no dark cutout over the glow)
    ctx.translate(cx, cy);
    ctx.rotate(-0.55);
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.28 * Math.PI, 1.72 * Math.PI, false);
    ctx.arc(r * 0.48, 0, r * 0.84, 1.56 * Math.PI, 0.44 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMountains() {
    ctx.save();
    const parallax = camera.x * 0.22;
    for (const m of mountains) {
      const mx = m.x - parallax;
      if (mx + m.w < -60 || mx > W + 60) continue;
      const baseY = groundY;
      const peakX = mx + m.w / 2;
      const peakY = baseY - m.h;

      // Mountain body
      ctx.fillStyle = m.shade;
      ctx.beginPath();
      ctx.moveTo(mx, baseY);
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(mx + m.w, baseY);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      const capY = peakY + m.h * m.snowRatio;
      const halfCapW = (m.w / 2) * m.snowRatio;
      ctx.fillStyle = "#cbd8e6";
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX + halfCapW, capY);
      ctx.lineTo(peakX + halfCapW * 0.35, capY - 8);
      ctx.lineTo(peakX, capY + 6);
      ctx.lineTo(peakX - halfCapW * 0.4, capY - 6);
      ctx.lineTo(peakX - halfCapW, capY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBgTrees() {
    ctx.save();
    for (const t of bgTrees) {
      const pFactor = t.layer === 0 ? 0.45 : 0.68;
      const tx = t.x - camera.x * pFactor;
      if (tx + t.w < -40 || tx - t.w > W + 40) continue;
      const baseY = groundY;

      // Trunk
      ctx.fillStyle = "#2b2528";
      ctx.fillRect(tx - 5, baseY - 22, 10, 22);

      // 3 layered pine triangles
      const tiers = 3;
      for (let i = 0; i < tiers; i++) {
        const tierBottom = baseY - 14 - i * (t.h * 0.27);
        const tierTop = tierBottom - t.h * 0.44;
        const tierHalfW = (t.w / 2) * (1 - i * 0.18);

        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(tx, tierTop);
        ctx.lineTo(tx + tierHalfW, tierBottom);
        ctx.lineTo(tx - tierHalfW, tierBottom);
        ctx.closePath();
        ctx.fill();

        if (t.snowCap && i === tiers - 1) {
          ctx.fillStyle = "#d5e4ea";
          ctx.beginPath();
          ctx.moveTo(tx, tierTop);
          ctx.lineTo(tx + tierHalfW * 0.52, tierTop + (tierBottom - tierTop) * 0.5);
          ctx.lineTo(tx - tierHalfW * 0.52, tierTop + (tierBottom - tierTop) * 0.5);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawCabin(c) {
    const x = c.x;
    const baseY = groundY;
    const wallTop = baseY - c.h;

    // Chimney + gentle rising smoke puffs
    const chimX = x + c.w - 34;
    const chimY = wallTop - c.roofH + 4;
    ctx.fillStyle = "#5b352a";
    ctx.fillRect(chimX, chimY, 18, 42);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(chimX - 2, chimY - 2, 22, 6);

    for (let s = 0; s < 3; s++) {
      const progress = ((time * 0.45 + s * 0.33 + c.x * 0.01) % 1);
      const sx = chimX + 9 + Math.sin(progress * 5 + s) * 8 + progress * 14;
      const sy = chimY - 6 - progress * 42;
      const sr = 4 + progress * 8;
      ctx.fillStyle = `rgba(226, 232, 240, ${(0.35 * (1 - progress)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main wall
    ctx.fillStyle = "#6e4736";
    ctx.fillRect(x, wallTop, c.w, c.h);

    // Horizontal log subtle stripes
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let ly = wallTop + 16; ly < baseY; ly += 18) {
      ctx.fillRect(x, ly, c.w, 2);
    }

    // Roof triangle
    ctx.fillStyle = "#8a5640";
    ctx.beginPath();
    ctx.moveTo(x - 14, wallTop + 4);
    ctx.lineTo(x + c.w / 2, wallTop - c.roofH);
    ctx.lineTo(x + c.w + 14, wallTop + 4);
    ctx.closePath();
    ctx.fill();

    // Thick white snow on roof
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.moveTo(x - 16, wallTop + 2);
    ctx.lineTo(x + c.w / 2, wallTop - c.roofH - 5);
    ctx.lineTo(x + c.w + 16, wallTop + 2);
    ctx.lineTo(x + c.w + 8, wallTop + 9);
    ctx.lineTo(x + c.w / 2, wallTop - c.roofH + 11);
    ctx.lineTo(x - 8, wallTop + 9);
    ctx.closePath();
    ctx.fill();

    // Door + Christmas Wreath
    const doorW = 28;
    const doorH = 44;
    ctx.fillStyle = "#472c21";
    ctx.fillRect(x + 22, baseY - doorH, doorW, doorH);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(x + 43, baseY - doorH / 2, 4, 4);

    // Mini green wreath with red bow on the door
    const wreathX = x + 22 + doorW / 2;
    const wreathY = baseY - doorH + 14;
    ctx.strokeStyle = "#15803d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(wreathX, wreathY, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(wreathX - 3, wreathY - 9, 6, 3);

    // Twinkling Christmas Fairy Lights along the cabin eaves
    const bulbColors = ["#ef4444", "#fde047", "#22c55e", "#38bdf8"];
    for (let i = 0; i < 8; i++) {
      const bx = x - 6 + (i * (c.w + 12)) / 7;
      const by = wallTop + 9 + Math.sin((i / 7) * Math.PI) * 3;
      const twinkle = 0.55 + 0.45 * Math.sin(time * 4 + i * 0.9 + c.x);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Warm glowing windows
    drawWindow(x + 68, wallTop + 28, 28, 28);
    drawWindow(x + 106, wallTop + 28, 26, 28);
  }

  function drawSnowman(sm) {
    ctx.save();
    ctx.translate(sm.x, groundY);
    ctx.scale(sm.scale, sm.scale);

    // Bottom snowball
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.arc(0, -15, 16, 0, Math.PI * 2);
    ctx.fill();

    // Middle snowball
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, -35, 12, 0, Math.PI * 2);
    ctx.fill();

    // Stick arms
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, -36);
    ctx.lineTo(-22, -42);
    ctx.moveTo(11, -36);
    ctx.lineTo(22, -41);
    ctx.stroke();

    // Coal buttons
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -37, 1.8, 0, Math.PI * 2);
    ctx.arc(0, -31, 1.8, 0, Math.PI * 2);
    ctx.arc(0, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Scarf
    ctx.fillStyle = sm.scarf;
    ctx.fillRect(-10, -47, 20, 4.5);
    ctx.fillRect(4, -44, 4.5, 11);

    // Head
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -54, 9, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-4, -57, 2, 2);
    ctx.fillRect(2, -57, 2, 2);

    // Carrot nose
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(9, -52.5);
    ctx.lineTo(0, -51);
    ctx.closePath();
    ctx.fill();

    // Classic Black Top Hat with red ribbon
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-11, -63, 22, 3);
    ctx.fillRect(-7, -75, 14, 12);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-7, -66, 14, 3);

    ctx.restore();
  }

  function drawCandyCane(cc) {
    ctx.save();
    ctx.translate(cc.x, groundY);
    ctx.scale(cc.dir, 1);

    // White cane base
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -cc.h + 7);
    ctx.arc(6, -cc.h + 7, 6, Math.PI, 0, false);
    ctx.stroke();

    // Red candy stripes
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -cc.h + 7);
    ctx.arc(6, -cc.h + 7, 6, Math.PI, 0, false);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  function drawWindow(wx, wy, ww, wh) {
    // Outer glow
    ctx.fillStyle = "rgba(253, 224, 71, 0.16)";
    ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    // Warm glass
    ctx.fillStyle = "#fde047";
    ctx.fillRect(wx, wy, ww, wh);
    // Window crossbars
    ctx.fillStyle = "#5c392b";
    ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
    ctx.fillRect(wx, wy + wh / 2 - 1.5, ww, 3);
    // Frame
    ctx.strokeStyle = "#472c21";
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, ww, wh);
  }

  function drawXmasTree(t) {
    const cx = t.x;
    const baseY = groundY;

    // Trunk
    ctx.fillStyle = "#5c392b";
    ctx.fillRect(cx - 8, baseY - 22, 16, 22);

    // Layered frosty green tree
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const bottom = baseY - 18 - i * (t.h * 0.2);
      const top = bottom - t.h * 0.34;
      const halfW = (t.w / 2) * (1 - i * 0.19);

      ctx.fillStyle = i % 2 === 0 ? "#b8d0d6" : "#d3e4e8";
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.lineTo(cx + halfW, bottom);
      ctx.lineTo(cx - halfW, bottom);
      ctx.closePath();
      ctx.fill();

      // Inner green shade
      ctx.fillStyle = "#4f7c78";
      ctx.beginPath();
      ctx.moveTo(cx, top + 6);
      ctx.lineTo(cx + halfW * 0.78, bottom);
      ctx.lineTo(cx - halfW * 0.78, bottom);
      ctx.closePath();
      ctx.fill();
    }

    // Twinkling ornaments
    const ornaments = [
      [-16, -42, "#ef4444"], [14, -48, "#38bdf8"], [0, -68, "#fbbf24"],
      [-18, -82, "#fb7185"], [15, -90, "#ef4444"], [-8, -112, "#fde047"],
      [10, -118, "#34d399"],
    ];
    ornaments.forEach(([ox, oy, col], idx) => {
      const pulse = 0.65 + 0.35 * Math.sin(time * 3.2 + idx * 1.3);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx + ox, baseY + oy, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Star on top
    const starY = baseY - t.h + 12;
    ctx.fillStyle = "#fde047";
    drawStar(cx, starY, 5, 10, 4.5);
  }

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawPlatform(p) {
    // Underside timber/stone ledge
    ctx.fillStyle = "#475569";
    ctx.fillRect(p.x + 2, p.y + 7, p.w - 4, p.h - 7);
    ctx.fillStyle = "#334155";
    ctx.fillRect(p.x + 6, p.y + p.h - 4, p.w - 12, 4);
    // Thick snowy cap
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 10, 5);
    ctx.fill();
  }

  function drawGiftBox(cx, topY, size, boxColor, ribbonColor, sparkle) {
    const x = cx - size / 2;
    const y = topY;
    const k = size / 32; // proportional scale so giant gifts look crisp & detailed

    if (sparkle) {
      const glow = ctx.createRadialGradient(cx, y + size / 2, size * 0.12, cx, y + size / 2, size * 1.15);
      glow.addColorStop(0, "rgba(253, 224, 71, 0.45)");
      glow.addColorStop(0.55, "rgba(251, 191, 36, 0.16)");
      glow.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, y + size / 2, size * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Box body
    ctx.fillStyle = boxColor;
    ctx.fillRect(x, y + 6 * k, size, size - 6 * k);

    // Lid
    ctx.fillStyle = boxColor;
    ctx.fillRect(x - 2.5 * k, y + 2 * k, size + 5 * k, 8 * k);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(x, y + 10 * k, size, 2.2 * k);

    // Ribbons
    ctx.fillStyle = ribbonColor;
    ctx.fillRect(cx - 3.5 * k, y + 2 * k, 7 * k, size - 2 * k);
    ctx.fillRect(x, y + size * 0.52, size, 5.5 * k);

    // Bow loops
    ctx.fillRect(cx - 9 * k, y - 3.5 * k, 7 * k, 5.5 * k);
    ctx.fillRect(cx + 2 * k, y - 3.5 * k, 7 * k, 5.5 * k);
  }

  function drawSanta(p) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const footY = p.y + p.h;
    const isMoving = Math.abs(p.vx) > 20;
    const runBob = p.onGround && isMoving ? -Math.abs(Math.sin(p.walkCycle)) * 4.5 : 0;
    const idleBob = p.onGround && !isMoving ? Math.sin(time * 3.4) * 1.4 : 0;
    const lean = p.onGround
      ? (p.vx / 290) * 0.1
      : Math.max(-0.14, Math.min(0.14, (p.vx / 290) * 0.12));

    // Anchor at Santa's feet so squash & stretch feels grounded!
    ctx.translate(cx, footY + runBob + idleBob);
    if (p.airSpin > 0) {
      ctx.translate(0, -p.h / 2);
      ctx.rotate((Math.PI * 2 - p.airSpin) * p.facing);
      ctx.translate(0, p.h / 2);
    }
    ctx.rotate(lean);
    ctx.scale(p.facing * p.scaleX, p.scaleY);
    // Shift origin back to top-center of Santa's 54px sprite
    ctx.translate(0, -p.h);

    const stride = p.onGround && isMoving ? Math.sin(p.walkCycle) * 7 : 0;
    const backLift = p.onGround && isMoving ? Math.max(0, -Math.cos(p.walkCycle)) * 4 : 0;
    const frontLift = p.onGround && isMoving ? Math.max(0, Math.cos(p.walkCycle)) * 4 : 0;
    const armSwing = p.onGround && isMoving ? Math.sin(p.walkCycle) * 6 : 0;
    const isRising = !p.onGround && p.vy < -40;
    const isFalling = !p.onGround && p.vy >= -40;
    const hatFlop = p.onGround
      ? (isMoving ? Math.sin(p.walkCycle * 2) * 2.2 : Math.sin(time * 3.4) * 1)
      : Math.max(-7, Math.min(7, p.vy * 0.015));

    // Subtle ground shadow when on/near ground
    if (p.onGround) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 54 - runBob - idleBob, 15, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little cozy gift sack bobbing on Santa's back
    const sackBob = isMoving ? Math.sin(p.walkCycle * 2) * 1.8 : 0;
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.roundRect(-20, 21 + sackBob, 11, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-17, 20 + sackBob, 5, 2.5);

    // Back arm (behind body)
    ctx.save();
    ctx.translate(-9, 25);
    if (isRising) {
      ctx.rotate(0.55);
    } else if (isFalling) {
      ctx.rotate(-0.65);
    } else {
      ctx.rotate(-armSwing * 0.08);
    }
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(-3, 0, 6, 12);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(-3.5, 10, 7, 3.5);
    ctx.restore();

    // Legs (red trousers) & Boots
    if (p.onGround) {
      // Back leg
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(-10 + stride, 43 - backLift, 8, 5);
      ctx.fillStyle = "#3f2419";
      ctx.fillRect(-11 + stride, 48 - backLift, 10, 6);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-11 + stride, 53 - backLift, 10, 1.5);

      // Front leg
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(2 - stride, 43 - frontLift, 8, 5);
      ctx.fillStyle = "#4c2c1f";
      ctx.fillRect(2 - stride, 48 - frontLift, 10, 6);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(2 - stride, 53 - frontLift, 10, 1.5);
    } else if (isRising) {
      // Dynamic upward leap: back leg extended down, front knee tucked high
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(-13, 44, 8, 6);
      ctx.fillStyle = "#3f2419";
      ctx.fillRect(-15, 49, 10, 6);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(-15, 54, 10, 1.5);

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(5, 39, 8, 5);
      ctx.fillStyle = "#4c2c1f";
      ctx.fillRect(6, 43, 10, 6);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(6, 48, 10, 1.5);
    } else {
      // Cute falling pose: legs kicking gently apart preparing to land
      const kick = Math.sin(time * 14) * 2;
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(-13 + kick, 43, 8, 5);
      ctx.fillStyle = "#3f2419";
      ctx.fillRect(-15 + kick, 47, 10, 6);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(-15 + kick, 52, 10, 1.5);

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(4 - kick, 43, 8, 5);
      ctx.fillStyle = "#4c2c1f";
      ctx.fillRect(5 - kick, 47, 10, 6);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(5 - kick, 52, 10, 1.5);
    }

    // Red coat body
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-13, 22, 26, 22);

    // White coat bottom trim (flutters slightly in mid-air)
    ctx.fillStyle = "#f8fafc";
    const hemY = isFalling ? 39 : 40;
    ctx.fillRect(-14, hemY, 28, 5);

    // Black belt + gold buckle
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-13, 33, 26, 5);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-3, 33, 7, 5);

    // Front arm (punches up happily on jump, waves on fall, swings on run)
    ctx.save();
    ctx.translate(8, 25);
    if (isRising) {
      ctx.rotate(-2.15);
    } else if (isFalling) {
      ctx.rotate(-0.85 + Math.sin(time * 16) * 0.18);
    } else {
      ctx.rotate(armSwing * 0.085);
    }
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(-3, 0, 7, 12);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(-3.5, 10, 8, 3.5);
    ctx.restore();

    // Head / Face
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-10, 10, 20, 13);

    // Cute eye (blinks occasionally when idle!) & rosy cheek
    const isBlinking = p.onGround && !isMoving && Math.sin(time * 2.3) > 0.96;
    ctx.fillStyle = "#0f172a";
    if (isBlinking) {
      ctx.fillRect(3, 15.5, 3.5, 1.2);
    } else {
      ctx.fillRect(3, 14, 3, 3);
    }
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(6, 17, 3.5, 2.2);

    // Fluffy white beard
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-10, 19, 21, 9);
    ctx.fillRect(-6, 27, 14, 4);

    // Santa Hat with bouncy flopping tail & pom-pom
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-11, 1, 22, 8);
    ctx.fillRect(-15, 4 - hatFlop * 0.5, 6, 7);
    // White hat trim
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-12, 8, 24, 4);
    // Bouncy hat pom-pom
    ctx.beginPath();
    ctx.arc(-16.5, 11.5 - hatFlop, 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawGround() {
    // Top snow strip
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, groundY, W, 8);

    // Snowy road surface
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, groundY + 8, W, 24);

    // Subtle dashed snowy path markings
    ctx.fillStyle = "#94a3b8";
    const dashOffset = -(camera.x % 48);
    for (let dx = dashOffset; dx < W; dx += 48) {
      ctx.fillRect(dx, groundY + 18, 24, 4);
    }

    // Dark slate base
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, groundY + 32, W, H - (groundY + 32));
  }

  function drawSleighAndReindeer(sx, sy) {
    ctx.save();
    ctx.translate(sx, sy);

    // Golden sleigh runner
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-4, 42, 74, 4);
    ctx.fillRect(68, 36, 6, 8);
    ctx.fillRect(6, 36, 4, 6);
    ctx.fillRect(48, 36, 4, 6);

    // Red sleigh body
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, 18, 62, 20);
    ctx.fillRect(-6, 12, 16, 14);
    // Gold sleigh trim
    ctx.fillStyle = "#fde047";
    ctx.fillRect(0, 18, 62, 3);
    ctx.fillRect(4, 34, 54, 3);

    // Gift sack in back of sleigh
    ctx.fillStyle = "#9333ea";
    ctx.fillRect(4, 6, 16, 13);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(10, 6, 4, 13);

    // Mini Santa sitting in sleigh
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(28, 4, 18, 15);
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(31, -5, 12, 9);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(31, 1, 13, 6);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(30, -11, 14, 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(29, -6, 16, 3);

    // Golden reins connecting sleigh to 4 reindeer
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(60, 22);
    for (let r = 0; r < 4; r++) {
      const rx = 105 + r * 58;
      const ry = 22 + Math.sin(time * 7 + r * 1.1) * 4;
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();

    // 4 Pixel-art Reindeer
    for (let r = 0; r < 4; r++) {
      const rx = 95 + r * 58;
      const bob = Math.sin(time * 7 + r * 1.1) * 4;
      const legKick = Math.sin(time * 12 + r) * 4;

      ctx.save();
      ctx.translate(rx, 14 + bob);

      // Body
      ctx.fillStyle = "#925736";
      ctx.fillRect(0, 8, 28, 12);
      // Neck & Head
      ctx.fillRect(20, -2, 8, 12);
      ctx.fillRect(22, -4, 13, 8);
      // Antlers
      ctx.fillStyle = "#d6b08c";
      ctx.fillRect(22, -12, 2, 8);
      ctx.fillRect(25, -10, 2, 6);
      ctx.fillRect(20, -11, 5, 2);
      // Legs
      ctx.fillStyle = "#784428";
      ctx.fillRect(2 + legKick, 19, 4, 11);
      ctx.fillRect(8 - legKick, 19, 4, 11);
      ctx.fillRect(20 + legKick, 19, 4, 11);
      ctx.fillRect(25 - legKick, 19, 4, 11);
      // Red collar
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(20, 6, 8, 3);
      // Rudolph's glowing red nose on the lead reindeer!
      if (r === 3) {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(34, -2, 4, 4);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  function drawHeart(cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size * 0.5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.4, s * 0.1, -s * 1.35, -s * 1.05, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 1.35, -s * 1.05, s * 1.4, s * 0.1, 0, s * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTulipBouquet(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.22);

    // Kraft / cream bouquet paper wrap (cone)
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(-2, 8);
    ctx.lineTo(-10, -8);
    ctx.lineTo(10, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Green tulip stems & leaves peeking out
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 1.6;
    const blooms = [
      { bx: -7, by: -17, col: "#f472b6" },
      { bx: -2.5, by: -21, col: "#ffffff" },
      { bx: 2.5, by: -20, col: "#fb7185" },
      { bx: 7, by: -16, col: "#fda4af" },
      { bx: 0, by: -15, col: "#fde047" },
    ];
    for (const b of blooms) {
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(b.bx, b.by + 3);
      ctx.stroke();
    }

    // Two leafy accents
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.ellipse(-8, -11, 4, 1.8, -0.7, 0, Math.PI * 2);
    ctx.ellipse(8, -11, 4, 1.8, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Tulip cup blossoms
    for (const b of blooms) {
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(b.bx, b.by + 1, 3.2, 0, Math.PI, false);
      ctx.lineTo(b.bx - 3.2, b.by - 2.5);
      ctx.lineTo(b.bx - 1.2, b.by - 0.5);
      ctx.lineTo(b.bx, b.by - 3);
      ctx.lineTo(b.bx + 1.2, b.by - 0.5);
      ctx.lineTo(b.bx + 3.2, b.by - 2.5);
      ctx.closePath();
      ctx.fill();
    }

    // Little pink ribbon bow tying the bouquet
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(-4, -1, 8, 2.5);
    ctx.fillRect(-5, 0.5, 3, 2.5);
    ctx.fillRect(2, 0.5, 3, 2.5);

    ctx.restore();
  }

  function drawCoupleWithHeart(cx, baseY, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, baseY);

    // Soft warm romantic glow behind the couple
    const aura = ctx.createRadialGradient(0, -44, 8, 0, -44, 78);
    aura.addColorStop(0, "rgba(251, 113, 133, 0.28)");
    aura.addColorStop(0.6, "rgba(255, 255, 255, 0.1)");
    aura.addColorStop(1, "rgba(251, 113, 133, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -44, 78, 0, Math.PI * 2);
    ctx.fill();

    const sway = Math.sin(time * 2.2) * 1.2;

    // ===== BOY (Left) =====
    ctx.save();
    ctx.translate(-22, 0);
    // Shoes & Pants
    ctx.fillStyle = "#3f2419";
    ctx.fillRect(-10, -6, 8, 6);
    ctx.fillRect(2, -6, 8, 6);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-9, -20, 7, 15);
    ctx.fillRect(2, -20, 7, 15);
    // Cozy winter coat (deep pine green)
    ctx.fillStyle = "#166534";
    ctx.fillRect(-13, -44 + sway * 0.4, 26, 25);
    // Coat buttons
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-1, -38, 2.5, 2.5);
    ctx.fillRect(-1, -31, 2.5, 2.5);
    // Red Christmas scarf
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-12, -46 + sway * 0.4, 24, 5);
    ctx.fillRect(-10, -42 + sway * 0.4, 5, 11);
    // Arm reaching toward girl (holding her hand)
    ctx.fillStyle = "#15803d";
    ctx.fillRect(11, -38, 11, 6);
    // Outer arm holding a bouquet of tulips
    ctx.fillStyle = "#15803d";
    ctx.fillRect(-19, -38 + sway * 0.4, 8, 6);
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-21, -37 + sway * 0.4, 4, 4);
    drawTulipBouquet(-21, -36 + sway * 0.4);
    // Head
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-10, -64 + sway * 0.5, 20, 19);
    // Hair
    ctx.fillStyle = "#1e1b18";
    ctx.fillRect(-11, -68 + sway * 0.5, 22, 7);
    ctx.fillRect(-11, -63 + sway * 0.5, 4, 8);
    ctx.fillRect(7, -63 + sway * 0.5, 4, 6);
    // Eyes & blush
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-5, -56 + sway * 0.5, 2.5, 3);
    ctx.fillRect(3, -56 + sway * 0.5, 2.5, 3);
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(-8, -53 + sway * 0.5, 3, 2);
    ctx.fillRect(5, -53 + sway * 0.5, 3, 2);
    // Smile
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(-2, -50 + sway * 0.5, 5, 1.5);
    ctx.restore();

    // ===== GIRL (Right) =====
    ctx.save();
    ctx.translate(22, 0);
    // Boots & Legs
    ctx.fillStyle = "#5c2d23";
    ctx.fillRect(-9, -6, 7, 6);
    ctx.fillRect(2, -6, 7, 6);
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-8, -16, 5, 10);
    ctx.fillRect(3, -16, 5, 10);
    // Long flowing dark-brown hair (back layer)
    ctx.fillStyle = "#3b2314";
    ctx.fillRect(-13, -60 - sway * 0.4, 26, 28);
    // Cozy winter red/pink dress coat with white fluffy hem
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.moveTo(-11, -43);
    ctx.lineTo(11, -43);
    ctx.lineTo(15, -16);
    ctx.lineTo(-15, -16);
    ctx.closePath();
    ctx.fill();
    // White fur trim on hem
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-15, -19, 30, 4);
    // White knitted scarf
    ctx.fillStyle = "#fff1f2";
    ctx.fillRect(-11, -45, 22, 5);
    ctx.fillRect(5, -41, 5, 10);
    // Arm holding boy's hand
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(-21, -38, 11, 6);
    // Held hands in the middle
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-24, -37, 6, 5);
    // Head
    ctx.fillStyle = "#fed7aa";
    ctx.fillRect(-9, -62 - sway * 0.4, 18, 18);
    // Hair bangs & cute side locks
    ctx.fillStyle = "#3b2314";
    ctx.fillRect(-11, -66 - sway * 0.4, 22, 7);
    ctx.fillRect(-11, -60 - sway * 0.4, 4, 12);
    ctx.fillRect(7, -60 - sway * 0.4, 4, 12);
    // Cute Christmas red hair bow
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(4, -68 - sway * 0.4, 7, 4);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(7, -67 - sway * 0.4, 2, 2);
    // Eyes & rosy cheeks
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-5, -55 - sway * 0.4, 2.5, 3);
    ctx.fillRect(3, -55 - sway * 0.4, 2.5, 3);
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(-8, -52 - sway * 0.4, 3, 2);
    ctx.fillRect(5, -52 - sway * 0.4, 3, 2);
    // Sweet smile
    ctx.fillStyle = "#9f1239";
    ctx.fillRect(-2, -49 - sway * 0.4, 4.5, 1.5);
    ctx.restore();

    // ===== BIG PULSING HEART BETWEEN & ABOVE THEM =====
    const heartPulse = 1 + Math.sin(time * 4.2) * 0.12;
    const heartBob = Math.sin(time * 2.8) * 4;
    ctx.save();
    ctx.translate(0, -86 + heartBob);
    ctx.scale(heartPulse, heartPulse);
    ctx.shadowColor = "rgba(251, 113, 133, 0.9)";
    ctx.shadowBlur = 16;
    drawHeart(0, 0, 24, "#fb7185");
    // Inner white shimmer heart
    drawHeart(0, 1, 11, "#ffffff");
    ctx.restore();

    ctx.restore();
  }

  function drawParticle(p) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    if (p.isHeart) {
      drawHeart(p.x, p.y, p.r * 2, p.color);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
    }
    ctx.globalAlpha = 1;
  }

  // ==================== MAIN LOOP ====================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  const tapSnowLayer = document.getElementById("tap-snow-layer");
  const SNOW_GLYPHS = ["❄", "❅", "❆", "✦", "•"];

  function spawnTapSnow(clientX, clientY) {
    if (!tapSnowLayer) return;
    const count = 11;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "tap-snowflake";
      el.textContent = SNOW_GLYPHS[Math.floor(Math.random() * SNOW_GLYPHS.length)];

      const size = 9 + Math.random() * 11;
      const dx = (Math.random() - 0.5) * 110;
      const dy = 70 + Math.random() * 120;
      const rot = (Math.random() - 0.5) * 320;
      const dur = 1.05 + Math.random() * 0.85;

      el.style.fontSize = size.toFixed(1) + "px";
      el.style.setProperty("--x0", Math.round(clientX - size / 2) + "px");
      el.style.setProperty("--y0", Math.round(clientY - size / 2) + "px");
      el.style.setProperty("--dx", Math.round(dx) + "px");
      el.style.setProperty("--dy", Math.round(dy) + "px");
      el.style.setProperty("--rot", Math.round(rot) + "deg");
      el.style.setProperty("--dur", dur.toFixed(2) + "s");

      if (Math.random() < 0.25) {
        el.style.color = "#e0f2fe";
      }

      tapSnowLayer.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000 + 80);
    }
  }

  document.addEventListener("pointerdown", (e) => {
    spawnTapSnow(e.clientX, e.clientY);
  });

  window.addEventListener("resize", resizeCanvas);

  // Prevent iOS Safari double-tap zoom, pinch zoom, and long-press copy/context menu
  let lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 320 && !e.target.closest("button, textarea, input")) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("contextmenu", (e) => e.preventDefault());

  resizeCanvas();
  buildWorld();
  initPasscodeGate();
  requestAnimationFrame(loop);
})();
