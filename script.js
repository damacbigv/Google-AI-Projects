/**
 * 3D Tic-Tac-Toe Logic (3x3x3)
 * Indices: 0-8 (Bottom), 9-17 (Middle), 18-26 (Top)
 */

let board = Array(27).fill(null);
let currentPlayer = 'X';
let gameActive = true;

const WIN_LINES = [];

// Generate Winning Lines
function generateWinLines() {
    // 1. Horizontal/Vertical/Diagonal within each level
    for (let l = 0; l < 3; l++) {
        const offset = l * 9;
        // Rows
        for (let r = 0; r < 3; r++) WIN_LINES.push([offset + r * 3, offset + r * 3 + 1, offset + r * 3 + 2]);
        // Columns
        for (let c = 0; c < 3; c++) WIN_LINES.push([offset + c, offset + c + 3, offset + c + 6]);
        // Diagonals
        WIN_LINES.push([offset + 0, offset + 4, offset + 8]);
        WIN_LINES.push([offset + 2, offset + 4, offset + 6]);
    }

    // 2. Verticals (through layers)
    for (let i = 0; i < 9; i++) {
        WIN_LINES.push([i, i + 9, i + 18]);
    }

    // 3. Row Diagonals (across layers)
    for (let r = 0; r < 3; r++) {
        WIN_LINES.push([r * 3, r * 3 + 10, r * 3 + 20]);
        WIN_LINES.push([r * 3 + 2, r * 3 + 10, r * 3 + 18]);
    }

    // 4. Column Diagonals (across layers)
    for (let c = 0; c < 3; c++) {
        WIN_LINES.push([c, c + 12, c + 24]);
        WIN_LINES.push([c + 6, c + 12, c + 18]);
    }

    // 5. Space Diagonals (Cube corners)
    WIN_LINES.push([0, 13, 26]);
    WIN_LINES.push([2, 13, 24]);
    WIN_LINES.push([6, 13, 20]);
    WIN_LINES.push([8, 13, 18]);
}

generateWinLines();

const cells = document.querySelectorAll('.cell');
const turnIndicator = document.getElementById('turn-indicator');
const winOverlay = document.getElementById('win-overlay');
const winMessage = document.getElementById('win-message');
const boardContainer = document.getElementById('board-container');

// Rotation State
let isDragging = false;
let hasMoved = false;
let previousMouseX, previousMouseY;
let rotationX = 55;
let rotationZ = -25;

function updateBoardTransform() {
    boardContainer.style.transform = `rotateX(${rotationX}deg) rotateZ(${rotationZ}deg)`;
}

// Rotation Logic
const gameScene = document.getElementById('game-scene');

function handleStart(e) {
    isDragging = true;
    hasMoved = false;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    previousMouseX = clientX;
    previousMouseY = clientY;
    boardContainer.style.transition = 'none';
}

function handleMove(e) {
    if (!isDragging) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - previousMouseX;
    const deltaY = clientY - previousMouseY;

    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
        hasMoved = true;
    }

    rotationZ += deltaX * 0.5;
    rotationX -= deltaY * 0.5;

    // Constrain X rotation to prevent flipping and maintain usability
    rotationX = Math.max(15, Math.min(85, rotationX));

    updateBoardTransform();

    previousMouseX = clientX;
    previousMouseY = clientY;
}

function handleEnd() {
    isDragging = false;
    boardContainer.style.transition = 'transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
}

gameScene.addEventListener('mousedown', handleStart);
window.addEventListener('mousemove', handleMove);
window.addEventListener('mouseup', handleEnd);

gameScene.addEventListener('touchstart', handleStart, { passive: false });
window.addEventListener('touchmove', handleMove, { passive: false });
window.addEventListener('touchend', handleEnd);

cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});

function handleCellClick(e) {
    if (hasMoved) return; // Don't trigger click if we were dragging
    
    const index = parseInt(e.target.getAttribute('data-index'));

    if (board[index] || !gameActive) return;

    // Mark board
    board[index] = currentPlayer;
    e.target.classList.add(currentPlayer.toLowerCase());

    checkResult();
}

function checkResult() {
    let roundWon = false;
    let winningLine = null;

    for (const line of WIN_LINES) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningLine = line;
            break;
        }
    }

    if (roundWon) {
        gameActive = false;
        highlightWinner(winningLine);
        setTimeout(() => showWinScreen(`${currentPlayer} WINS!`), 800);
        return;
    }

    if (!board.includes(null)) {
        gameActive = false;
        showWinScreen("DRAW!");
        return;
    }

    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    turnIndicator.innerText = `${currentPlayer}'S TURN`;
}

function highlightWinner(line) {
    line.forEach(idx => {
        document.querySelector(`[data-index="${idx}"]`).classList.add('winner');
    });
}

function showWinScreen(msg) {
    winMessage.innerText = msg;
    winOverlay.classList.remove('hidden');
}

function resetGame() {
    board = Array(27).fill(null);
    gameActive = true;
    currentPlayer = 'X';
    turnIndicator.innerText = "X'S TURN";
    winOverlay.classList.add('hidden');
    cells.forEach(cell => {
        cell.className = 'cell';
    });
    rotationX = 55;
    rotationZ = -25;
    updateBoardTransform();
    
    // Reset spacing
    spacingSlider.value = 200;
    document.documentElement.style.setProperty('--level-spacing', '200px');
}

// Spacing Logic
const spacingSlider = document.getElementById('spacing-slider');

spacingSlider.addEventListener('input', (e) => {
    const value = e.target.value;
    document.documentElement.style.setProperty('--level-spacing', `${value}px`);
});

document.getElementById('reset-btn').addEventListener('click', resetGame);
