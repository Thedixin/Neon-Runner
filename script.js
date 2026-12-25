const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverScreen = document.getElementById('game-over');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('final-score');

let gameRunning = false;
let score = 0;
let animationId;

// Player object
const player = {
    x: 50,
    y: 400,
    width: 30,
    height: 30,
    dy: 0,
    jumpPower: -12,
    gravity: 0.6,
    grounded: false,
    color: '#0ff'
};

// Obstacles array
let obstacles = [];
let frameCount = 0;

function spawnObstacle() {
    const height = Math.random() * 40 + 20;
    obstacles.push({
        x: canvas.width,
        y: 500 - height,
        width: 20,
        height: height,
        speed: 5 + (score / 500) // Speed increases with score
    });
}

function update() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update player physics
    player.dy += player.gravity;
    player.y += player.dy;

    // Ground collision
    if (player.y + player.height > 500) {
        player.y = 500 - player.height;
        player.dy = 0;
        player.grounded = true;
    } else {
        player.grounded = false;
    }

    // Draw player
    ctx.fillStyle = player.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;

    // Handle obstacles
    frameCount++;
    if (frameCount % 100 === 0 || (score > 500 && frameCount % 70 === 0)) {
        spawnObstacle();
    }

    obstacles.forEach((obs, index) => {
        obs.x -= obs.speed;
        ctx.fillStyle = '#f0f';
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Collision detection
        if (
            player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y
        ) {
            endGame();
        }

        // Remove off-screen obstacles
        if (obs.x + obs.width < 0) {
            obstacles.splice(index, 1);
            score += 10;
            scoreDisplay.textContent = `Score: ${score}`;
        }
    });

    animationId = requestAnimationFrame(update);
}

function jump() {
    if (player.grounded) {
        player.dy = player.jumpPower;
        player.grounded = false;
    }
}

function startGame() {
    gameRunning = true;
    score = 0;
    frameCount = 0;
    obstacles = [];
    player.y = 400;
    player.dy = 0;
    scoreDisplay.textContent = 'Score: 0';
    gameOverScreen.classList.add('hidden');
    startBtn.classList.add('hidden');
    update();
}

function endGame() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

// Event Listeners
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (gameRunning) jump();
    }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);