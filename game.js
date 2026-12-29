const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const environment = {
  platforms: [
    { x: 64, y: 240, width: 220, height: 14 },
    { x: 350, y: 310, width: 260, height: 14 },
    { x: 670, y: 220, width: 220, height: 14 },
    { x: 140, y: 410, width: 240, height: 14 },
    { x: 540, y: 420, width: 280, height: 14 },
  ],
  cisterns: [
    { x: 110, y: 76, width: 140, height: 52, fillRatio: 0.78 },
    { x: 410, y: 76, width: 160, height: 52, fillRatio: 0.65 },
    { x: 710, y: 76, width: 140, height: 52, fillRatio: 0.85 },
  ],
  waterChambers: [
    { x: 24, y: 448, width: 360, height: 68 },
    { x: 520, y: 458, width: 416, height: 58 },
  ],
  cobaltVeins: [
    { x: 44, y: 150, r: 10 },
    { x: 52, y: 330, r: 14 },
    { x: 912, y: 170, r: 12 },
    { x: 904, y: 345, r: 15 },
    { x: 310, y: 165, r: 9 },
    { x: 635, y: 365, r: 11 },
  ],
};

const gameObjects = {
  screwPumps: [
    {
      id: "node-1",
      x: 210,
      y: 395,
      width: 28,
      height: 120,
      angle: 0.35,
      spinPhase: 0,
      rotationSpeed: 8,
      direction: 1,
      state: "pumping",
      active: true,
    },
    {
      id: "node-2",
      x: 510,
      y: 235,
      width: 28,
      height: 130,
      angle: -0.32,
      spinPhase: 0,
      rotationSpeed: 8,
      direction: 1,
      state: "pumping",
      active: true,
    },
  ],
  connections: [
    {
      from: { x: 232, y: 338 },
      to: { x: 485, y: 295 },
    },
  ],
  waterParcels: [
    { x: 188, y: 452, radius: 8, vx: 0, vy: 0 },
    { x: 196, y: 468, radius: 8, vx: 0, vy: 0 },
    { x: 204, y: 484, radius: 8, vx: 0, vy: 0 },
  ],
  switches: [
    {
      x: 140,
      y: 224,
      width: 28,
      height: 16,
      isOn: true,
      label: "SW-1",
      targetPumpIds: ["node-1"],
    },
    {
      x: 740,
      y: 204,
      width: 28,
      height: 16,
      isOn: true,
      label: "SW-2",
      targetPumpIds: ["node-2"],
    },
  ],
  obstacles: [
    { x: 430, y: 274, width: 42, height: 36, type: "rock" },
    { x: 580, y: 384, width: 32, height: 36, type: "gate" },
  ],
  destinationCisterns: [
    { x: 110, y: 76, width: 140, height: 52, fill: 0.78, target: 1.0 },
    { x: 410, y: 76, width: 160, height: 52, fill: 0.65, target: 1.0 },
    { x: 710, y: 76, width: 140, height: 52, fill: 0.85, target: 1.0 },
  ],
};

const gameState = {
  width: canvas.width,
  height: canvas.height,
  playArea: {
    x: 24,
    y: 56,
    width: canvas.width - 48,
    height: canvas.height - 80,
  },
  selectedPumpIndex: 0,
  screen: "start", // "start" | "playing" | "transition" | "victory" | "lost"
  restartButton: { x: canvas.width - 88, y: 10, width: 72, height: 24 },
  lastUsedSwitch: null,
  empSystem: {
    timer: 0,
    interval: 10,
    lockDuration: 4.0,
    pulseFlash: 0,
  },
  tremorSystem: {
    timer: 0,
    interval: 12,
    warningDuration: 2.5,
    activeDuration: 3.0,
    phase: "idle",
    shakeX: 0,
    shakeY: 0,
  },
  levelConfig: {
    level: 1,
    name: "Introductory Two-Node System",
    goalDelivered: 5,
    timeRemaining: 60,
    status: "playing",
    empEnabled: false,
    tremorsEnabled: false,
  },
  parcelStats: {
    collected: 0,
    transported: 0,
    delivered: 0,
  },
  lastTime: 0,
  running: true,
  keys: new Set(),
};

function loadLevel(levelNumber, nextScreen = "playing") {
  gameState.screen = nextScreen;
  gameState.selectedPumpIndex = 0;
  gameState.lastUsedSwitch = null;
  gameState.parcelStats = { collected: 0, transported: 0, delivered: 0 };
  gameState.empSystem.timer = 0;
  gameState.empSystem.pulseFlash = 0;
  gameState.tremorSystem.phase = "idle";
  gameState.tremorSystem.timer = 0;

  if (levelNumber === 2) {
    gameState.levelConfig = {
      level: 2,
      name: "Multi-Node Archimedes Network",
      goalDelivered: 8,
      timeRemaining: 90,
      status: "playing",
      empEnabled: true,
      tremorsEnabled: true,
    };

    gameObjects.screwPumps = [
      {
        id: "node-1",
        x: 150,
        y: 410,
        width: 28,
        height: 115,
        angle: 0.35,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
      {
        id: "node-2",
        x: 370,
        y: 310,
        width: 28,
        height: 115,
        angle: 0.3,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
      {
        id: "node-3",
        x: 590,
        y: 235,
        width: 28,
        height: 115,
        angle: 0.28,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
      {
        id: "node-4",
        x: 780,
        y: 175,
        width: 28,
        height: 115,
        angle: -0.25,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
    ];

    gameObjects.connections = [
      { from: { x: 172, y: 356 }, to: { x: 348, y: 360 } },
      { from: { x: 392, y: 256 }, to: { x: 568, y: 285 } },
      { from: { x: 612, y: 185 }, to: { x: 758, y: 225 } },
    ];

    gameObjects.switches = [
      {
        x: 95,
        y: 224,
        width: 28,
        height: 16,
        isOn: true,
        label: "SW-1",
        targetPumpIds: ["node-1"],
      },
      {
        x: 455,
        y: 294,
        width: 28,
        height: 16,
        isOn: true,
        label: "SW-2",
        targetPumpIds: ["node-2", "node-3"],
      },
      {
        x: 825,
        y: 204,
        width: 28,
        height: 16,
        isOn: true,
        label: "SW-3",
        targetPumpIds: ["node-4"],
      },
    ];

    gameObjects.waterParcels = [
      { x: 130, y: 460, radius: 8, vx: 0, vy: 0 },
      { x: 138, y: 476, radius: 8, vx: 0, vy: 0 },
      { x: 146, y: 492, radius: 8, vx: 0, vy: 0 },
      { x: 355, y: 360, radius: 8, vx: 0, vy: 0 },
    ];
  } else {
    gameState.levelConfig = {
      level: 1,
      name: "Introductory Two-Node System",
      goalDelivered: 5,
      timeRemaining: 60,
      status: "playing",
      empEnabled: false,
      tremorsEnabled: false,
    };

    gameObjects.screwPumps = [
      {
        id: "node-1",
        x: 210,
        y: 395,
        width: 28,
        height: 120,
        angle: 0.35,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
      {
        id: "node-2",
        x: 510,
        y: 235,
        width: 28,
        height: 130,
        angle: -0.32,
        spinPhase: 0,
        rotationSpeed: 8,
        direction: 1,
        state: "pumping",
        active: true,
      },
    ];

    gameObjects.connections = [
      { from: { x: 232, y: 338 }, to: { x: 485, y: 295 } },
    ];

    gameObjects.switches = [
      {
        x: 140,
        y: 224,
        width: 28,
        height: 16,
        isOn: true,
        label: "SW-1",
        targetPumpIds: ["node-1"],
      },
      {
        x: 740,
        y: 204,
        width: 28,
        height: 16,
        isOn: true,
        label: "SW-2",
        targetPumpIds: ["node-2"],
      },
    ];

    gameObjects.waterParcels = [
      { x: 188, y: 452, radius: 8, vx: 0, vy: 0 },
      { x: 196, y: 468, radius: 8, vx: 0, vy: 0 },
      { x: 204, y: 484, radius: 8, vx: 0, vy: 0 },
    ];
  }
}

function toggleSwitch(sw) {
  if (sw.lockedTimer && sw.lockedTimer > 0) return;
  gameState.lastUsedSwitch = sw;
  sw.isOn = !sw.isOn;
  if (sw.targetPumpIds) {
    for (const pump of gameObjects.screwPumps) {
      if (sw.targetPumpIds.includes(pump.id)) {
        pump.active = sw.isOn;
      }
    }
  }
}

function triggerEmpPulse() {
  const target = gameState.lastUsedSwitch || gameObjects.switches[0];
  if (target) {
    target.lockedTimer = gameState.empSystem.lockDuration;
  }
  gameState.empSystem.pulseFlash = 1.0;
}

window.addEventListener("keydown", (event) => {
  gameState.keys.add(event.code);

  if (event.code === "Space") {
    event.preventDefault();
    for (const pump of gameObjects.screwPumps) {
      pump.active = !pump.active;
    }
  } else if (event.code === "Tab") {
    event.preventDefault();
    gameState.selectedPumpIndex =
      (gameState.selectedPumpIndex + 1) % gameObjects.screwPumps.length;
  } else if (event.code === "KeyE") {
    // Toggle the switch closest to the currently selected screw-pump
    const pump = gameObjects.screwPumps[gameState.selectedPumpIndex];
    if (pump && gameObjects.switches.length > 0) {
      let nearest = gameObjects.switches[0];
      let bestDist = Infinity;
      for (const sw of gameObjects.switches) {
        const d = Math.hypot(sw.x - pump.x, sw.y - pump.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = sw;
        }
      }
      toggleSwitch(nearest);
    }
  } else if (event.code === "KeyR") {
    const pump = gameObjects.screwPumps[gameState.selectedPumpIndex];
    if (pump) {
      pump.direction *= -1;
    }
  } else if (event.code === "KeyL") {
    loadLevel(gameState.levelConfig.level === 1 ? 2 : 1);
  } else if (event.code === "Enter" && gameState.screen !== "playing") {
    if (gameState.screen === "start") {
      loadLevel(1, "playing");
    } else if (gameState.screen === "transition") {
      loadLevel(2, "playing");
    } else if (gameState.screen === "victory") {
      loadLevel(1, "playing");
    } else if (gameState.screen === "lost") {
      loadLevel(gameState.levelConfig.level, "playing");
    }
  } else if (event.code === "Digit1" && gameObjects.screwPumps[0]) {
    gameObjects.screwPumps[0].active = !gameObjects.screwPumps[0].active;
  } else if (event.code === "Digit2" && gameObjects.screwPumps[1]) {
    gameObjects.screwPumps[1].active = !gameObjects.screwPumps[1].active;
  }
});

function getCanvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("click", (event) => {
  const pos = getCanvasPos(event);

  // Instant Restart button in HUD
  const btn = gameState.restartButton;
  if (
    pos.x >= btn.x &&
    pos.x <= btn.x + btn.width &&
    pos.y >= btn.y &&
    pos.y <= btn.y + btn.height
  ) {
    loadLevel(gameState.levelConfig.level, "playing");
    return;
  }

  // Click anywhere on menu/end overlay to continue
  if (gameState.screen !== "playing") {
    if (gameState.screen === "start") loadLevel(1, "playing");
    else if (gameState.screen === "transition") loadLevel(2, "playing");
    else if (gameState.screen === "victory") loadLevel(1, "playing");
    else if (gameState.screen === "lost") loadLevel(gameState.levelConfig.level, "playing");
    return;
  }

  // Check switches first
  for (const sw of gameObjects.switches) {
    if (
      pos.x >= sw.x - 6 &&
      pos.x <= sw.x + sw.width + 6 &&
      pos.y >= sw.y - 6 &&
      pos.y <= sw.y + sw.height + 6
    ) {
      toggleSwitch(sw);
      return;
    }
  }

  // Check screw-pumps (select and toggle active state)
  for (let i = 0; i < gameObjects.screwPumps.length; i++) {
    const pump = gameObjects.screwPumps[i];
    const dx = pos.x - pump.x;
    const dy = pos.y - pump.y;
    const cos = Math.cos(-pump.angle);
    const sin = Math.sin(-pump.angle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (Math.abs(localX) <= pump.width / 2 + 8 && Math.abs(localY) <= pump.height / 2 + 8) {
      if (gameState.selectedPumpIndex === i) {
        pump.active = !pump.active;
      } else {
        gameState.selectedPumpIndex = i;
      }
      return;
    }
  }
});

canvas.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const pump = gameObjects.screwPumps[gameState.selectedPumpIndex];
    if (!pump) return;
    const delta = event.deltaY > 0 ? 0.08 : -0.08;
    pump.angle = Math.max(-1.1, Math.min(1.1, pump.angle + delta));
  },
  { passive: false }
);

window.addEventListener("keyup", (event) => {
  gameState.keys.delete(event.code);
});

function circleIntersectsRect(circle, rect) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}

function resolveCircleRectCollision(circle, rect, bounce = 0.2) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq > circle.radius * circle.radius) return false;

  const dist = Math.sqrt(distSq);
  if (dist === 0) {
    // Circle center is inside rect; push out vertically
    circle.y = rect.y - circle.radius;
    circle.vy = -Math.abs(circle.vy) * bounce;
    return true;
  }

  const overlap = circle.radius - dist;
  const nx = dx / dist;
  const ny = dy / dist;

  circle.x += nx * overlap;
  circle.y += ny * overlap;

  const dot = circle.vx * nx + circle.vy * ny;
  if (dot < 0) {
    circle.vx -= (1 + bounce) * dot * nx;
    circle.vy -= (1 + bounce) * dot * ny;
  }
  return true;
}

function update(deltaTime) {
  if (gameState.screen !== "playing") return;

  const dt = Math.min(deltaTime, 0.05);
  const { playArea } = gameState;
  const gravity = 280;
  const pumpSpeed = 95;

  // Countdown level timer & check win/lose conditions
  gameState.levelConfig.timeRemaining = Math.max(
    0,
    gameState.levelConfig.timeRemaining - dt
  );
  if (gameState.parcelStats.delivered >= gameState.levelConfig.goalDelivered) {
    gameState.levelConfig.status = "won";
    gameState.screen =
      gameState.levelConfig.level === 1 ? "transition" : "victory";
    return;
  }
  if (gameState.levelConfig.timeRemaining <= 0) {
    gameState.levelConfig.status = "lost";
    gameState.screen = "lost";
    return;
  }

  // Update switch EMP lock timers
  for (const sw of gameObjects.switches) {
    if (sw.lockedTimer && sw.lockedTimer > 0) {
      sw.lockedTimer = Math.max(0, sw.lockedTimer - dt);
    }
  }

  // Periodic EMP pulse system (active when empEnabled is true)
  if (gameState.empSystem.pulseFlash > 0) {
    gameState.empSystem.pulseFlash = Math.max(0, gameState.empSystem.pulseFlash - dt * 2);
  }
  if (gameState.levelConfig.empEnabled) {
    gameState.empSystem.timer += dt;
    if (gameState.empSystem.timer >= gameState.empSystem.interval) {
      gameState.empSystem.timer = 0;
      triggerEmpPulse();
    }
  }

  // Magnetic ore tremor system (active when tremorsEnabled is true)
  const tremor = gameState.tremorSystem;
  if (gameState.levelConfig.tremorsEnabled) {
    tremor.timer += dt;
    if (tremor.phase === "idle" && tremor.timer >= tremor.interval) {
      tremor.phase = "warning";
      tremor.timer = 0;
    } else if (tremor.phase === "warning" && tremor.timer >= tremor.warningDuration) {
      tremor.phase = "active";
      tremor.timer = 0;
    } else if (tremor.phase === "active") {
      tremor.shakeX = (Math.random() - 0.5) * 6;
      tremor.shakeY = (Math.random() - 0.5) * 6;
      // Slightly disturb pump angles and water parcels
      for (let i = 0; i < gameObjects.screwPumps.length; i++) {
        const pump = gameObjects.screwPumps[i];
        const drift = (i % 2 === 0 ? 1 : -1) * 0.18 * dt;
        pump.angle = Math.max(-1.1, Math.min(1.1, pump.angle + drift));
      }
      for (const parcel of gameObjects.waterParcels) {
        parcel.vx += Math.sin(performance.now() * 0.01) * 45 * dt;
      }
      if (tremor.timer >= tremor.activeDuration) {
        tremor.phase = "idle";
        tremor.timer = 0;
        tremor.shakeX = 0;
        tremor.shakeY = 0;
      }
    }
  } else {
    tremor.phase = "idle";
    tremor.shakeX = 0;
    tremor.shakeY = 0;
  }

  // Rotate selected screw-pump with keyboard
  const selectedPump = gameObjects.screwPumps[gameState.selectedPumpIndex];
  if (selectedPump) {
    const rotateSpeed = 1.4;
    if (gameState.keys.has("ArrowLeft") || gameState.keys.has("KeyA")) {
      selectedPump.angle = Math.max(-1.1, selectedPump.angle - rotateSpeed * dt);
    }
    if (gameState.keys.has("ArrowRight") || gameState.keys.has("KeyD")) {
      selectedPump.angle = Math.min(1.1, selectedPump.angle + rotateSpeed * dt);
    }
  }

  for (const pump of gameObjects.screwPumps) {
    if (pump.active) {
      pump.state = pump.direction > 0 ? "pumping" : "reversing";
      pump.spinPhase =
        (pump.spinPhase + pump.direction * pump.rotationSpeed * dt + Math.PI * 2) %
        (Math.PI * 2);
    } else {
      pump.state = "idle";
    }
  }

  for (const parcel of gameObjects.waterParcels) {
    let inPump = false;

    for (const pump of gameObjects.screwPumps) {
      if (!pump.active) continue;

      // Transform parcel into pump's local coordinate space
      const dx = parcel.x - pump.x;
      const dy = parcel.y - pump.y;
      const cos = Math.cos(-pump.angle);
      const sin = Math.sin(-pump.angle);
      const localX = dx * cos - dy * sin;
      const localY = dx * sin + dy * cos;

      const halfW = pump.width / 2 + parcel.radius;
      const halfH = pump.height / 2 + parcel.radius;

      if (Math.abs(localX) <= halfW && localY >= -halfH && localY <= halfH) {
        inPump = true;
        if (parcel.lastPumpId !== pump.id) {
          if (!parcel.collected) {
            parcel.collected = true;
            gameState.parcelStats.collected += 1;
          }
          parcel.lastPumpId = pump.id;
          gameState.parcelStats.transported += 1;
        }
        // Center parcel gently toward the screw shaft and move along pump direction
        const nextLocalX = localX * 0.85;
        const effectiveSpeed = pumpSpeed * (pump.rotationSpeed / 8) * pump.direction;
        const nextLocalY = localY - effectiveSpeed * dt;

        const worldCos = Math.cos(pump.angle);
        const worldSin = Math.sin(pump.angle);
        parcel.x = pump.x + nextLocalX * worldCos - nextLocalY * worldSin;
        parcel.y = pump.y + nextLocalX * worldSin + nextLocalY * worldCos;

        // Release velocity aligned with pump's rotated axis and direction
        parcel.vx = Math.sin(pump.angle) * 55 * pump.direction;
        parcel.vy = -Math.cos(pump.angle) * 55 * pump.direction;
        break;
      }
    }

    if (!inPump) {
      parcel.vy += gravity * dt;
      parcel.x += parcel.vx * dt;
      parcel.y += parcel.vy * dt;

      // Guide parcels along connecting chutes between nodes
      for (const conn of gameObjects.connections) {
        const minX = Math.min(conn.from.x, conn.to.x) - 10;
        const maxX = Math.max(conn.from.x, conn.to.x) + 10;
        if (parcel.x >= minX && parcel.x <= maxX) {
          const t = (parcel.x - conn.from.x) / (conn.to.x - conn.from.x);
          const chuteY = conn.from.y + t * (conn.to.y - conn.from.y);
          if (Math.abs(parcel.y + parcel.radius - chuteY) <= 14 && parcel.vy >= -20) {
            parcel.y = chuteY - parcel.radius;
            parcel.vy = 0;
            parcel.vx = 135;
          }
        }
      }

      // Collide with mining platforms
      for (const plat of environment.platforms) {
        if (resolveCircleRectCollision(parcel, plat, 0.1)) {
          parcel.vx *= 0.92;
        }
      }

      // Collide with obstacles (rocks and gates)
      for (const obs of gameObjects.obstacles) {
        resolveCircleRectCollision(parcel, obs, 0.35);
      }

      // Clamp to play area bounds
      const floorY = playArea.y + playArea.height - parcel.radius;
      if (parcel.y > floorY) {
        parcel.y = floorY;
        parcel.vy = 0;
        parcel.vx *= 0.85;
      }
      if (parcel.x - parcel.radius < playArea.x) {
        parcel.x = playArea.x + parcel.radius;
        parcel.vx = Math.abs(parcel.vx) * 0.5;
      } else if (parcel.x + parcel.radius > playArea.x + playArea.width) {
        parcel.x = playArea.x + playArea.width - parcel.radius;
        parcel.vx = -Math.abs(parcel.vx) * 0.5;
      }

      // Check if parcel reached a destination cistern
      for (const cistern of gameObjects.destinationCisterns) {
        if (circleIntersectsRect(parcel, cistern)) {
          cistern.fill = Math.min(cistern.target, cistern.fill + 0.04);
          gameState.parcelStats.delivered += 1;
          parcel.collected = false;
          parcel.lastPumpId = null;
          parcel.x = 192;
          parcel.y = 460;
          parcel.vx = 0;
          parcel.vy = 0;
          break;
        }
      }
    }
  }
}

function drawUndergroundWalls(playArea) {
  // Deep-crust cavern backdrop
  const bgGrad = ctx.createLinearGradient(0, playArea.y, 0, playArea.y + playArea.height);
  bgGrad.addColorStop(0, "#0e141f");
  bgGrad.addColorStop(0.55, "#111927");
  bgGrad.addColorStop(1, "#090f1a");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(playArea.x, playArea.y, playArea.width, playArea.height);

  // Subtle rock strata lines
  ctx.strokeStyle = "rgba(88, 166, 255, 0.06)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = playArea.y + 48; y < playArea.y + playArea.height; y += 48) {
    ctx.moveTo(playArea.x, y);
    ctx.lineTo(playArea.x + playArea.width, y);
  }
  ctx.stroke();

  // Left & right jagged underground rock walls
  ctx.fillStyle = "#1c2432";
  ctx.beginPath();
  ctx.moveTo(playArea.x, playArea.y);
  ctx.lineTo(playArea.x + 28, playArea.y + 80);
  ctx.lineTo(playArea.x + 16, playArea.y + 190);
  ctx.lineTo(playArea.x + 32, playArea.y + 310);
  ctx.lineTo(playArea.x + 20, playArea.y + playArea.height);
  ctx.lineTo(playArea.x, playArea.y + playArea.height);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(playArea.x + playArea.width, playArea.y);
  ctx.lineTo(playArea.x + playArea.width - 26, playArea.y + 95);
  ctx.lineTo(playArea.x + playArea.width - 14, playArea.y + 215);
  ctx.lineTo(playArea.x + playArea.width - 30, playArea.y + 335);
  ctx.lineTo(playArea.x + playArea.width - 18, playArea.y + playArea.height);
  ctx.lineTo(playArea.x + playArea.width, playArea.y + playArea.height);
  ctx.closePath();
  ctx.fill();

  // Glowing cobalt ore veins embedded in rock
  for (const vein of environment.cobaltVeins) {
    const glow = ctx.createRadialGradient(vein.x, vein.y, 1, vein.x, vein.y, vein.r * 1.8);
    glow.addColorStop(0, "rgba(56, 189, 248, 0.9)");
    glow.addColorStop(0.5, "rgba(37, 99, 235, 0.45)");
    glow.addColorStop(1, "rgba(37, 99, 235, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(vein.x, vein.y, vein.r * 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(vein.x, vein.y, vein.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawUpperCisterns() {
  for (const cistern of environment.cisterns) {
    // Support brackets
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cistern.x + 16, cistern.y - 16);
    ctx.lineTo(cistern.x + 16, cistern.y);
    ctx.moveTo(cistern.x + cistern.width - 16, cistern.y - 16);
    ctx.lineTo(cistern.x + cistern.width - 16, cistern.y);
    ctx.stroke();

    // Tank body
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(cistern.x, cistern.y, cistern.width, cistern.height);

    // Water level inside cistern
    const waterH = (cistern.height - 8) * cistern.fillRatio;
    const waterY = cistern.y + cistern.height - 4 - waterH;
    ctx.fillStyle = "rgba(14, 165, 233, 0.55)";
    ctx.fillRect(cistern.x + 4, waterY, cistern.width - 8, waterH);

    // Tank frame
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.strokeRect(cistern.x, cistern.y, cistern.width, cistern.height);

    // Downward supply pipe
    const pipeX = cistern.x + cistern.width / 2 - 4;
    ctx.fillStyle = "#334155";
    ctx.fillRect(pipeX, cistern.y + cistern.height, 8, 36);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1;
    ctx.strokeRect(pipeX, cistern.y + cistern.height, 8, 36);
  }
}

function drawMetallicStructures(playArea) {
  // Vertical steel girders & cross-bracing
  const girderXs = [320, 628];
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;

  for (const gx of girderXs) {
    ctx.beginPath();
    ctx.moveTo(gx, playArea.y);
    ctx.lineTo(gx, playArea.y + playArea.height);
    ctx.stroke();

    // Lattice rungs
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let y = playArea.y + 20; y < playArea.y + playArea.height - 20; y += 28) {
      ctx.moveTo(gx - 8, y);
      ctx.lineTo(gx + 8, y + 14);
      ctx.moveTo(gx + 8, y);
      ctx.lineTo(gx - 8, y + 14);
    }
    ctx.stroke();
    ctx.lineWidth = 4;
  }
}

function drawMiningPlatforms(playArea) {
  for (const plat of environment.platforms) {
    // Support struts
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(plat.x + 14, plat.y + plat.height);
    ctx.lineTo(plat.x + 14, playArea.y + playArea.height);
    ctx.moveTo(plat.x + plat.width - 14, plat.y + plat.height);
    ctx.lineTo(plat.x + plat.width - 14, playArea.y + playArea.height);
    ctx.stroke();

    // Platform deck
    ctx.fillStyle = "#334155";
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    // Top hazard/metallic trim
    ctx.fillStyle = "#64748b";
    ctx.fillRect(plat.x, plat.y, plat.width, 3);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
  }
}

function drawWaterChambers() {
  for (const chamber of environment.waterChambers) {
    const waterGrad = ctx.createLinearGradient(0, chamber.y, 0, chamber.y + chamber.height);
    waterGrad.addColorStop(0, "rgba(14, 165, 233, 0.45)");
    waterGrad.addColorStop(1, "rgba(3, 105, 161, 0.72)");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(chamber.x, chamber.y, chamber.width, chamber.height);

    // Water surface highlight
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(chamber.x, chamber.y);
    ctx.lineTo(chamber.x + chamber.width, chamber.y);
    ctx.stroke();
  }
}

function drawConnections() {
  for (const conn of gameObjects.connections) {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(conn.from.x, conn.from.y);
    ctx.lineTo(conn.to.x, conn.to.y);
    ctx.stroke();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(conn.from.x, conn.from.y - 2);
    ctx.lineTo(conn.to.x, conn.to.y - 2);
    ctx.stroke();
  }
}

function drawScrewPumps() {
  for (let i = 0; i < gameObjects.screwPumps.length; i++) {
    const pump = gameObjects.screwPumps[i];
    const isSelected = i === gameState.selectedPumpIndex;

    ctx.save();
    ctx.translate(pump.x, pump.y);
    ctx.rotate(pump.angle);

    // Selection highlight
    if (isSelected) {
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        -pump.width / 2 - 4,
        -pump.height / 2 - 4,
        pump.width + 8,
        pump.height + 8
      );
    }

    // Outer housing
    ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
    ctx.strokeStyle = pump.active ? "#38bdf8" : "#64748b";
    ctx.lineWidth = 2;
    ctx.fillRect(-pump.width / 2, -pump.height / 2, pump.width, pump.height);
    ctx.strokeRect(-pump.width / 2, -pump.height / 2, pump.width, pump.height);

    // Central shaft
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-3, -pump.height / 2 + 4, 6, pump.height - 8);

    // Rotating Archimedes screw blades
    ctx.strokeStyle = pump.active ? "#7dd3fc" : "#475569";
    ctx.lineWidth = 2.5;
    const step = 16;
    const offset = (pump.spinPhase / (Math.PI * 2)) * step;
    ctx.beginPath();
    for (let y = -pump.height / 2 + 6 + offset; y < pump.height / 2 - 6; y += step) {
      ctx.moveTo(-pump.width / 2 + 3, y);
      ctx.lineTo(pump.width / 2 - 3, y + 8);
    }
    ctx.stroke();

    ctx.restore();
  }
}

function drawWaterParcels() {
  for (const parcel of gameObjects.waterParcels) {
    const glow = ctx.createRadialGradient(
      parcel.x,
      parcel.y,
      1,
      parcel.x,
      parcel.y,
      parcel.radius * 2
    );
    glow.addColorStop(0, "rgba(125, 211, 252, 0.95)");
    glow.addColorStop(0.6, "rgba(14, 165, 233, 0.65)");
    glow.addColorStop(1, "rgba(14, 165, 233, 0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(parcel.x, parcel.y, parcel.radius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(parcel.x, parcel.y, parcel.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(parcel.x - 2, parcel.y - 2, parcel.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSwitches() {
  for (const sw of gameObjects.switches) {
    // Faint dashed control wire to linked pump(s)
    if (sw.targetPumpIds) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = sw.isOn ? "rgba(74, 222, 128, 0.35)" : "rgba(248, 113, 113, 0.25)";
      ctx.lineWidth = 1.5;
      for (const pump of gameObjects.screwPumps) {
        if (sw.targetPumpIds.includes(pump.id)) {
          ctx.beginPath();
          ctx.moveTo(sw.x + sw.width / 2, sw.y + 12);
          ctx.lineTo(pump.x, pump.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Base pad
    ctx.fillStyle = "#334155";
    ctx.fillRect(sw.x, sw.y + 8, sw.width, 8);
    ctx.strokeStyle = sw.isOn ? "#22c55e" : "#64748b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sw.x, sw.y + 8, sw.width, 8);

    // Lever arm
    ctx.strokeStyle = sw.isOn ? "#22c55e" : "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sw.x + sw.width / 2, sw.y + 8);
    ctx.lineTo(sw.x + (sw.isOn ? sw.width - 4 : 4), sw.y);
    ctx.stroke();

    // Indicator light (with glow when active)
    if (sw.isOn) {
      ctx.fillStyle = "rgba(74, 222, 128, 0.35)";
      ctx.beginPath();
      ctx.arc(sw.x + sw.width / 2, sw.y + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = sw.isOn ? "#4ade80" : "#f87171";
    ctx.beginPath();
    ctx.arc(sw.x + sw.width / 2, sw.y + 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Clear ON/OFF or EMP LOCKED label
    const isLocked = sw.lockedTimer && sw.lockedTimer > 0;
    if (isLocked) {
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2;
      ctx.strokeRect(sw.x - 4, sw.y - 4, sw.width + 8, sw.height + 8);
    }

    ctx.fillStyle = isLocked ? "#c084fc" : sw.isOn ? "#4ade80" : "#f87171";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(
      isLocked
        ? `EMP ${sw.lockedTimer.toFixed(1)}s`
        : `${sw.label}: ${sw.isOn ? "ON" : "OFF"}`,
      sw.x + sw.width / 2,
      sw.y - 3
    );
  }
}

function drawObstacles() {
  for (const obs of gameObjects.obstacles) {
    if (obs.type === "rock") {
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.height);
      ctx.lineTo(obs.x + 8, obs.y + 6);
      ctx.lineTo(obs.x + obs.width * 0.55, obs.y);
      ctx.lineTo(obs.x + obs.width, obs.y + 14);
      ctx.lineTo(obs.x + obs.width - 4, obs.y + obs.height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      // Metallic hazard gate
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    }
  }
}

function drawDestinationCisterns() {
  for (const cistern of gameObjects.destinationCisterns) {
    const pct = Math.round(cistern.fill * 100);
    ctx.fillStyle = "#e6edf3";
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${pct}%`, cistern.x + cistern.width / 2, cistern.y + cistern.height / 2);
  }
}

function drawLevelGuide(playArea) {
  const { delivered } = gameState.parcelStats;
  const { level, goalDelivered, empEnabled } = gameState.levelConfig;

  let message = "";
  let accent = "#38bdf8";

  if (level === 1) {
    message =
      "LEVEL 1: Use [A/D] or [←/→] (or Mouse Wheel) to rotate pumps. [Tab] switches nodes, [Click] toggles switches.";
    if (delivered >= goalDelivered) {
      message = `LEVEL 1 COMPLETE! Delivered ${delivered}/${goalDelivered}. Press [L] to advance to Level 2.`;
      accent = "#4ade80";
    } else if (delivered > 0) {
      message = `LEVEL 1: Delivering water to the upper cistern (${delivered}/${goalDelivered}) — adjust pump angles if needed.`;
      accent = "#7dd3fc";
    }
  } else {
    const empLeft = Math.max(0, gameState.empSystem.interval - gameState.empSystem.timer).toFixed(1);
    message = empEnabled
      ? `LEVEL 2: 4-Node Network (${delivered}/${goalDelivered}) | Next EMP: ${empLeft}s | Watch for magnetic tremors!`
      : `LEVEL 2: 4-Node Network (${delivered}/${goalDelivered})`;
    accent = "#f59e0b";
    if (delivered >= goalDelivered) {
      message = `LEVEL 2 COMPLETE! Deep-crust network stabilized (${delivered}/${goalDelivered}). Press [L] to replay Level 1.`;
      accent = "#4ade80";
    }
  }

  const boxW = 760;
  const boxH = 28;
  const boxX = playArea.x + (playArea.width - boxW) / 2;
  const boxY = playArea.y + 8;

  ctx.fillStyle = "rgba(13, 17, 23, 0.85)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = accent;
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(message, playArea.x + playArea.width / 2, boxY + boxH / 2);
}

function drawEndScreen(playArea) {
  const { screen } = gameState;
  if (screen === "playing") return;

  const { level, goalDelivered } = gameState.levelConfig;
  let title = "COBALT 2 — DEEP CRUST MINE";
  let subtitle = "Rotate Archimedes screw-pumps and toggle switches to deliver water parcels.";
  let action = "Click or Press [Enter] to Start";
  let accent = "#38bdf8";

  if (screen === "transition") {
    title = "LEVEL 1 COMPLETE!";
    subtitle = `Delivered ${gameState.parcelStats.delivered}/${goalDelivered} parcels. Next: 4-Node Network with EMP & Tremors.`;
    action = "Click or Press [Enter] for Level 2";
    accent = "#4ade80";
  } else if (screen === "victory") {
    title = "VICTORY — ALL LEVELS COMPLETE!";
    subtitle = "Deep-crust cobalt mine water network stabilized.";
    action = "Click or Press [Enter] to Play Again";
    accent = "#4ade80";
  } else if (screen === "lost") {
    title = `LEVEL ${level} FAILED`;
    subtitle = "Time expired before the required water parcels were delivered.";
    action = "Click or Press [Enter] to Retry";
    accent = "#ef4444";
  }

  const boxW = 520;
  const boxH = 160;
  const boxX = playArea.x + (playArea.width - boxW) / 2;
  const boxY = playArea.y + (playArea.height - boxH) / 2;

  ctx.fillStyle = "rgba(13, 17, 23, 0.93)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = accent;
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, playArea.x + playArea.width / 2, boxY + 44);

  ctx.fillStyle = "#e6edf3";
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.fillText(subtitle, playArea.x + playArea.width / 2, boxY + 84);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText(action, playArea.x + playArea.width / 2, boxY + 124);
}

function render() {
  const { width, height, playArea } = gameState;

  ctx.clearRect(0, 0, width, height);

  // Outer frame background
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, width, height);

  // Top HUD bar
  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, 0, width, 44);
  ctx.strokeStyle = "#30363d";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.lineTo(width, 44);
  ctx.stroke();

  const { level, goalDelivered, empEnabled } = gameState.levelConfig;
  const { delivered } = gameState.parcelStats;
  const remaining = Math.max(0, goalDelivered - delivered);
  const progress = Math.min(1, delivered / goalDelivered);

  // Current level & level progress bar
  ctx.fillStyle = "#e6edf3";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`LVL ${level}`, 20, 22);

  const barX = 72;
  const barY = 16;
  const barW = 76;
  const barH = 12;
  ctx.fillStyle = "#21262d";
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = progress >= 1 ? "#4ade80" : "#38bdf8";
  ctx.fillRect(barX, barY, barW * progress, barH);
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  // Active pump status
  const selPump = gameObjects.screwPumps[gameState.selectedPumpIndex];
  if (selPump) {
    const deg = Math.round((selPump.angle * 180) / Math.PI);
    ctx.fillStyle = selPump.active ? "#4ade80" : "#94a3b8";
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText(
      `Pump: ${selPump.id} (${selPump.state.toUpperCase()}, ${deg}°)`,
      164,
      22
    );
  }

  // Switch lock status
  const lockedSwitches = gameObjects.switches.filter(
    (sw) => sw.lockedTimer && sw.lockedTimer > 0
  );
  ctx.fillStyle = lockedSwitches.length > 0 ? "#c084fc" : "#4ade80";
  ctx.font = "500 12px system-ui, sans-serif";
  const lockText =
    lockedSwitches.length > 0
      ? `Locked: ${lockedSwitches.map((s) => `${s.label} (${s.lockedTimer.toFixed(1)}s)`).join(", ")}`
      : "Switches: OK";
  ctx.fillText(lockText, 385, 22);

  // Delivered, Remaining, EMP countdown & Tremor status
  const empLeft = Math.max(0, gameState.empSystem.interval - gameState.empSystem.timer);
  const empText = empEnabled
    ? ` | EMP: ${empLeft <= 2.5 ? "⚠ " : ""}${empLeft.toFixed(1)}s`
    : "";
  const tremorPhase = gameState.tremorSystem.phase;
  const tremorText =
    tremorPhase === "warning"
      ? " | ⚠ TREMOR"
      : tremorPhase === "active"
        ? " | ⚡ TREMOR"
        : "";

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(
    `Delivered: ${delivered} | Remaining: ${remaining}${empText}${tremorText}`,
    width - 102,
    22
  );

  // Instant Restart button
  const btn = gameState.restartButton;
  ctx.fillStyle = "#21262d";
  ctx.fillRect(btn.x, btn.y, btn.width, btn.height);
  ctx.strokeStyle = "#58a6ff";
  ctx.lineWidth = 1;
  ctx.strokeRect(btn.x, btn.y, btn.width, btn.height);
  ctx.fillStyle = "#e6edf3";
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Restart", btn.x + btn.width / 2, btn.y + btn.height / 2);

  // Deep-crust cobalt mine environment
  ctx.save();
  ctx.translate(gameState.tremorSystem.shakeX, gameState.tremorSystem.shakeY);
  drawUndergroundWalls(playArea);
  drawMetallicStructures(playArea);
  drawUpperCisterns();
  drawMiningPlatforms(playArea);
  drawWaterChambers();

  // Game objects & sprites
  drawConnections();
  drawObstacles();
  drawSwitches();
  drawScrewPumps();
  drawWaterParcels();
  drawDestinationCisterns();
  ctx.restore();
  drawLevelGuide(playArea);

  // Magnetic ore tremor warning / active indicator
  if (gameState.tremorSystem.phase !== "idle") {
    const isWarning = gameState.tremorSystem.phase === "warning";
    ctx.fillStyle = isWarning ? "#f59e0b" : "#ef4444";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      isWarning
        ? "⚠ MAGNETIC ORE TREMOR INCOMING"
        : "⚡ MAGNETIC TREMOR ACTIVE — READJUST PUMPS!",
      playArea.x + playArea.width / 2,
      playArea.y + playArea.height - 16
    );
  }

  // EMP pulse flash overlay
  if (gameState.empSystem.pulseFlash > 0) {
    ctx.fillStyle = `rgba(192, 132, 252, ${gameState.empSystem.pulseFlash * 0.22})`;
    ctx.fillRect(playArea.x, playArea.y, playArea.width, playArea.height);
  }

  drawEndScreen(playArea);

  // Play area border
  ctx.strokeStyle = "#58a6ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(playArea.x, playArea.y, playArea.width, playArea.height);
}

function gameLoop(timestamp) {
  if (!gameState.running) return;

  const deltaTime = (timestamp - gameState.lastTime) / 1000;
  gameState.lastTime = timestamp;

  update(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}

function init() {
  gameState.lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

init();
