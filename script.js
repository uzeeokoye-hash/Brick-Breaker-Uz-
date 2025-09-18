// Game elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI elements
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const helpBtn = document.getElementById('helpBtn');
const soundBtn = document.getElementById('soundBtn');
const restartBtn = document.getElementById('restartBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const gameOverDiv = document.getElementById('gameOver');
const instructionsDiv = document.getElementById('instructions');

// Info panels
const levelElement = document.getElementById('level');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('finalScore');

// Audio elements
const backgroundMusic = document.getElementById('backgroundMusic');
const brickHitSound = document.getElementById('brickHitSound');
const paddleHitSound = document.getElementById('paddleHitSound');
const wallHitSound = document.getElementById('wallHitSound');
const gameOverSound = document.getElementById('gameOverSound');
const levelUpSound = document.getElementById('levelUpSound');

// Game variables
let gameRunning = false;
let gamePaused = false;
let score = 0;
let lives = 3;
let level = 1;
let soundEnabled = true;

// Paddle properties
const paddleHeight = 15;
const paddleWidth = 100;
let paddleX = (canvas.width - paddleWidth) / 2;
let paddleSpeed = 8;
let paddleMoveLeft = false;
let paddleMoveRight = false;

// Ball properties
const ballRadius = 10;
let ballX = canvas.width / 2;
let ballY = canvas.height - 30;
let baseBallSpeed = 3; // Reduced base speed for level 1
let ballSpeedX = baseBallSpeed;
let ballSpeedY = -baseBallSpeed;

// Brick properties
const brickRowCount = 5;
const brickColumnCount = 8;
const brickWidth = 50;
const brickHeight = 20;
const brickPadding = 5;
const brickOffsetTop = 50;
const brickOffsetLeft = 30;
const bricks = [];

// Colors
const paddleColor = '#4ecdc4';
const ballColor = '#ff6b6b';
const brickColors = ['#ff9a8b', '#ff6b6b', '#ff4d4d', '#c53d3d', '#8b0000'];

// Initialize bricks
for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1, color: brickColors[r] };
    }
}

// Event listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetGame);
helpBtn.addEventListener('click', toggleInstructions);
soundBtn.addEventListener('click', toggleSound);
restartBtn.addEventListener('click', restartGame);

// Mouse movement
canvas.addEventListener('mousemove', (e) => {
    if (!gameRunning || gamePaused) return;
    
    const relativeX = e.clientX - canvas.getBoundingClientRect().left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
        
        // Keep paddle within canvas
        if (paddleX < 0) {
            paddleX = 0;
        } else if (paddleX + paddleWidth > canvas.width) {
            paddleX = canvas.width - paddleWidth;
        }
    }
});

// Touch movement
canvas.addEventListener('touchmove', (e) => {
    if (!gameRunning || gamePaused) return;
    e.preventDefault();
    
    const relativeX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
        
        // Keep paddle within canvas
        if (paddleX < 0) {
            paddleX = 0;
        } else if (paddleX + paddleWidth > canvas.width) {
            paddleX = canvas.width - paddleWidth;
        }
    }
});

// Mobile button controls
leftBtn.addEventListener('touchstart', () => {
    paddleMoveLeft = true;
});

leftBtn.addEventListener('touchend', () => {
    paddleMoveLeft = false;
});

rightBtn.addEventListener('touchstart', () => {
    paddleMoveRight = true;
});

rightBtn.addEventListener('touchend', () => {
    paddleMoveRight = false;
});

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'Left') {
        paddleMoveLeft = true;
    } else if (e.key === 'ArrowRight' || e.key === 'Right') {
        paddleMoveRight = true;
    } else if (e.key === ' ') {
        if (!gameRunning) {
            startGame();
        } else {
            togglePause();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'Left') {
        paddleMoveLeft = false;
    } else if (e.key === 'ArrowRight' || e.key === 'Right') {
        paddleMoveRight = false;
    }
});

// Game functions
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        startBtn.textContent = "Restart";
        
        // Start background music if sound is enabled
        if (soundEnabled) {
            backgroundMusic.play().catch(error => {
                console.log("Audio play failed:", error);
            });
        }
        
        gameLoop();
    }
}

function togglePause() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? "Resume" : "Pause";
        
        // Pause or play background music
        if (soundEnabled) {
            if (gamePaused) {
                backgroundMusic.pause();
            } else {
                backgroundMusic.play().catch(error => {
                    console.log("Audio play failed:", error);
                });
            }
        }
        
        if (!gamePaused) {
            gameLoop();
        }
    }
}

function resetGame() {
    score = 0;
    lives = 3;
    level = 1;
    resetBallAndPaddle();
    resetBricks();
    updateInfoPanel();
    gameOverDiv.style.display = 'none';
    startBtn.textContent = "Start Game";
    pauseBtn.textContent = "Pause";
    
    // Stop background music
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
}

function restartGame() {
    resetGame();
    startGame();
}

function toggleInstructions() {
    instructionsDiv.style.display = instructionsDiv.style.display === 'none' ? 'block' : 'none';
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    
    if (soundEnabled && gameRunning && !gamePaused) {
        backgroundMusic.play().catch(error => {
            console.log("Audio play failed:", error);
        });
    } else {
        backgroundMusic.pause();
    }
}

function resetBallAndPaddle() {
    ballX = canvas.width / 2;
    ballY = canvas.height - 30;
    // Reset to base speed for level 1
    ballSpeedX = baseBallSpeed;
    ballSpeedY = -baseBallSpeed;
    paddleX = (canvas.width - paddleWidth) / 2;
}

function resetBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r].status = 1;
        }
    }
}

function updateInfoPanel() {
    levelElement.textContent = level;
    scoreElement.textContent = score;
    livesElement.textContent = lives;
}

function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight, 10);
    ctx.fillStyle = paddleColor;
    ctx.fill();
    ctx.closePath();
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = ballColor;
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
                const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;
                
                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
                ctx.fillStyle = bricks[c][r].color;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                if (
                    ballX > brick.x &&
                    ballX < brick.x + brickWidth &&
                    ballY > brick.y &&
                    ballY < brick.y + brickHeight
                ) {
                    ballSpeedY = -ballSpeedY;
                    brick.status = 0;
                    score += 10;
                    updateInfoPanel();
                    
                    // Play brick hit sound
                    if (soundEnabled) {
                        brickHitSound.currentTime = 0;
                        brickHitSound.play().catch(error => {
                            console.log("Audio play failed:", error);
                        });
                    }
                    
                    // Check if all bricks are broken
                    if (checkAllBricksBroken()) {
                        levelUp();
                    }
                }
            }
        }
    }
}

function checkAllBricksBroken() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                return false;
            }
        }
    }
    return true;
}

function levelUp() {
    level++;
    resetBallAndPaddle();
    resetBricks();
    
    // Increase ball speed for higher difficulty (10% per level)
    const speedMultiplier = 1 + (level * 0.1);
    ballSpeedX = baseBallSpeed * speedMultiplier;
    ballSpeedY = -baseBallSpeed * speedMultiplier;
    
    updateInfoPanel();
    
    // Play level up sound
    if (soundEnabled) {
        levelUpSound.currentTime = 0;
        levelUpSound.play().catch(error => {
            console.log("Audio play failed:", error);
        });
    }
}

function movePaddle() {
    if (paddleMoveLeft) {
        paddleX -= paddleSpeed;
        if (paddleX < 0) {
            paddleX = 0;
        }
    }
    
    if (paddleMoveRight) {
        paddleX += paddleSpeed;
        if (paddleX + paddleWidth > canvas.width) {
            paddleX = canvas.width - paddleWidth;
        }
    }
}

function moveBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;
    
    // Wall collision (right/left)
    if (ballX + ballRadius > canvas.width || ballX - ballRadius < 0) {
        ballSpeedX = -ballSpeedX;
        
        // Play wall hit sound
        if (soundEnabled) {
            wallHitSound.currentTime = 0;
            wallHitSound.play().catch(error => {
                console.log("Audio play failed:", error);
            });
        }
    }
    
    // Wall collision (top)
    if (ballY - ballRadius < 0) {
        ballSpeedY = -ballSpeedY;
        
        // Play wall hit sound
        if (soundEnabled) {
            wallHitSound.currentTime = 0;
            wallHitSound.play().catch(error => {
                console.log("Audio play failed:", error);
            });
        }
    }
    
    // Paddle collision
    if (
        ballY + ballRadius > canvas.height - paddleHeight &&
        ballX > paddleX &&
        ballX < paddleX + paddleWidth
    ) {
        ballSpeedY = -ballSpeedY;
        
        // Play paddle hit sound
        if (soundEnabled) {
            paddleHitSound.currentTime = 0;
            paddleHitSound.play().catch(error => {
                console.log("Audio play failed:", error);
            });
        }
        
        // Add some angle based on where the ball hits the paddle
        const hitPosition = (ballX - paddleX) / paddleWidth;
        ballSpeedX = 6 * (hitPosition - 0.5); // Reduced from 8 to 6 for better control
    }
    
    // Bottom collision - lose a life
    if (ballY + ballRadius > canvas.height) {
        lives--;
        updateInfoPanel();
        
        if (lives <= 0) {
            gameOver();
            return;
        }
        
        resetBallAndPaddle();
    }
}

function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverDiv.style.display = 'block';
    
    // Play game over sound
    if (soundEnabled) {
        gameOverSound.currentTime = 0;
        gameOverSound.play().catch(error => {
            console.log("Audio play failed:", error);
        });
        
        // Stop background music
        backgroundMusic.pause();
    }
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw game elements
    drawBricks();
    drawPaddle();
    drawBall();
    
    // Draw center line on paddle for visual reference
    ctx.beginPath();
    ctx.moveTo(paddleX + paddleWidth / 2, canvas.height - paddleHeight);
    ctx.lineTo(paddleX + paddleWidth / 2, canvas.height);
    ctx.strokeStyle = 'white';
    ctx.stroke();
    ctx.closePath();
    
    // Draw collision detection
    collisionDetection();
    
    if (gameRunning && !gamePaused) {
        movePaddle();
        moveBall();
    }
    
    if (gamePaused) {
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    draw();
    if (gameRunning && !gamePaused) {
        requestAnimationFrame(gameLoop);
    }
}

// Initialize the game
resetGame();
draw();

