// Main JavaScript file for PoolUp

// Auto-dismiss flash messages after 5 seconds
document.addEventListener('DOMContentLoaded', function() {
    const flashMessages = document.querySelectorAll('.alert');
    flashMessages.forEach(alert => {
        setTimeout(() => {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(() => {
                alert.remove();
            }, 500);
        }, 5000);
    });
    
    // Set minimum date to today for date inputs
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    dateInputs.forEach(input => {
        if (!input.min) {
            input.min = today;
        }
    });
});

// Toggle fare breakdown
function toggleFareBreakdown() {
    const breakdown = document.getElementById('fareBreakdown');
    if (breakdown) {
        breakdown.style.display = breakdown.style.display === 'none' ? 'block' : 'none';
    }
}

// Update fare calculation on booking form
function updateFare(seatCount, farePerSeat) {
    const totalFare = seatCount * farePerSeat;
    const button = document.querySelector('.booking-section button[type="submit"]');
    if (button) {
        button.textContent = `Book Now - ₹${totalFare.toFixed(0)}`;
    }
}

// Confirm dialog helpers
function confirmAction(message) {
    return confirm(message || 'Are you sure?');
}

// Form validation
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('error');
        } else {
            field.classList.remove('error');
        }
    });
    
    return isValid;
}

// Add error styling for invalid fields
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = `
        input.error,
        select.error,
        textarea.error {
            border-color: #e74c3c !important;
            box-shadow: 0 0 0 0.2rem rgba(231, 76, 60, 0.25);
        }
    `;
    document.head.appendChild(style);
});

/* ============================================
   FUN ZONE - REACTION TIME GAME 🎮
   ============================================ */
let gameState = {
    isActive: false,
    startTime: null,
    reactionTime: null,
    bestTime: localStorage.getItem('reactionBestTime') ? parseFloat(localStorage.getItem('reactionBestTime')) : null,
    attempts: parseInt(localStorage.getItem('reactionAttempts')) || 0,
    waitTime: null,
    timeoutId: null
};

// Initialize game on page load
document.addEventListener('DOMContentLoaded', function() {
    updateGameStats();
});

function toggleGame() {
    const container = document.getElementById('gameContainer');
    const btn = document.getElementById('toggleGameBtn');
    
    if (container.style.display === 'none') {
        container.style.display = 'block';
        btn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Game';
        resetGame();
    } else {
        container.style.display = 'none';
        btn.innerHTML = '<i class="fas fa-play"></i> Try It Now';
        resetGame();
    }
}

function closeGame() {
    const container = document.getElementById('gameContainer');
    const btn = document.getElementById('toggleGameBtn');
    container.style.display = 'none';
    btn.innerHTML = '<i class="fas fa-play"></i> Try It Now';
    resetGame();
}

function startGame() {
    if (gameState.isActive) return;
    
    gameState.isActive = true;
    gameState.attempts++;
    localStorage.setItem('reactionAttempts', gameState.attempts);
    
    const circle = document.getElementById('reactionCircle');
    const circleText = document.getElementById('circleText');
    const startBtn = document.getElementById('startGameBtn');
    const resetBtn = document.getElementById('resetGameBtn');
    const feedback = document.getElementById('gameFeedback');
    const stats = document.getElementById('gameStats');
    
    // Hide feedback and show stats
    feedback.innerHTML = '';
    stats.style.display = 'grid';
    startBtn.style.display = 'none';
    resetBtn.style.display = 'inline-flex';
    
    // Set to waiting state
    circle.className = 'reaction-circle waiting';
    circleText.textContent = 'Wait...';
    
    // Random wait time between 1-4 seconds
    gameState.waitTime = Math.random() * 3000 + 1000;
    
    // After wait time, show red (ready state)
    gameState.timeoutId = setTimeout(() => {
        circle.className = 'reaction-circle ready';
        circleText.textContent = 'Get Ready!';
        
        // After 0.5-1.5 seconds, show green (go state)
        const goDelay = Math.random() * 1000 + 500;
        gameState.timeoutId = setTimeout(() => {
            circle.className = 'reaction-circle go';
            circleText.textContent = 'CLICK NOW!';
            gameState.startTime = Date.now();
        }, goDelay);
    }, gameState.waitTime);
}

function handleCircleClick() {
    const circle = document.getElementById('reactionCircle');
    
    // Only allow click when circle is green (go state)
    if (!circle.classList.contains('go') || !gameState.startTime) {
        // Clicked too early
        if (circle.classList.contains('ready')) {
            showFeedback('Too early! Wait for green! 😅', 'okay');
            resetGameState();
        }
        return;
    }
    
    // Calculate reaction time
    gameState.reactionTime = Date.now() - gameState.startTime;
    
    // Update best time if this is better
    if (!gameState.bestTime || gameState.reactionTime < gameState.bestTime) {
        gameState.bestTime = gameState.reactionTime;
        localStorage.setItem('reactionBestTime', gameState.bestTime);
    }
    
    // Show result
    circle.className = 'reaction-circle clicked';
    document.getElementById('circleText').textContent = `${gameState.reactionTime}ms`;
    
    // Show feedback
    showReactionFeedback(gameState.reactionTime);
    
    // Update stats
    updateGameStats();
    
    // Reset game state
    gameState.isActive = false;
    gameState.startTime = null;
}

function showReactionFeedback(time) {
    const feedback = document.getElementById('gameFeedback');
    let message, className;
    
    if (time < 200) {
        message = '⚡ Lightning Fast! Incredible reflexes!';
        className = 'feedback-excellent';
    } else if (time < 300) {
        message = '🔥 Amazing! Super quick reaction!';
        className = 'feedback-excellent';
    } else if (time < 400) {
        message = '✨ Great! You\'re really fast!';
        className = 'feedback-great';
    } else if (time < 500) {
        message = '👍 Good reaction time!';
        className = 'feedback-good';
    } else if (time < 700) {
        message = '👌 Not bad! Keep practicing!';
        className = 'feedback-good';
    } else {
        message = '💪 You can do better! Try again!';
        className = 'feedback-okay';
    }
    
    feedback.innerHTML = `<div class="feedback-message ${className}">${message}</div>`;
}

function resetGame() {
    resetGameState();
    
    const circle = document.getElementById('reactionCircle');
    const circleText = document.getElementById('circleText');
    const startBtn = document.getElementById('startGameBtn');
    const resetBtn = document.getElementById('resetGameBtn');
    const feedback = document.getElementById('gameFeedback');
    const stats = document.getElementById('gameStats');
    
    circle.className = 'reaction-circle waiting';
    circleText.textContent = 'Wait...';
    startBtn.style.display = 'inline-flex';
    resetBtn.style.display = 'none';
    feedback.innerHTML = '';
    stats.style.display = 'none';
}

function resetGameState() {
    if (gameState.timeoutId) {
        clearTimeout(gameState.timeoutId);
        gameState.timeoutId = null;
    }
    
    gameState.isActive = false;
    gameState.startTime = null;
    gameState.reactionTime = null;
    gameState.waitTime = null;
}

function updateGameStats() {
    const bestTimeEl = document.getElementById('bestTime');
    const attemptCountEl = document.getElementById('attemptCount');
    const reactionTimeEl = document.getElementById('reactionTime');
    
    if (bestTimeEl) {
        bestTimeEl.textContent = gameState.bestTime ? `${gameState.bestTime}ms` : '-';
    }
    
    if (attemptCountEl) {
        attemptCountEl.textContent = gameState.attempts;
    }
    
    if (reactionTimeEl && gameState.reactionTime) {
        reactionTimeEl.textContent = `${gameState.reactionTime}ms`;
    } else if (reactionTimeEl) {
        reactionTimeEl.textContent = '-';
    }
}



