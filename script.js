document.addEventListener('DOMContentLoaded', () => {
    // Game canvas setup
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');

    // Game constants
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    
    // Game variables
    let snake = [];
    let food = {};
    let dx = gridSize; // horizontal velocity
    let dy = 0; // vertical velocity
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let gameStarted = false;
    let gameOver = false;
    let gameSpeed = 150; // milliseconds between updates
    let gameLoop;

    // Initialize high score display
    highScoreElement.textContent = highScore;

    // Initialize game
    function initGame() {
        // Reset game state
        snake = [
            { x: 5 * gridSize, y: 10 * gridSize },
            { x: 4 * gridSize, y: 10 * gridSize },
            { x: 3 * gridSize, y: 10 * gridSize }
        ];
        score = 0;
        scoreElement.textContent = score;
        dx = gridSize;
        dy = 0;
        gameOver = false;
        
        // Generate initial food
        generateFood();
        
        // Clear any existing game loop
        if (gameLoop) clearInterval(gameLoop);
    }

    // Generate food at random position
    function generateFood() {
        // Generate random coordinates that are grid-aligned
        const x = Math.floor(Math.random() * tileCount) * gridSize;
        const y = Math.floor(Math.random() * tileCount) * gridSize;
        
        // Check if food spawns on snake body
        const isOnSnake = snake.some(segment => segment.x === x && segment.y === y);
        
        if (isOnSnake) {
            // If food spawns on snake, try again
            generateFood();
        } else {
            food = { x, y };
        }
    }

    // Draw everything on canvas
    function draw() {
        // Clear canvas
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (gameOver) {
            // Draw game over message
            ctx.fillStyle = 'white';
            ctx.font = '30px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 15);
            ctx.font = '20px Arial';
            ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
            return;
        }
        
        // Draw snake
        snake.forEach((segment, index) => {
            // Head is a different color
            if (index === 0) {
                ctx.fillStyle = '#4CAF50';
            } else {
                ctx.fillStyle = '#8BC34A';
            }
            ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
            
            // Draw a border around each segment
            ctx.strokeStyle = '#222';
            ctx.strokeRect(segment.x, segment.y, gridSize, gridSize);
        });
        
        // Draw food
        ctx.fillStyle = '#FF5252';
        ctx.fillRect(food.x, food.y, gridSize, gridSize);
        
        // Draw score
        scoreElement.textContent = score;
    }

    // Update game state
    function update() {
        if (gameOver) return;
        
        // Create new head based on current direction
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };
        
        // Check for collisions with walls
        if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
            endGame();
            return;
        }
        
        // Check for collisions with self
        for (let i = 0; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                endGame();
                return;
            }
        }
        
        // Add new head to beginning of snake array
        snake.unshift(head);
        
        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
            // Increase score
            score += 10;
            scoreElement.textContent = score;
            
            // Generate new food
            generateFood();
            
            // Increase game speed slightly
            if (gameSpeed > 50) {
                gameSpeed -= 2;
                clearInterval(gameLoop);
                gameLoop = setInterval(gameStep, gameSpeed);
            }
        } else {
            // Remove tail segment if no food was eaten
            snake.pop();
        }
    }

    // Game step function (called by interval)
    function gameStep() {
        update();
        draw();
    }

    // End game function
    function endGame() {
        gameOver = true;
        gameStarted = false;
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // Clear game loop
        clearInterval(gameLoop);
        
        // Draw final state
        draw();
    }

    // Start game function
    function startGame() {
        if (!gameStarted) {
            initGame();
            gameStarted = true;
            gameLoop = setInterval(gameStep, gameSpeed);
        }
    }

    // Event listeners for buttons
    startBtn.addEventListener('click', startGame);
    
    restartBtn.addEventListener('click', () => {
        initGame();
        gameStarted = true;
        gameLoop = setInterval(gameStep, gameSpeed);
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        // Only respond to arrow keys
        if (!gameStarted && !gameOver && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
            e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            startGame();
        }
        
        // Prevent snake from reversing direction
        if (e.key === 'ArrowUp' && dy === 0) {
            dx = 0;
            dy = -gridSize;
        } else if (e.key === 'ArrowDown' && dy === 0) {
            dx = 0;
            dy = gridSize;
        } else if (e.key === 'ArrowLeft' && dx === 0) {
            dx = -gridSize;
            dy = 0;
        } else if (e.key === 'ArrowRight' && dx === 0) {
            dx = gridSize;
            dy = 0;
        }
    });

    // Initial draw
    initGame();
    draw();
});