const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("best-score");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const startButton = document.getElementById("start-button");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const speed = 150;

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore = Number(localStorage.getItem("snake-best") || 0);
let timerId = null;
let running = false;

bestScoreElement.textContent = bestScore;

function resetGame() {
  snake = [
    { x: 12, y: 10 },
    { x: 11, y: 10 },
    { x: 10, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreElement.textContent = score;
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
}

function startGame() {
  if (timerId) clearInterval(timerId);
  resetGame();
  running = true;
  overlay.classList.add("hidden");
  timerId = setInterval(update, speed);
}

function endGame() {
  running = false;
  clearInterval(timerId);
  timerId = null;

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snake-best", bestScore);
    bestScoreElement.textContent = bestScore;
  }

  overlayTitle.textContent = `Game Over — ${score}`;
  startButton.textContent = "Play Again";
  overlay.classList.remove("hidden");
}

function update() {
  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  const hitWall =
    newHead.x < 0 ||
    newHead.x >= tileCount ||
    newHead.y < 0 ||
    newHead.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    scoreElement.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = "#101912";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(180, 220, 194, 0.055)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i += 1) {
    const position = i * gridSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }

  ctx.fillStyle = "#ff6b6b";
  ctx.beginPath();
  ctx.arc(
    food.x * gridSize + gridSize / 2,
    food.y * gridSize + gridSize / 2,
    gridSize * 0.36,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#9af0ad" : "#77dc90";
    ctx.beginPath();
    ctx.roundRect(
      segment.x * gridSize + 2,
      segment.y * gridSize + 2,
      gridSize - 4,
      gridSize - 4,
      5,
    );
    ctx.fill();
  });
}

function setDirection(name) {
  if (!running) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const candidate = directions[name];

  if (candidate.x + direction.x !== 0 || candidate.y + direction.y !== 0) {
    nextDirection = candidate;
  }
}

document.addEventListener("keydown", (event) => {
  const keyDirections = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right",
  };

  if (event.key === " " && !running) {
    event.preventDefault();
    startGame();
  }

  const selectedDirection = keyDirections[event.key];
  if (selectedDirection) {
    event.preventDefault();
    setDirection(selectedDirection);
  }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => setDirection(button.dataset.direction));
});

startButton.addEventListener("click", startGame);
resetGame();
