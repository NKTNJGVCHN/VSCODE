// Application State
let currentLevel = 1;
let currentQuestion = 1;
let currentScore = 0;
let bestScore = 0;
let num1 = 0;
let num2 = 0;
let correctAnswer = 0;
let soundEnabled = true;
let usedQuestions = new Set();
let currentUserName = '';

// Audio Context for sound effects
let audioContext = null;

// Initialize audio context on user interaction
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Sound Effects using Web Audio API
function playSound(type) {
    if (!soundEnabled) return;
    
    initAudio();
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch(type) {
        case 'correct':
            // Cheerful ding sound
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            break;
            
        case 'incorrect':
            // Gentle boing sound
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
            
        case 'click':
            // Subtle click sound
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.05);
            break;
            
        case 'highscore':
            // Celebration sound
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.15); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.3); // G5
            oscillator.frequency.setValueAtTime(1046.50, audioContext.currentTime + 0.45); // C6
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.7);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.7);
            break;
    }
}

// Toggle sound on/off
function toggleSound() {
    soundEnabled = !soundEnabled;
    const soundToggle = document.getElementById('sound-toggle');
    soundToggle.textContent = soundEnabled ? '🔊' : '🔇';
    soundToggle.classList.toggle('muted', !soundEnabled);
    playSound('click');
}

// Appreciation Messages for correct answers
const appreciationMessages = [
    "Excellent! You're a math superstar! ⭐",
    "Wow! You got it right! 🎉",
    "Amazing work! Keep it up! 🌟",
    "Fantastic! You're doing great! 🎊",
    "Super job! You're so smart! 💫",
    "Perfect! You're a math whiz! 🏆",
    "Brilliant! Keep going! 🌈",
    "You're on fire! 🔥",
    "Incredible! You're unstoppable! 🚀",
    "Awesome! You're amazing! 🎈",
    "Outstanding! You're a math champion! 🏅",
    "Spectacular! You're doing fantastic! 🎆",
    "Wonderful! You're so talented! 🌟",
    "Magnificent! You're a math genius! 🌠",
    "Tremendous! You're absolutely brilliant! ⚡",
    "Phenomenal! You're crushing it! 💎",
    "Extraordinary! You're unstoppable! 🌟",
    "Incredible! You're a math master! 🎯",
    "Amazing! You're on a roll! 🎪"
];

// Motivational Messages for incorrect answers
const motivationalMessages = [
    "No worries! Let's try again! 💪",
    "Almost there! Give it another shot! 🌟",
    "You can do it! Try once more! 💫",
    "Don't give up! Keep trying! 🎯",
    "That's okay! Let's try together! 🤗",
    "Mistakes help us learn! Try again! 📚",
    "You're getting closer! One more try! 🎪",
    "Keep going! You've got this! 🌈",
    "Practice makes perfect! Try again! 🎨",
    "Believe in yourself! You can do it! ⭐",
    "Stay positive! You're doing great! 🌟",
    "Keep trying! You're making progress! 💫",
    "Don't stop! You're getting better! 🎯",
    "You're learning! Keep up the good work! 📚",
    "Almost there! Just a little more practice! 🌈",
    "Stay focused! You can do this! 💪",
    "Keep pushing! You're improving every day! 🎪",
    "Never give up! Success is around the corner! 🌟",
    "You're brave! Keep trying your best! ⭐",
    "Believe in yourself! You're capable! 🎯"
];

// Generate question based on level
function generateQuestion(level) {
    let questionKey;
    
    do {
        switch(level) {
            case 1:
                // One is 1, other is 2-19 (randomly switch positions)
                if (Math.random() < 0.5) {
                    num1 = 1;
                    num2 = Math.floor(Math.random() * 18) + 2;
                } else {
                    num1 = Math.floor(Math.random() * 18) + 2;
                    num2 = 1;
                }
                break;
                
            case 2:
                // Same numbers (1-9): 1+1, 2+2, ..., 9+9
                num1 = Math.floor(Math.random() * 9) + 1;
                num2 = num1;
                break;
                
            case 3:
                // Different numbers (1-9)
                num1 = Math.floor(Math.random() * 9) + 1;
                num2 = Math.floor(Math.random() * 9) + 1;
                break;
                
            case 4:
                // Mixed: one operand 10-19, other 1-9
                if (Math.random() < 0.5) {
                    num1 = Math.floor(Math.random() * 10) + 10;
                    num2 = Math.floor(Math.random() * 9) + 1;
                } else {
                    num1 = Math.floor(Math.random() * 9) + 1;
                    num2 = Math.floor(Math.random() * 10) + 10;
                }
                break;
                
            case 5:
                // Double digits (10-19)
                num1 = Math.floor(Math.random() * 10) + 10;
                num2 = Math.floor(Math.random() * 10) + 10;
                break;
                
            case 6:
                // Full range (1-19)
                num1 = Math.floor(Math.random() * 19) + 1;
                num2 = Math.floor(Math.random() * 19) + 1;
                break;
        }
        
        correctAnswer = num1 + num2;
        questionKey = `${num1}+${num2}`;
        
        // If we've used all possible questions, reset
        if (usedQuestions.size >= getTotalQuestions(level)) {
            usedQuestions.clear();
        }
    } while (usedQuestions.has(questionKey));
    
    usedQuestions.add(questionKey);
    
    // Update display
    document.getElementById('num1').textContent = num1;
    document.getElementById('num2').textContent = num2;
    document.getElementById('answer-input').value = '';
    document.getElementById('answer-input').classList.remove('correct', 'incorrect');
    document.getElementById('answer-input').focus();
}

// Get total possible questions for a level
function getTotalQuestions(level) {
    switch(level) {
        case 1: return 36; // One is 1, other is 2-19 (can be in either position)
        case 2: return 9;  // Same numbers (1-9)
        case 3: return 81; // Different numbers (1-9)
        case 4: return 180; // Mixed: one operand 10-19, other 1-9
        case 5: return 100; // Double digits (10-19)
        case 6: return 361; // Full range (1-19)
        default: return 100;
    }
}

// Save user name for a level (from game screen)
function saveNameForCurrentLevel() {
    const nameInput = document.getElementById('game-name-input');
    const name = nameInput.value.trim();
    if (name) {
        localStorage.setItem(`userName_level${currentLevel}`, name);
        currentUserName = name;
    } else {
        localStorage.removeItem(`userName_level${currentLevel}`);
        currentUserName = '';
    }
}

// Start a level
function startLevel(level) {
    playSound('click');
    currentLevel = level;
    currentQuestion = 1;
    currentScore = 0;
    usedQuestions.clear();
    
    // Load user name
    const savedName = localStorage.getItem(`userName_level${level}`);
    currentUserName = savedName ? savedName : '';
    
    // Load best score from localStorage
    const savedBestScore = localStorage.getItem(`bestScore_level${level}`);
    bestScore = savedBestScore ? parseInt(savedBestScore) : 0;
    
    // Update UI
    document.getElementById('current-level-title').textContent = `Level ${level}`;
    document.getElementById('question-count').textContent = currentQuestion;
    document.getElementById('current-score').textContent = currentScore;
    document.getElementById('best-score').textContent = bestScore;
    document.getElementById('game-name-input').value = currentUserName;
    
    // Switch screens
    document.getElementById('level-selection').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    // Generate first question
    generateQuestion(level);
}

// Go back to level selection
function goToLevelSelection() {
    playSound('click');
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('level-selection').classList.remove('hidden');
    updateHighScoresDisplay();
}

// Check answer
function checkAnswer() {
    const userAnswer = parseInt(document.getElementById('answer-input').value);
    const answerInput = document.getElementById('answer-input');
    
    if (isNaN(userAnswer)) {
        answerInput.classList.add('incorrect');
        playSound('incorrect');
        setTimeout(() => {
            answerInput.classList.remove('incorrect');
        }, 500);
        return;
    }
    
    if (userAnswer === correctAnswer) {
        // Correct answer
        answerInput.classList.add('correct');
        playSound('correct');
        
        // Add points
        currentScore += 10;
        document.getElementById('current-score').textContent = currentScore;
        
        // Check for new high score
        if (currentScore > bestScore) {
            bestScore = currentScore;
            localStorage.setItem(`bestScore_level${currentLevel}`, bestScore);
            document.getElementById('best-score').textContent = bestScore;
        }
        
        // Show appreciation message
        showAppreciationMessage();
        
        // Create confetti
        createConfetti();
        
    } else {
        // Incorrect answer
        answerInput.classList.add('incorrect');
        playSound('incorrect');
        
        // Show motivational message
        showMotivationalMessage();
    }
}

// Show appreciation message modal
function showAppreciationMessage() {
    const randomMessage = appreciationMessages[Math.floor(Math.random() * appreciationMessages.length)];
    let personalizedMessage = randomMessage;
    
    // Add user's name if available
    if (currentUserName) {
        personalizedMessage = randomMessage.replace(/you're/gi, `${currentUserName}, you're`);
        personalizedMessage = personalizedMessage.replace(/you /gi, `${currentUserName}, you `);
        personalizedMessage = personalizedMessage.replace(/you!/gi, `${currentUserName}!`);
    }
    
    document.getElementById('modal-icon').textContent = '⭐';
    document.getElementById('modal-title').textContent = currentUserName ? `Great Job, ${currentUserName}!` : 'Great Job!';
    document.getElementById('modal-message').textContent = personalizedMessage;
    document.getElementById('points-earned').textContent = '+10 points!';
    document.getElementById('points-earned').style.display = 'inline-block';
    
    document.getElementById('message-modal').classList.remove('hidden');
    
    // Check for new high score
    if (currentScore === bestScore && currentScore > 0) {
        setTimeout(() => {
            showHighScoreMessage();
        }, 1000);
    }
}

// Show motivational message modal
function showMotivationalMessage() {
    const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    let personalizedMessage = randomMessage;
    
    // Add user's name if available
    if (currentUserName) {
        personalizedMessage = randomMessage.replace(/let's/gi, `${currentUserName}, let's`);
        personalizedMessage = personalizedMessage.replace(/you /gi, `${currentUserName}, you `);
        personalizedMessage = personalizedMessage.replace(/you!/gi, `${currentUserName}!`);
    }
    
    document.getElementById('modal-icon').textContent = '💪';
    document.getElementById('modal-title').textContent = currentUserName ? `Keep Going, ${currentUserName}!` : 'Try Again!';
    document.getElementById('modal-message').textContent = personalizedMessage;
    document.getElementById('points-earned').style.display = 'none';
    
    document.getElementById('message-modal').classList.remove('hidden');
}

// Show high score message
function showHighScoreMessage() {
    playSound('highscore');
    const message = currentUserName
        ? `${currentUserName}, you scored ${currentScore} points! That's your new best!`
        : `You scored ${currentScore} points! That's your new best!`;
    document.getElementById('high-score-message').textContent = message;
    document.getElementById('high-score-modal').classList.remove('hidden');
}

// Close high score modal
function closeHighScoreModal() {
    playSound('click');
    document.getElementById('high-score-modal').classList.add('hidden');
}

// Next question
function nextQuestion() {
    playSound('click');
    currentQuestion++;
    document.getElementById('question-count').textContent = currentQuestion;
    
    // Close modal
    document.getElementById('message-modal').classList.add('hidden');
    
    // Generate new question
    generateQuestion(currentLevel);
}

// Create confetti effect
function createConfetti() {
    const colors = ['#FFB6C1', '#FFDAB9', '#FFFACD', '#98FB98', '#ADD8E6', '#DDA0DD', '#F0E68C'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        
        document.body.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
            confetti.remove();
        }, 4000);
    }
}

// Update high scores display on level selection screen
function updateHighScoresDisplay() {
    const highScoresList = document.getElementById('high-scores-list');
    highScoresList.innerHTML = '';
    
    for (let level = 1; level <= 5; level++) {
        const savedScore = localStorage.getItem(`bestScore_level${level}`);
        const score = savedScore ? parseInt(savedScore) : 0;
        
        const scoreItem = document.createElement('div');
        scoreItem.className = 'high-score-item';
        scoreItem.innerHTML = `Level ${level}: <span>${score} pts</span>`;
        highScoresList.appendChild(scoreItem);
    }
}

// Handle Enter key for answer submission
document.addEventListener('DOMContentLoaded', function() {
    const answerInput = document.getElementById('answer-input');
    
    answerInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
    
    // Initialize high scores display
    updateHighScoresDisplay();
});
