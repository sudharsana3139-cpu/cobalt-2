const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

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
  ctx.fillText("COBALT 2", 24, 22);

  // Visible play area
  ctx.fillStyle = "#161b22";
  ctx.fillRect(playArea.x, playArea.y, playArea.width, playArea.height);

  // Subtle background grid inside play area
  ctx.strokeStyle = "#21262d";
  ctx.lineWidth = 1;
  const gridSize = 40;
  ctx.beginPath();
  for (let gx = playArea.x + gridSize; gx < playArea.x + playArea.width; gx += gridSize) {
    ctx.moveTo(gx, playArea.y);
    ctx.lineTo(gx, playArea.y + playArea.height);
  }
  for (let gy = playArea.y + gridSize; gy < playArea.y + playArea.height; gy += gridSize) {
    ctx.moveTo(playArea.x, gy);
    ctx.lineTo(playArea.x + playArea.width, gy);
  }
  ctx.stroke();

  // Play area border
  ctx.strokeStyle = "#58a6ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(playArea.x, playArea.y, playArea.width, playArea.height);

  // Center label
  ctx.fillStyle = "#8b949e";
  ctx.font = "500 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `Play Area (${playArea.width}×${playArea.height})`,
    playArea.x + playArea.width / 2,
    playArea.y + playArea.height / 2
  );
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
