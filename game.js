const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gameState = {
  width: canvas.width,
  height: canvas.height,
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
  ctx.clearRect(0, 0, gameState.width, gameState.height);

  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, 0, gameState.width, gameState.height);

  ctx.fillStyle = "#58a6ff";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Cobalt 2 — Canvas Initialized", gameState.width / 2, gameState.height / 2);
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
