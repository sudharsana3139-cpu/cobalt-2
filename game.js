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

const gameState = {
  width: canvas.width,
  height: canvas.height,
  playArea: {
    x: 24,
    y: 56,
    width: canvas.width - 48,
    height: canvas.height - 80,
  },
  lastTime: 0,
  running: true,
  keys: new Set(),
};

window.addEventListener("keydown", (event) => {
  gameState.keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  gameState.keys.delete(event.code);
});

function update(deltaTime) {
  // Game logic updates will go here
  void deltaTime;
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

  ctx.fillStyle = "#e6edf3";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("COBALT 2 — DEEP CRUST MINE", 24, 22);

  // Deep-crust cobalt mine environment
  drawUndergroundWalls(playArea);
  drawMetallicStructures(playArea);
  drawUpperCisterns();
  drawMiningPlatforms(playArea);
  drawWaterChambers();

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
