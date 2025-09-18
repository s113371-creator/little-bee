
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let score = 0;
let lives = 3;
let gameOver = false;
let keys = {};

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 30,
    speed: 5,
    dx: 0
};

// Bullets
const bullets = [];
const bulletSpeed = 7;

// Enemies
const enemies = [];
const enemyRows = 4;
const enemyCols = 8;
const enemyWidth = 40;
const enemyHeight = 30;
const enemyPadding = 15;
const enemyOffsetTop = 50;
const enemyOffsetLeft = 60;
let enemyDirection = 1;
let enemySpeed = 0.5;

// Initialize Enemies
function createEnemies() {
    for (let c = 0; c < enemyCols; c++) {
        for (let r = 0; r < enemyRows; r++) {
            enemies.push({
                x: c * (enemyWidth + enemyPadding) + enemyOffsetLeft,
                y: r * (enemyHeight + enemyPadding) + enemyOffsetTop,
                width: enemyWidth,
                height: enemyHeight,
                alive: true
            });
        }
    }
}

// Event Listeners
document.addEventListener('keydown', (e) => keys[e.code] = true);
document.addEventListener('keyup', (e) => keys[e.code] = false);

function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 10,
        speed: bulletSpeed
    });
}

// --- Drawing Functions ---
function drawPlayer() {
    ctx.fillStyle = '#00ff00'; // Green player
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();
}

function drawBullets() {
    ctx.fillStyle = '#ffff00'; // Yellow bullets
    for (let i = 0; i < bullets.length; i++) {
        const bullet = bullets[i];
        bullet.y -= bullet.speed;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        // Remove bullet if it goes off-screen
        if (bullet.y < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }
}

function drawEnemies() {
    ctx.font = '30px Arial'; // Set font for emoji
    enemies.forEach(enemy => {
        if (enemy.alive) {
            ctx.fillText('🐝', enemy.x, enemy.y + enemy.height - 5); // Draw bee emoji
        }
    });
}

function drawUI() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px "Courier New"';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.fillText(`Lives: ${lives}`, canvas.width - 100, 30);
}

// --- Update Functions ---
function updatePlayer() {
    player.dx = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) {
        player.dx = -player.speed;
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        player.dx = player.speed;
    }
    if (keys['Space']) {
        // Simple debounce for shooting
        keys['Space'] = false; 
        shoot();
    }

    player.x += player.dx;

    // Wall detection
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

function updateEnemies() {
    let moveDown = false;
    for (const enemy of enemies) {
        if (enemy.alive) {
            enemy.x += enemySpeed * enemyDirection;
            if (enemy.x + enemy.width > canvas.width || enemy.x < 0) {
                moveDown = true;
            }
        }
    }

    if (moveDown) {
        enemyDirection *= -1;
        enemies.forEach(enemy => {
            enemy.y += enemyHeight / 2;
        });
    }
}

function checkCollisions() {
    // Bullet hits enemy
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (
                enemy.alive &&
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                enemy.alive = false;
                bullets.splice(i, 1);
                score += 10;
                break; // Move to next bullet
            }
        }
    }

    // Enemy hits player or bottom
    for (const enemy of enemies) {
        if (enemy.alive) {
            if (
                enemy.x < player.x + player.width &&
                enemy.x + enemy.width > player.x &&
                enemy.y < player.y + player.height &&
                enemy.y + enemy.height > player.y
            ) {
                resetLevel();
                break;
            }
            if (enemy.y + enemy.height > canvas.height) {
                 resetLevel();
                 break;
            }
        }
    }
}

function resetLevel() {
    lives--;
    if (lives <= 0) {
        gameOver = true;
    }
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;
    bullets.length = 0; // Clear bullets
}

function checkGameState() {
    const allEnemiesDead = enemies.every(e => !e.alive);
    if (allEnemiesDead) {
        ctx.fillStyle = '#fff';
        ctx.font = '40px "Courier New"';
        ctx.textAlign = 'center';
        ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2);
        gameOver = true;
    }

    if (gameOver && lives <= 0) {
        ctx.fillStyle = 'red';
        ctx.font = '40px "Courier New"';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
    }
}


// --- Main Game Loop ---
function gameLoop() {
    if (gameOver) {
        checkGameState(); // To show the final message
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    updateEnemies();
    
    drawPlayer();
    drawEnemies();
    drawBullets();
    drawUI();

    checkCollisions();
    checkGameState();

    requestAnimationFrame(gameLoop);
}

createEnemies();
gameLoop();
