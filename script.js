// Application State
let currentUser = null;
let currentSection = 'dashboard';
let quizState = {
    questions: [
        {
            question: "What is the value of π (pi) to 3 decimal places?",
            options: ["3.141", "3.142", "3.143", "3.140"],
            correct: 1
        },
        {
            question: "What is the derivative of x²?",
            options: ["x", "2x", "x²", "2x²"],
            correct: 1
        },
        {
            question: "What is 15% of 200?",
            options: ["25", "30", "35", "40"],
            correct: 1
        },
        {
            question: "What is the square root of 144?",
            options: ["11", "12", "13", "14"],
            correct: 1
        },
        {
            question: "What is the sum of interior angles in a triangle?",
            options: ["90°", "180°", "270°", "360°"],
            correct: 1
        }
    ],
    currentQuestion: 0,
    answers: [],
    timeLeft: 600, // 10 minutes
    timer: null
};

// DOM Elements
const loginPage = document.getElementById('loginPage');
const dashboardPage = document.getElementById('dashboardPage');
const loginForm = document.getElementById('loginForm');
const studentIdInput = document.getElementById('studentId');
const studentNameInput = document.getElementById('studentName');
const logoutBtn = document.getElementById('logoutBtn');
const themeToggle = document.getElementById('themeToggle');
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');

// Dashboard elements
const dashboardStudentName = document.getElementById('dashboardStudentName');
const dashboardStudentId = document.getElementById('dashboardStudentId');
const lastLogin = document.getElementById('lastLogin');

// Quiz elements
const quizStart = document.getElementById('quizStart');
const quizContent = document.getElementById('quizContent');
const quizResults = document.getElementById('quizResults');
const startQuizBtn = document.getElementById('startQuizBtn');
const questionCounter = document.getElementById('questionCounter');
const progressFill = document.getElementById('progressFill');
const timer = document.getElementById('timer');
const questionText = document.getElementById('questionText');
const optionsContainer = document.getElementById('optionsContainer');
const nextBtn = document.getElementById('nextBtn');
const scoreText = document.getElementById('scoreText');
const scoreDetails = document.getElementById('scoreDetails');
const resultsDetails = document.getElementById('resultsDetails');
const retakeQuizBtn = document.getElementById('retakeQuizBtn');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check for existing user session
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLogin();
    }

    // Initialize theme
    initializeTheme();
    
    // Set up event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Logout button
    logoutBtn.addEventListener('click', handleLogout);
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Navigation buttons
    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const section = e.target.closest('.nav-btn').dataset.section;
            showSection(section);
        });
    });
    
    // Quiz buttons
    startQuizBtn.addEventListener('click', startQuiz);
    nextBtn.addEventListener('click', nextQuestion);
    retakeQuizBtn.addEventListener('click', retakeQuiz);
}

// Authentication Functions
function handleLogin(e) {
    e.preventDefault();
    
    const studentId = studentIdInput.value.trim();
    const studentName = studentNameInput.value.trim();
    
    if (!studentId || !studentName) {
        alert('Please fill in all fields.');
        return;
    }
    
    currentUser = {
        id: studentId,
        name: studentName,
        loginTime: new Date().toLocaleString()
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showDashboard();
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        
        // Reset quiz if in progress
        if (quizState.timer) {
            clearInterval(quizState.timer);
        }
        resetQuiz();
        
        showLogin();
    }
}

// Page Navigation Functions
function showLogin() {
    loginPage.classList.add('active');
    dashboardPage.classList.remove('active');
    
    // Clear form
    loginForm.reset();
}

function showDashboard() {
    loginPage.classList.remove('active');
    dashboardPage.classList.add('active');
    
    // Update dashboard info
    updateDashboardInfo();
    
    // Show dashboard section by default
    showSection('dashboard');
}

function showSection(sectionName) {
    currentSection = sectionName;
    
    // Update navigation
    navButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.section === sectionName);
    });
    
    // Update content
    contentSections.forEach(section => {
        section.classList.toggle('active', section.id === sectionName);
    });
    
    // Special handling for quiz section
    if (sectionName === 'quiz') {
        resetQuiz();
    }
}

function updateDashboardInfo() {
    if (currentUser) {
        dashboardStudentName.textContent = currentUser.name;
        dashboardStudentId.textContent = currentUser.id;
        lastLogin.textContent = currentUser.loginTime;
    }
}

// Theme Functions
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// Quiz Functions
function startQuiz() {
    quizState.currentQuestion = 0;
    quizState.answers = [];
    quizState.timeLeft = 600;
    
    quizStart.classList.add('hidden');
    quizContent.classList.remove('hidden');
    quizResults.classList.add('hidden');
    
    showQuestion();
    startTimer();
}

function showQuestion() {
    const question = quizState.questions[quizState.currentQuestion];
    const questionNumber = quizState.currentQuestion + 1;
    const totalQuestions = quizState.questions.length;
    
    // Update progress
    questionCounter.textContent = `Question ${questionNumber} of ${totalQuestions}`;
    progressFill.style.width = `${(questionNumber / totalQuestions) * 100}%`;
    
    // Update question
    questionText.textContent = question.question;
    
    // Update options
    optionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.innerHTML = `
            <span class="option-letter">${String.fromCharCode(65 + index)}</span>
            <span>${option}</span>
        `;
        button.addEventListener('click', () => selectOption(index, button));
        optionsContainer.appendChild(button);
    });
    
    // Reset next button
    nextBtn.disabled = true;
}

function selectOption(index, button) {
    // Remove selection from other options
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Select current option
    button.classList.add('selected');
    quizState.answers[quizState.currentQuestion] = index;
    
    // Enable next button
    nextBtn.disabled = false;
}

function nextQuestion() {
    quizState.currentQuestion++;
    
    if (quizState.currentQuestion < quizState.questions.length) {
        showQuestion();
    } else {
        endQuiz();
    }
}

function startTimer() {
    quizState.timer = setInterval(() => {
        quizState.timeLeft--;
        
        const minutes = Math.floor(quizState.timeLeft / 60);
        const seconds = quizState.timeLeft % 60;
        timer.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (quizState.timeLeft <= 0) {
            endQuiz();
        }
    }, 1000);
}

function endQuiz() {
    clearInterval(quizState.timer);
    
    // Calculate score
    let correct = 0;
    quizState.answers.forEach((answer, index) => {
        if (answer === quizState.questions[index].correct) {
            correct++;
        }
    });
    
    const percentage = Math.round((correct / quizState.questions.length) * 100);
    
    // Show results
    quizContent.classList.add('hidden');
    quizResults.classList.remove('hidden');
    
    scoreText.textContent = `${percentage}%`;
    scoreDetails.textContent = `${correct} out of ${quizState.questions.length}`;
    
    // Show detailed results
    resultsDetails.innerHTML = '';
    quizState.questions.forEach((question, index) => {
        const userAnswer = quizState.answers[index];
        const isCorrect = userAnswer === question.correct;
        
        const resultItem = document.createElement('div');
        resultItem.className = `result-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        resultItem.innerHTML = `
            <div class="result-question">
                Q${index + 1}: ${question.question}
            </div>
            <div class="result-status ${isCorrect ? 'correct' : 'incorrect'}">
                <i class="fas fa-${isCorrect ? 'check' : 'times'}"></i>
                ${isCorrect ? 'Correct' : 'Incorrect'}
            </div>
        `;
        
        resultsDetails.appendChild(resultItem);
    });
    
    // Store quiz attempt
    storeQuizAttempt(correct, quizState.questions.length, percentage);
}

function retakeQuiz() {
    resetQuiz();
    startQuiz();
}

function resetQuiz() {
    if (quizState.timer) {
        clearInterval(quizState.timer);
    }
    
    quizState.currentQuestion = 0;
    quizState.answers = [];
    quizState.timeLeft = 600;
    
    quizStart.classList.remove('hidden');
    quizContent.classList.add('hidden');
    quizResults.classList.add('hidden');
}

function storeQuizAttempt(correct, total, percentage) {
    const attempts = JSON.parse(localStorage.getItem('quizAttempts') || '[]');
    const attempt = {
        date: new Date().toLocaleString(),
        correct: correct,
        total: total,
        percentage: percentage,
        userId: currentUser.id
    };
    
    attempts.push(attempt);
    localStorage.setItem('quizAttempts', JSON.stringify(attempts));
}

// Mobile Navigation (for future enhancement)
function toggleMobileNav() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('open');
}

// Utility Functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(time) {
    return new Date(`1970-01-01T${time}`).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

// Error Handling
window.addEventListener('error', function(e) {
    console.error('Application Error:', e.error);
    // You could implement user-friendly error messages here
});

// Prevent form submission on enter key in quiz
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && currentSection === 'quiz') {
        e.preventDefault();
        if (!nextBtn.disabled && !quizContent.classList.contains('hidden')) {
            nextQuestion();
        }
    }
});

// Auto-save user preferences
window.addEventListener('beforeunload', function() {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
});