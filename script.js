// Get the HTML elements we need.
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlaySymbol = document.getElementById('overlaySymbol');
const overlayEyebrow = document.getElementById('overlayEyebrow');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const restartButton = document.getElementById('restartButton');

// Board settings: 20 rows and 20 columns.
const tileSize = 25;
const tileCount = 20;

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameTimer;
let gameRunning = false;
let gamePaused = false;
let bestScore = Number(localStorage.getItem('nibblesBest')) || 0;

bestElement.textContent = bestScore;

// Start a new game and reset the board.
function startGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];

  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreElement.textContent = score;
  gameRunning = true;
  gamePaused = false;

  createFood();
  overlay.classList.add('hidden');
  pauseButton.disabled = false;
  pauseButton.innerHTML = 'Ⅱ <span>Pause</span>';
  clearInterval(gameTimer);
  gameTimer = setInterval(updateGame, 120);
  drawGame();
}

// Put food in a random empty square.
function createFood() {
  let newFood;
  let foodOnSnake;

  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
    foodOnSnake = snake.some(part => part.x === newFood.x && part.y === newFood.y);
  } while (foodOnSnake);

  food = newFood;
}

// Move the snake and check what it hits.
function updateGame() {
  direction = nextDirection;

  const newHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Check whether the snake hits a wall.
  if (newHead.x < 0 || newHead.x >= tileCount || newHead.y < 0 || newHead.y >= tileCount) {
    endGame();
    return;
  }

  // Check whether the snake hits its own body.
  const hitItself = snake.some(part => part.x === newHead.x && part.y === newHead.y);
  if (hitItself) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  // If the snake eats food, increase the score and keep its new length.
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    scoreElement.textContent = score;

    if (score > bestScore) {
      bestScore = score;
      bestElement.textContent = bestScore;
      localStorage.setItem('nibblesBest', bestScore);
    }

    createFood();
  } else {
    // Otherwise remove the last body part to keep the same length.
    snake.pop();
  }

  drawGame();
}

// Draw the board, snake and food.
function drawGame() {
  ctx.fillStyle = '#111a14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw a subtle grid.
  ctx.strokeStyle = '#1b281e';
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tileSize, 0);
    ctx.lineTo(i * tileSize, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * tileSize);
    ctx.lineTo(canvas.width, i * tileSize);
    ctx.stroke();
  }

  // Draw the food as a small glowing apple-like circle.
  ctx.fillStyle = '#ff7968';
  ctx.shadowColor = '#ff7968';
  ctx.shadowBlur = 13;
  ctx.beginPath();
  ctx.arc(food.x * tileSize + tileSize / 2, food.y * tileSize + tileSize / 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Draw every part of the snake. The head is a brighter green.
  snake.forEach((part, index) => {
    const padding = 2;
    ctx.fillStyle = index === 0 ? '#c5ff83' : '#80cf4d';
    ctx.shadowColor = index === 0 ? '#a8ed62' : 'transparent';
    ctx.shadowBlur = index === 0 ? 9 : 0;
    ctx.beginPath();
    ctx.roundRect(
      part.x * tileSize + padding,
      part.y * tileSize + padding,
      tileSize - padding * 2,
      tileSize - padding * 2,
      6
    );
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  // Add two small eyes to the snake's head.
  const head = snake[0];
  ctx.fillStyle = '#20331b';
  const eyeOffsetX = direction.x === 0 ? 6 : (direction.x > 0 ? 16 : 7);
  const eyeOffsetY = direction.y === 0 ? 6 : (direction.y > 0 ? 16 : 7);
  if (direction.x === 0) {
    ctx.fillRect(head.x * tileSize + 7, head.y * tileSize + eyeOffsetY, 3, 3);
    ctx.fillRect(head.x * tileSize + 15, head.y * tileSize + eyeOffsetY, 3, 3);
  } else {
    ctx.fillRect(head.x * tileSize + eyeOffsetX, head.y * tileSize + 7, 3, 3);
    ctx.fillRect(head.x * tileSize + eyeOffsetX, head.y * tileSize + 15, 3, 3);
  }
}

// Stop the game and show the game-over message.
function endGame() {
  clearInterval(gameTimer);
  gameRunning = false;
  gamePaused = false;
  pauseButton.disabled = true;

  overlaySymbol.textContent = '×';
  overlayEyebrow.textContent = 'GAME OVER';
  overlayTitle.textContent = 'Nice try!';
  overlayText.textContent = `You scored ${score} points. Want another round?`;
  startButton.textContent = 'Play again →';
  overlay.classList.remove('hidden');
}

// Pause or continue the game.
function togglePause() {
  if (!gameRunning) return;

  if (gamePaused) {
    gamePaused = false;
    gameTimer = setInterval(updateGame, 120);
    pauseButton.innerHTML = 'Ⅱ <span>Pause</span>';
    overlay.classList.add('hidden');
  } else {
    gamePaused = true;
    clearInterval(gameTimer);
    pauseButton.innerHTML = '▶ <span>Resume</span>';
    overlaySymbol.textContent = 'Ⅱ';
    overlayEyebrow.textContent = 'TAKE A BREATHER';
    overlayTitle.textContent = 'Game paused';
    overlayText.textContent = 'Your snake is waiting. Resume when you are ready.';
    startButton.textContent = 'Resume game →';
    overlay.classList.remove('hidden');
  }
}

// Change direction when the player presses a key.
function changeDirection(event) {
  const key = event.key.toLowerCase();
  const directions = {
    arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 }
  };

  const newDirection = directions[key];
  if (!newDirection) return;

  // Stop arrow keys from scrolling the page.
  event.preventDefault();

  // Do not allow the snake to turn directly backwards.
  if (newDirection.x === -direction.x && newDirection.y === -direction.y) return;
  nextDirection = newDirection;
}

startButton.addEventListener('click', () => {
  if (gamePaused) {
    togglePause();
  } else {
    startGame();
    startButton.textContent = 'Start game →';
  }
});
pauseButton.addEventListener('click', togglePause);
restartButton.addEventListener('click', startGame);
document.addEventListener('keydown', changeDirection);

// Show the empty board behind the start screen.
snake = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];
food = { x: 14, y: 10 };
direction = { x: 1, y: 0 };
drawGame();
