// Global variables
let currentPage = 1;
let attemptCount = 0;
let maxAttempts = 3;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    showPage(1);
    setupEventListeners();
});

function setupEventListeners() {
    // Page 1: Show button after 4 seconds
    setTimeout(() => {
        const startBtn = document.getElementById('startBtn');
        if (startBtn) {
            startBtn.style.opacity = '1';
            startBtn.style.pointerEvents = 'auto';
            startBtn.addEventListener('click', () => showPage(2));
            // Fallback for touch devices
            startBtn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                showPage(2);
            }, { passive: false });
        }
    }, 4000);

    // Page 2: Continue button
    const continueBtn1 = document.getElementById('continueBtn1');
    if (continueBtn1) {
        continueBtn1.style.pointerEvents = 'auto';
        continueBtn1.addEventListener('click', () => showPage(3));
        continueBtn1.addEventListener('touchstart', function(e) {
            e.preventDefault();
            showPage(3);
        }, { passive: false });
    }

    // Page 3: Chase button game
    setupChaseGame();
}

function showPage(pageNumber) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    // Show target page
    const targetPage = document.getElementById(`page${pageNumber}`);
    if (targetPage) {
        targetPage.classList.add('active');
        currentPage = pageNumber;

        // Page-specific initialization
        if (pageNumber === 3) {
            resetChaseButton();
        } else if (pageNumber === 4) {
            startCountdown();
        }
    }
}

function setupChaseGame() {
    const chaseBtn = document.getElementById('chaseBtn');
    if (!chaseBtn) return;

    const chaseHandler = (e) => {
        if (e) e.preventDefault();
        attemptCount++;
        // Show and update text based on attempt
        const gameText = document.getElementById('gameText');
        if (gameText) {
            gameText.classList.remove('hidden');
            if (attemptCount === 1) {
                gameText.textContent = 'Try again 😏😏';
            } else if (attemptCount === 2) {
                gameText.textContent = 'Acha acha ek akhiri baar';
            }
        }
        if (attemptCount >= maxAttempts) {
            showPage(4);
            return;
        }
        moveButtonRandomly(chaseBtn);
    };
    chaseBtn.style.pointerEvents = 'auto';
    chaseBtn.addEventListener('click', chaseHandler);
    chaseBtn.addEventListener('touchstart', chaseHandler, { passive: false });
}

function moveButtonRandomly(button) {
    const container = button.parentElement;
    const containerRect = container.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();

    // Use viewport dimensions for much wider movement
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Calculate safe bounds with much larger movement area
    const maxX = viewportWidth - buttonRect.width - 40;
    const maxY = viewportHeight - buttonRect.height - 40;
    const minX = 20;
    const minY = 20;

    // Generate random position across entire viewport
    const randomX = Math.random() * (maxX - minX) + minX;
    const randomY = Math.random() * (maxY - minY) + minY;

    // Convert to relative position within container
    const containerX = randomX - containerRect.left;
    const containerY = randomY - containerRect.top;

    // Apply smooth transition
    button.style.transition = 'all 0.5s ease';
    button.style.left = containerX + 'px';
    button.style.top = containerY + 'px';
    button.style.transform = 'none'; // Remove center transform

    // Add a little shake animation
    button.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        button.style.animation = '';
    }, 500);
}

function resetChaseButton() {
    const chaseBtn = document.getElementById('chaseBtn');
    const gameText = document.getElementById('gameText');
    if (!chaseBtn) return;

    // Reset button position to lower center (below the text)
    chaseBtn.style.left = '50%';
    chaseBtn.style.top = '75%';
    chaseBtn.style.transform = 'translate(-50%, -50%)';
    chaseBtn.style.transition = 'none';

    // Hide the game text initially
    if (gameText) {
        gameText.classList.add('hidden');
    }

    // Reset attempt counter
    attemptCount = 0;
}

function startCountdown() {
    const countdownElement = document.getElementById('countdown');
    const heartElement = document.getElementById('heart');
    const heartbeatAudio = document.getElementById('heartbeat');

    let count = 3;

    const countdownInterval = setInterval(() => {
        count--;
        
        if (count > 0) {
            countdownElement.textContent = count;
            // Add animation class
            countdownElement.style.animation = 'none';
            setTimeout(() => {
                countdownElement.style.animation = 'countdownPulse 1s ease-in-out';
            }, 10);
        } else {
            clearInterval(countdownInterval);
            
            // Hide countdown and show heart
            countdownElement.style.display = 'none';
            heartElement.classList.remove('hidden');
            
            // Play heartbeat sound
            if (heartbeatAudio) {
                heartbeatAudio.play().catch(e => {
                    console.log('Audio play failed:', e);
                });
            }

            // After 3 seconds, show video
            setTimeout(() => {
                // Stop heartbeat sound before showing video
                if (heartbeatAudio) {
                    heartbeatAudio.pause();
                    heartbeatAudio.currentTime = 0;
                }
                
                showPage(5);
                // Start video if available
                const video = document.getElementById('mainVideo');
                if (video) {
                    video.play().catch(e => {
                        console.log('Video play failed:', e);
                    });
                }
            }, 3000);
        }
    }, 1000);
}

// Touch and mobile optimizations
document.addEventListener('touchstart', function(e) {
    // Prevent zoom on double tap for buttons
    if (e.target.tagName === 'BUTTON') {
        e.preventDefault();
    }
}, { passive: false });

// Prevent context menu on long press for mobile
document.addEventListener('contextmenu', function(e) {
    if (e.target.tagName === 'BUTTON') {
        e.preventDefault();
    }
});

// Handle orientation changes
window.addEventListener('orientationchange', function() {
    setTimeout(() => {
        if (currentPage === 3) {
            resetChaseButton();
        }
    }, 500);
});

// Add some fun easter eggs
let konamiSequence = [];
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];

document.addEventListener('keydown', function(e) {
    konamiSequence.push(e.code);
    if (konamiSequence.length > konamiCode.length) {
        konamiSequence.shift();
    }
    
    if (JSON.stringify(konamiSequence) === JSON.stringify(konamiCode)) {
        // Easter egg activated!
        document.body.style.animation = 'rainbow 2s linear infinite';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 5000);
    }
});

// Rainbow animation for easter egg
const rainbowCSS = `
@keyframes rainbow {
    0% { filter: hue-rotate(0deg); }
    100% { filter: hue-rotate(360deg); }
}
`;

// Add the rainbow animation to the document
const style = document.createElement('style');
style.textContent = rainbowCSS;
document.head.appendChild(style);
