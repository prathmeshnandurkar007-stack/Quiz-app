// ========== QUIZ APPLICATION ==========
const quizApp = {
    // Data Storage
    quizzes: [],
    currentQuiz: null,
    userAnswers: [],
    currentQuestionIndex: 0,
    quizTimer: null,
    timeLeft: 0,
    questionCounter: 0,

    // ========== INITIALIZATION ==========
    init() {
        this.loadQuizzes();
        this.showHome();
    },

    // Load quizzes from localStorage
    loadQuizzes() {
        const stored = localStorage.getItem('quizzes');
        if (stored) {
            this.quizzes = JSON.parse(stored);
        } else {
            // Add sample quizzes
            this.quizzes = [
                {
                    id: Date.now() + 1,
                    title: "🌍 General Knowledge Quiz",
                    questions: [
                        {
                            text: "What is the capital of France?",
                            options: ["London", "Berlin", "Paris", "Madrid"],
                            correct: 2
                        },
                        {
                            text: "Which planet is known as the Red Planet?",
                            options: ["Mars", "Jupiter", "Venus", "Saturn"],
                            correct: 0
                        },
                        {
                            text: "Who painted the Mona Lisa?",
                            options: ["Van Gogh", "Picasso", "Da Vinci", "Rembrandt"],
                            correct: 2
                        },
                        {
                            text: "What is the largest ocean on Earth?",
                            options: ["Atlantic", "Indian", "Arctic", "Pacific"],
                            correct: 3
                        }
                    ]
                },
                {
                    id: Date.now() + 2,
                    title: "💻 JavaScript Programming",
                    questions: [
                        {
                            text: "What does DOM stand for?",
                            options: ["Document Object Model", "Data Object Model", "Document Oriented Model", "Digital Object Model"],
                            correct: 0
                        },
                        {
                            text: "Which symbol is used for comments in JavaScript?",
                            options: ["//", "<!--", "/*", "#"],
                            correct: 0
                        },
                        {
                            text: "What is the correct way to write a JavaScript array?",
                            options: ["var colors = 'red', 'green', 'blue'", "var colors = 1,2,3", "var colors = ['red', 'green', 'blue']", "var colors = (1,2,3)"],
                            correct: 2
                        }
                    ]
                }
            ];
            this.saveQuizzes();
        }
    },

    // Save quizzes to localStorage
    saveQuizzes() {
        localStorage.setItem('quizzes', JSON.stringify(this.quizzes));
    },

    // ========== UI RENDERING FUNCTIONS ==========
    showHome() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="card text-center">
                <h1 style="font-size: 48px; margin-bottom: 20px;">🎉 Welcome to QuizMaster Pro!</h1>
                <p style="font-size: 18px; color: #666; margin-bottom: 30px;">
                    Create amazing quizzes, test your knowledge, and challenge your friends!
                </p>
                <div class="flex justify-center gap-15">
                    <button class="btn btn-primary" onclick="quizApp.showCreateQuiz()" style="font-size: 18px; padding: 15px 30px;">
                        🚀 Create a Quiz
                    </button>
                    <button class="btn btn-secondary" onclick="quizApp.showTakeQuiz()" style="font-size: 18px; padding: 15px 30px;">
                        🎯 Take a Quiz
                    </button>
                </div>
            </div>
            <div class="card">
                <h2 style="margin-bottom: 20px;">📚 Available Quizzes (${this.quizzes.length})</h2>
                <div class="quiz-grid" id="quizGrid"></div>
            </div>
        `;
        
        const grid = document.getElementById('quizGrid');
        if (this.quizzes.length === 0) {
            grid.innerHTML = '<p class="text-center" style="color: #999;">No quizzes yet. Create your first quiz! 🚀</p>';
        } else {
            grid.innerHTML = this.quizzes.map(quiz => `
                <div class="quiz-card" onclick="quizApp.startQuiz(${quiz.id})">
                    <div class="quiz-title">${this.escapeHtml(quiz.title)}</div>
                    <div class="quiz-meta">
                        <span><i class="fas fa-question-circle"></i> ${quiz.questions.length} Questions</span>
                        <span><i class="fas fa-star"></i> ${quiz.questions.length * 10} Points</span>
                    </div>
                    <button class="btn btn-primary" style="width: 100%; margin-top: 15px;">
                        <i class="fas fa-play"></i> Start Quiz
                    </button>
                </div>
            `).join('');
        }
    },

    showCreateQuiz() {
        this.questionCounter = 0;
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="card">
                <h2 style="margin-bottom: 20px;">✨ Create Your Amazing Quiz</h2>
                <div class="form-group">
                    <label><i class="fas fa-tag"></i> Quiz Title</label>
                    <input type="text" id="quizTitle" placeholder="e.g., Science Quiz 2024" required>
                </div>
                <div id="questionsContainer"></div>
                <button class="btn btn-secondary" onclick="quizApp.addQuestion()" style="margin: 10px 0;">
                    <i class="fas fa-plus"></i> Add Question
                </button>
                <button class="btn btn-primary" onclick="quizApp.saveQuiz()" style="width: 100%; margin-top: 20px;">
                    <i class="fas fa-save"></i> Publish Quiz
                </button>
            </div>
        `;
        this.addQuestion(); // Add first question
    },

    addQuestion() {
        const container = document.getElementById('questionsContainer');
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-box';
        questionDiv.id = `question_${this.questionCounter}`;
        questionDiv.innerHTML = `
            <div class="question-header">
                <h3><i class="fas fa-question-circle"></i> Question ${this.questionCounter + 1}</h3>
                <button class="remove-btn" onclick="quizApp.removeQuestion('question_${this.questionCounter}')">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
            <div class="form-group">
                <label>Question Text</label>
                <input type="text" class="q-text" placeholder="Enter your question here..." required>
            </div>
            <div class="options-container">
                <div class="option-input">
                    <label>A.</label>
                    <input type="text" class="opt-0" placeholder="Option A" required>
                </div>
                <div class="option-input">
                    <label>B.</label>
                    <input type="text" class="opt-1" placeholder="Option B" required>
                </div>
                <div class="option-input">
                    <label>C.</label>
                    <input type="text" class="opt-2" placeholder="Option C" required>
                </div>
                <div class="option-input">
                    <label>D.</label>
                    <input type="text" class="opt-3" placeholder="Option D" required>
                </div>
            </div>
            <div class="form-group">
                <label><i class="fas fa-check-circle"></i> Correct Answer</label>
                <select class="correct-answer">
                    <option value="0">A</option>
                    <option value="1">B</option>
                    <option value="2">C</option>
                    <option value="3">D</option>
                </select>
            </div>
        `;
        container.appendChild(questionDiv);
        this.questionCounter++;
        
        // Animate new question
        questionDiv.style.animation = 'slideIn 0.3s ease';
    },

    removeQuestion(questionId) {
        const element = document.getElementById(questionId);
        if (element) {
            element.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => element.remove(), 300);
        }
    },

    saveQuiz() {
        const title = document.getElementById('quizTitle').value;
        if (!title) {
            alert('❌ Please enter a quiz title!');
            return;
        }

        const questionDivs = document.querySelectorAll('.question-box');
        if (questionDivs.length === 0) {
            alert('❌ Please add at least one question!');
            return;
        }

        const questions = [];
        let valid = true;

        questionDivs.forEach((div, index) => {
            const text = div.querySelector('.q-text').value;
            const options = [
                div.querySelector('.opt-0').value,
                div.querySelector('.opt-1').value,
                div.querySelector('.opt-2').value,
                div.querySelector('.opt-3').value
            ];
            const correct = parseInt(div.querySelector('.correct-answer').value);

            if (!text || options.some(opt => !opt)) {
                alert(`⚠️ Please fill all fields for Question ${index + 1}`);
                valid = false;
                return;
            }

            questions.push({ text, options, correct });
        });

        if (!valid) return;

        const newQuiz = {
            id: Date.now(),
            title: title,
            questions: questions
        };

        this.quizzes.push(newQuiz);
        this.saveQuizzes();
        
        alert('✅ Quiz created successfully! 🎉');
        this.showHome();
    },

    showTakeQuiz() {
        if (this.quizzes.length === 0) {
            alert('📢 No quizzes available! Please create a quiz first.');
            this.showCreateQuiz();
            return;
        }
        this.showHome();
    },

    startQuiz(quizId) {
        this.currentQuiz = this.quizzes.find(q => q.id === quizId);
        if (!this.currentQuiz) return;

        this.userAnswers = new Array(this.currentQuiz.questions.length).fill(null);
        this.currentQuestionIndex = 0;
        
        // Timer: 30 seconds per question
        this.timeLeft = this.currentQuiz.questions.length * 30;
        
        if (this.quizTimer) clearInterval(this.quizTimer);
        this.quizTimer = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft--;
                const timerElement = document.getElementById('timer');
                if (timerElement) {
                    const minutes = Math.floor(this.timeLeft / 60);
                    const seconds = this.timeLeft % 60;
                    timerElement.innerHTML = `<i class="fas fa-hourglass-half"></i> ${minutes}:${seconds.toString().padStart(2, '0')}`;
                }
                if (this.timeLeft === 0) {
                    clearInterval(this.quizTimer);
                    this.submitQuiz();
                }
            }
        }, 1000);

        this.showQuestion();
    },

    showQuestion() {
        const question = this.currentQuiz.questions[this.currentQuestionIndex];
        const progress = ((this.currentQuestionIndex + 1) / this.currentQuiz.questions.length) * 100;

        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="card question-display">
                <div class="timer" id="timer">
                    <i class="fas fa-hourglass-half"></i> ${Math.floor(this.timeLeft / 60)}:${(this.timeLeft % 60).toString().padStart(2, '0')}
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div style="margin-bottom: 20px; color: #667eea; font-weight: bold;">
                    <i class="fas fa-question-circle"></i> Question ${this.currentQuestionIndex + 1} of ${this.currentQuiz.questions.length}
                </div>
                <h2 style="margin-bottom: 30px; font-size: 24px;">${this.escapeHtml(question.text)}</h2>
                <div id="optionsContainer"></div>
                <div style="display: flex; gap: 15px; margin-top: 30px;">
                    <button class="btn" onclick="quizApp.previousQuestion()" ${this.currentQuestionIndex === 0 ? 'disabled' : ''}>
                        <i class="fas fa-arrow-left"></i> Previous
                    </button>
                    <button class="btn btn-primary" onclick="quizApp.nextQuestion()" style="flex: 1;">
                        ${this.currentQuestionIndex === this.currentQuiz.questions.length - 1 ? '<i class="fas fa-check"></i> Submit Quiz' : '<i class="fas fa-arrow-right"></i> Next Question'}
                    </button>
                </div>
            </div>
        `;

        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = question.options.map((option, idx) => `
            <div class="option-radio" onclick="quizApp.selectAnswer(${idx})">
                <input type="radio" name="answer" value="${idx}" ${this.userAnswers[this.currentQuestionIndex] === idx ? 'checked' : ''}>
                <label>${String.fromCharCode(65 + idx)}. ${this.escapeHtml(option)}</label>
            </div>
        `).join('');
    },

    selectAnswer(answerIndex) {
        this.userAnswers[this.currentQuestionIndex] = answerIndex;
        const radios = document.querySelectorAll('input[name="answer"]');
        radios.forEach((radio, idx) => {
            radio.checked = idx === answerIndex;
        });
        
        // Add bounce animation
        const selectedDiv = radios[answerIndex]?.closest('.option-radio');
        if (selectedDiv) {
            selectedDiv.style.transform = 'scale(1.02)';
            setTimeout(() => {
                selectedDiv.style.transform = '';
            }, 200);
        }
    },

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.showQuestion();
        }
    },

    nextQuestion() {
        if (this.userAnswers[this.currentQuestionIndex] === null) {
            alert('⚠️ Please select an answer before continuing!');
            return;
        }

        if (this.currentQuestionIndex === this.currentQuiz.questions.length - 1) {
            this.submitQuiz();
        } else {
            this.currentQuestionIndex++;
            this.showQuestion();
        }
    },

    submitQuiz() {
        if (this.quizTimer) clearInterval(this.quizTimer);

        let score = 0;
        const results = [];

        this.currentQuiz.questions.forEach((question, idx) => {
            const userAnswer = this.userAnswers[idx];
            const isCorrect = userAnswer === question.correct;
            if (isCorrect) score++;

            results.push({
                question: question.text,
                userAnswer: userAnswer !== null ? question.options[userAnswer] : 'Not answered',
                correctAnswer: question.options[question.correct],
                isCorrect: isCorrect
            });
        });

        const percentage = (score / this.currentQuiz.questions.length) * 100;
        this.showResults(score, this.currentQuiz.questions.length, percentage, results);
    },

    showResults(score, total, percentage, results) {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="card result-card">
                <h1 style="font-size: 36px; margin-bottom: 20px;">🎉 Quiz Complete! 🎉</h1>
                <div class="score-circle" style="background: conic-gradient(#667eea 0deg ${percentage * 3.6}deg, #e0e0e0 ${percentage * 3.6}deg 360deg)">
                    <div class="score-inner">
                        ${score}/${total}
                    </div>
                </div>
                <h2 style="margin: 20px 0;">Score: ${percentage.toFixed(1)}%</h2>
                <div style="margin: 30px 0; text-align: left;">
                    <h3><i class="fas fa-chart-line"></i> Detailed Results:</h3>
                    ${results.map((result, idx) => `
                        <div class="result-item ${result.isCorrect ? 'result-correct' : 'result-wrong'}">
                            <strong><i class="fas fa-question"></i> Q${idx + 1}: ${this.escapeHtml(result.question)}</strong><br>
                            <span><i class="fas fa-user-answer"></i> Your answer: ${this.escapeHtml(result.userAnswer)}</span><br>
                            <span><i class="fas fa-check-circle"></i> Correct answer: ${this.escapeHtml(result.correctAnswer)}</span><br>
                            ${result.isCorrect ? '✅ Correct!' : '❌ Wrong!'}
                        </div>
                    `).join('')}
                </div>
                <div class="flex justify-center gap-15">
                    <button class="btn btn-primary" onclick="quizApp.showHome()">
                        <i class="fas fa-home"></i> Back to Home
                    </button>
                    <button class="btn btn-secondary" onclick="quizApp.showTakeQuiz()">
                        <i class="fas fa-play"></i> Take Another Quiz
                    </button>
                </div>
            </div>
        `;

        // Confetti for high scores
        if (percentage >= 70) {
            this.createConfetti();
        }
    },

    createConfetti() {
        for (let i = 0; i < 150; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-10px';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: `translateY(0) rotate(0deg)`, opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
            ], {
                duration: Math.random() * 3000 + 2000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', (e) => {
    if (quizApp.currentQuiz && document.querySelector('.question-display')) {
        if (e.key === 'ArrowLeft') quizApp.previousQuestion();
        if (e.key === 'ArrowRight') quizApp.nextQuestion();
        if (e.key >= '1' && e.key <= '4') {
            const answerIndex = parseInt(e.key) - 1;
            quizApp.selectAnswer(answerIndex);
        }
    }
});

// ========== INITIALIZE APP ==========
quizApp.init();