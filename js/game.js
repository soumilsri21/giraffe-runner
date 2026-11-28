(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const W = 600;
  const H = 150;
  const GROUND_Y = 137;
  const PLAYER_X = 44;
  const GRAVITY = 0.65;
  const JUMP_V = -11.2;
  const DROP_G = 1.35;
  const START_SPEED = 6;
  const MAX_SPEED = 13;
  const SCALE = 2;
  const HI_KEY = "giraffe_food_hi";

  const DAY_BG = "#f7f7f7";
  const DAY_FG = "#535353";
  const NIGHT_BG = "#1c1c1c";
  const NIGHT_FG = "#f7f7f7";

  const GIRAFFE = {
    idle: [
      "           ##   ",
      "          #  #  ",
      "          ####  ",
      "           ##   ",
      "           ##   ",
      "           ##   ",
      "          ###   ",
      "         ####   ",
      "  ###########   ",
      " #############  ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      "  ##      ##    ",
      "  # #    # #    ",
    ],
    run1: [
      "           ##   ",
      "          #  #  ",
      "          ####  ",
      "           ##   ",
      "           ##   ",
      "           ##   ",
      "          ###   ",
      "         ####   ",
      "  ###########   ",
      " #############  ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      " #  #    ##     ",
      "         #      ",
    ],
    run2: [
      "           ##   ",
      "          #  #  ",
      "          ####  ",
      "           ##   ",
      "           ##   ",
      "           ##   ",
      "          ###   ",
      "         ####   ",
      "  ###########   ",
      " #############  ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      "  ##     #  #   ",
      "   #            ",
    ],
    duck1: [
      "  ##############",
      " ## ########### ",
      " ############## ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      " #  #    ##     ",
      "         #      ",
    ],
    duck2: [
      "  ##############",
      " ## ########### ",
      " ############## ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      "  ##     #  #   ",
      "   #            ",
    ],
    crash: [
      "           ##   ",
      "          #xx#  ",
      "          ####  ",
      "           ##   ",
      "           ##   ",
      "           ##   ",
      "          ###   ",
      "         ####   ",
      "  ###########   ",
      " #############  ",
      " ######  #####  ",
      " ####     ## ## ",
      "  ##      ##  # ",
      "  ##      ##    ",
      "  # #    # #    ",
    ],
  };

  const FOOD = {
    burger: [
      "  ########  ",
      " ########## ",
      "#  ##  ##  #",
      "############",
      " ########## ",
      "############",
      "  ########  ",
    ],
    taco: [
      "   ######   ",
      "  ########  ",
      " ########## ",
      "############",
      " ## ## ## # ",
      "  #  #  #   ",
    ],
    cupcake: [
      "    ####    ",
      "   ######   ",
      "  ########  ",
      " ########## ",
      "############",
      "  ########  ",
      "   ######   ",
    ],
    apple: [
      "     ##     ",
      "    #       ",
      "  ######    ",
      " ########   ",
      " ########   ",
      "  ######    ",
      "   ####     ",
    ],
    fries: [
      " # # # # #  ",
      " # # # # #  ",
      " #########  ",
      " #########  ",
      " #########  ",
      "  #######   ",
    ],
    pizzaFly: [
      "    ##      ",
      "   ####     ",
      "  ##  ##    ",
      " ########   ",
      "##########  ",
      " ## ## ##   ",
    ],
    donutFly: [
      "   ######   ",
      "  ##    ##  ",
      " ##  ##  ## ",
      " ##  ##  ## ",
      "  ##    ##  ",
      "   ######   ",
    ],
    hotdogFly: [
      "  ##########",
      " ############",
      "#  ##  ##  ##",
      " ############",
      "  ##########",
    ],
  };

  const DIGITS = {
    0: [" ### ", "#   #", "#   #", "#   #", " ### "],
    1: ["  #  ", " ##  ", "  #  ", "  #  ", " ### "],
    2: [" ### ", "#   #", "  ## ", " #   ", "#####"],
    3: [" ### ", "#   #", "  ## ", "#   #", " ### "],
    4: ["#   #", "#   #", "#####", "    #", "    #"],
    5: ["#####", "#    ", "#### ", "    #", "#### "],
    6: [" ### ", "#    ", "#### ", "#   #", " ### "],
    7: ["#####", "    #", "   # ", "  #  ", "  #  "],
    8: [" ### ", "#   #", " ### ", "#   #", " ### "],
    9: [" ### ", "#   #", " ####", "    #", " ### "],
    H: ["#   #", "#   #", "#####", "#   #", "#   #"],
    I: [" ### ", "  #  ", "  #  ", "  #  ", " ### "],
  };

  const CLOUD = [
    "      ######          ",
    "    ##########        ",
    "  ##############      ",
    " ##################   ",
    "######################",
  ];

  const RESTART = [
    "   ######   ",
    "  ##    ##  ",
    " ##      ## ",
    "##   ##     ",
    "##          ",
    "##      ##  ",
    " ##    ##   ",
    "  ######    ",
  ];

  let state = "waiting";
  let t = 0;
  let speed = START_SPEED;
  let score = 0;
  let hi = Number(localStorage.getItem(HI_KEY) || 0);
  let night = false;
  let blink = 0;
  let anim = 0;
  let grounded = true;
  let ducking = false;
  let vy = 0;
  let py = 0;
  let obstacles = [];
  let clouds = [];
  let groundX = 0;
  let spawnIn = 80;
  let flash = 0;
  let audio;

  function spriteSize(rows, scale = SCALE) {
    return {
      w: Math.max(...rows.map((r) => r.length)) * scale,
      h: rows.length * scale,
    };
  }

  function drawSprite(rows, x, y, color, scale = SCALE) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === " " || ch === ".") continue;
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.round(x + c * scale),
          Math.round(y + r * scale),
          scale,
          scale
        );
      }
    }
  }

  function playerSprite() {
    if (state === "dead") return GIRAFFE.crash;
    if (ducking && grounded) return anim % 2 ? GIRAFFE.duck1 : GIRAFFE.duck2;
    if (!grounded) return GIRAFFE.idle;
    if (state === "waiting") return GIRAFFE.idle;
    return anim % 2 ? GIRAFFE.run1 : GIRAFFE.run2;
  }

  function playerBox() {
    const spr = playerSprite();
    const { w, h } = spriteSize(spr);
    let insetX = 4;
    let insetY = ducking && grounded ? 2 : 6;
    return {
      x: PLAYER_X + insetX,
      y: GROUND_Y - h + py + insetY,
      w: w - insetX * 2,
      h: h - insetY - 1,
    };
  }

  function foodBox(o) {
    const { w, h } = spriteSize(o.sprite);
    return {
      x: o.x + 2,
      y: o.y + 1,
      w: w - 4,
      h: h - 2,
    };
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function ensureAudio() {
    if (audio) return audio;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio = new AC();
    return audio;
  }

  function beep(freq, dur, type = "square", vol = 0.05) {
    const ac = ensureAudio();
    if (!ac) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur);
  }

  function jump() {
    if (state === "waiting") startGame();
    if (state !== "running") return;
    if (!grounded) return;
    grounded = false;
    ducking = false;
    vy = JUMP_V;
    beep(620, 0.08);
  }

  function startGame() {
    state = "running";
    t = 0;
    speed = START_SPEED;
    score = 0;
    night = false;
    obstacles = [];
    spawnIn = 70;
    grounded = false;
    vy = JUMP_V;
    py = 0;
    ducking = false;
    beep(620, 0.08);
  }

  function die() {
    state = "dead";
    flash = 6;
    beep(90, 0.35, "sawtooth", 0.06);
    if (score > hi) {
      hi = Math.floor(score);
      localStorage.setItem(HI_KEY, String(hi));
    }
  }

  function restart() {
    state = "waiting";
    obstacles = [];
    py = 0;
    vy = 0;
    grounded = true;
    ducking = false;
    score = 0;
    speed = START_SPEED;
    night = false;
    spawnIn = 80;
  }

  function pickGroundFood() {
    const pack = [FOOD.burger, FOOD.taco, FOOD.cupcake, FOOD.apple, FOOD.fries];
    const n = speed > 8 && Math.random() < 0.35 ? 2 : 1;
    const items = [];
    let xOff = 0;
    for (let i = 0; i < n; i++) {
      const sprite = pack[(Math.random() * pack.length) | 0];
      const { w, h } = spriteSize(sprite);
      items.push({
        sprite,
        x: W + 20 + xOff,
        y: GROUND_Y - h,
        flying: false,
      });
      xOff += w + 4;
    }
    return items;
  }

  function pickFlyingFood() {
    const pack = [FOOD.pizzaFly, FOOD.donutFly, FOOD.hotdogFly];
    const sprite = pack[(Math.random() * pack.length) | 0];
    const { h } = spriteSize(sprite);
    const lanes = [GROUND_Y - h - 2, GROUND_Y - h - 28, GROUND_Y - h - 48];
    const y = lanes[(Math.random() * lanes.length) | 0];
    return [{ sprite, x: W + 20, y, flying: true }];
  }

  function spawn() {
    const flyOk = score > 450 && Math.random() < 0.32;
    const batch = flyOk ? pickFlyingFood() : pickGroundFood();
    obstacles.push(...batch);
    const gap = 90 + Math.random() * 110 - (speed - START_SPEED) * 5;
    spawnIn = Math.max(42, gap);
  }

  function update(dt) {
    t += dt;
    anim = ((t / 120) | 0);
    blink = ((t / 400) | 0) % 8 === 0;
    groundX = (groundX + speed * dt * 0.06) % 24;

    if (state === "waiting") {
      clouds.forEach((c) => {
        c.x -= 0.2 * dt * 0.06;
        if (c.x < -80) c.x = W + Math.random() * 200;
      });
      return;
    }

    clouds.forEach((c) => {
      c.x -= 0.35 * dt * 0.06;
      if (c.x < -80) {
        c.x = W + 40 + Math.random() * 180;
        c.y = 12 + Math.random() * 28;
      }
    });

    if (state !== "running") return;

    speed = Math.min(MAX_SPEED, START_SPEED + score / 180);
    const prev = score;
    score += dt * 0.015 * speed;
    if ((prev / 100) | 0 !== (score / 100) | 0) beep(900, 0.12, "square", 0.04);
    night = Math.floor(score / 700) % 2 === 1;

    if (!grounded) {
      vy += (ducking ? GRAVITY * DROP_G : GRAVITY) * dt * 0.06;
      py += vy * dt * 0.06;
      if (py >= 0) {
        py = 0;
        vy = 0;
        grounded = true;
      }
    }

    spawnIn -= dt * 0.06 * (speed / START_SPEED);
    if (spawnIn <= 0) spawn();

    obstacles.forEach((o) => {
      o.x -= speed * dt * 0.06;
    });
    obstacles = obstacles.filter((o) => o.x > -60);

    const pb = playerBox();
    for (const o of obstacles) {
      if (overlap(pb, foodBox(o))) {
        die();
        break;
      }
    }
  }

  function drawHorizon(fg) {
    ctx.fillStyle = fg;
    ctx.fillRect(0, GROUND_Y, W, 1);
    for (let x = -groundX; x < W; x += 12) {
      if (((x + groundX) / 12) % 3 === 0) ctx.fillRect(x, GROUND_Y + 1, 2, 1);
      if (((x + groundX) / 12) % 5 === 0) ctx.fillRect(x + 4, GROUND_Y + 2, 3, 1);
    }
  }

  function drawScore(fg) {
    const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(5, "0");
    const cur = pad(score);
    let x = W - 8;
    const drawText = (s) => {
      for (let i = s.length - 1; i >= 0; i--) {
        const g = DIGITS[s[i]];
        if (!g) continue;
        x -= 12;
        drawSprite(g, x, 8, fg, 2);
      }
    };
    drawText(cur);
    if (hi > 0) {
      x -= 10;
      drawText(pad(hi));
      x -= 8;
      drawSprite(DIGITS.I, x, 8, fg, 2);
      x -= 12;
      drawSprite(DIGITS.H, x, 8, fg, 2);
    }
  }

  function drawGameOver(fg) {
    const text = "G A M E  O V E R";
    ctx.fillStyle = fg;
    ctx.font = "12px Courier New, monospace";
    ctx.textAlign = "center";
    ctx.fillText(text, W / 2, 50);
    const { w, h } = spriteSize(RESTART);
    const rx = (W - w) / 2;
    const ry = 62;
    drawSprite(RESTART, rx, ry, fg);
    restartRect.x = rx - 6;
    restartRect.y = ry - 6;
    restartRect.w = w + 12;
    restartRect.h = h + 12;
  }

  const restartRect = { x: 0, y: 0, w: 0, h: 0 };

  function draw() {
    const bg = night ? NIGHT_BG : DAY_BG;
    const fg = night ? NIGHT_FG : DAY_FG;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    clouds.forEach((c) => drawSprite(CLOUD, c.x, c.y, fg));
    drawHorizon(fg);

    obstacles.forEach((o) => drawSprite(o.sprite, o.x, o.y, fg));

    const spr = playerSprite();
    const { h } = spriteSize(spr);
    const y = GROUND_Y - h + py;
    drawSprite(spr, PLAYER_X, y, fg);

    if (state === "waiting" && blink) {
      ctx.fillStyle = bg;
      ctx.fillRect(PLAYER_X + 24, y + 2, 6, 4);
    }

    drawScore(fg);

    if (state === "dead") drawGameOver(fg);

    if (flash > 0) {
      ctx.fillStyle = fg;
      ctx.globalAlpha = 0.15 * flash;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      flash--;
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(32, now - last);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function onKey(e, down) {
    const jumpKeys = e.code === "Space" || e.code === "ArrowUp";
    const duckKeys = e.code === "ArrowDown";
    const restartKeys = e.code === "Enter" || e.code === "Space";
    if (jumpKeys || duckKeys || e.code === "Enter") e.preventDefault();

    if (down) {
      if (state === "dead" && restartKeys) {
        restart();
        if (jumpKeys) jump();
        return;
      }
      if (jumpKeys) jump();
      if (duckKeys && state === "running") ducking = true;
    } else if (duckKeys) {
      ducking = false;
    }
  }

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / r.width;
    const sy = canvas.height / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  }

  window.addEventListener("keydown", (e) => onKey(e, true));
  window.addEventListener("keyup", (e) => onKey(e, false));
  canvas.addEventListener("pointerdown", (e) => {
    if (state === "dead") {
      const p = canvasPos(e);
      if (
        p.x >= restartRect.x &&
        p.x <= restartRect.x + restartRect.w &&
        p.y >= restartRect.y &&
        p.y <= restartRect.y + restartRect.h
      ) {
        restart();
        return;
      }
      restart();
      jump();
      return;
    }
    jump();
  });

  clouds = [
    { x: 120, y: 18 },
    { x: 320, y: 28 },
    { x: 500, y: 14 },
  ];

  requestAnimationFrame(loop);
})();
