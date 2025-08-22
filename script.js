class QuizApp {
    constructor() {
        this.questions = [];
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.timeLeft = 30;
        this.timer = null;
        this.isQuizComplete = false;
        this.soundEnabled = false; // Start with sound off
        this.backgroundMusicInterval = null;
        this.backgroundMusicController = null;
        
        this.initializeElements();
        this.bindEvents();
        this.initializeAudio();
        this.loadQuestionsFromAPI();
    }
    
    initializeElements() {
        // Screen elements
        this.homeScreen = document.getElementById('home-screen');
        this.quizScreen = document.getElementById('quiz-screen');
        this.resultsScreen = document.getElementById('results-screen');
        this.loseScreen = document.getElementById('lose-screen');
        
        // Quiz elements
        this.questionText = document.getElementById('question-text');
        this.optionsContainer = document.getElementById('options-container');
        this.questionNumber = document.getElementById('question-number');
        this.totalQuestions = document.getElementById('total-questions');
        this.timerElement = document.getElementById('timer');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        
        // Navigation buttons
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.submitBtn = document.getElementById('submit-btn');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.homeBtn = document.getElementById('home-btn');
        this.tryAgainBtn = document.getElementById('try-again-btn');
        this.loseHomeBtn = document.getElementById('lose-home-btn');
        this.toggleSoundBtn = document.getElementById('toggle-sound');
        this.hintBtn = document.getElementById('hint-btn');
        
        // Hint elements
        this.hintContainer = document.getElementById('hint-container');
        this.hintText = document.getElementById('hint-text');
        
        // Skeleton loading elements
        this.skeletonLoading = document.getElementById('skeleton-loading');
        
        // Loading indicator
        this.loadingIndicator = document.getElementById('loading-indicator');
        this.questionSource = document.getElementById('question-source');
        this.categorySelect = document.getElementById('category-select');


        
        // Results elements
        this.scorePercentage = document.getElementById('score-percentage');
        this.scoreFraction = document.getElementById('score-fraction');
        this.correctCount = document.getElementById('correct-count');
        this.incorrectCount = document.getElementById('incorrect-count');
        this.answersReview = document.getElementById('answers-review');
        this.winMessage = document.getElementById('win-message');
        this.loseMessage = document.getElementById('lose-message');
        
        // Lose screen elements
        this.loseQuestionNumber = document.getElementById('lose-question-number');
        this.loseQuestionText = document.getElementById('lose-question-text');
        this.loseCorrectAnswer = document.getElementById('lose-correct-answer');
        
        // Set total questions (will be updated when quiz starts)
        this.totalQuestions.textContent = "10";
        
        // Set initial sound button text
        if (this.toggleSoundBtn) {
            this.toggleSoundBtn.textContent = '🔇';
        }
        

    }
    
    initializeAudio() {
        // Initialize audio generator
        this.audioGenerator = new AudioGenerator();
        
        // Audio elements (fallback)
        this.backgroundMusic = document.getElementById('background-music');
        this.correctSound = document.getElementById('correct-sound');
        this.wrongSound = document.getElementById('wrong-sound');
        this.timeUpSound = document.getElementById('time-up-sound');
        
        // Set volume levels
        if (this.backgroundMusic) this.backgroundMusic.volume = 0.3;
        if (this.correctSound) this.correctSound.volume = 0.5;
        if (this.wrongSound) this.wrongSound.volume = 0.5;
        if (this.timeUpSound) this.timeUpSound.volume = 0.6;
        
        // Resume audio context on user interaction
        this.resumeAudioContext();
    }
    
    resumeAudioContext() {
        // Resume audio context when user interacts
        if (this.audioGenerator && this.audioGenerator.audioContext) {
            if (this.audioGenerator.audioContext.state === 'suspended') {
                this.audioGenerator.audioContext.resume();
            }
        }
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => {
            this.resumeAudioContext();
            this.startQuiz();
        });
        this.prevBtn.addEventListener('click', () => this.previousQuestion());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        this.submitBtn.addEventListener('click', () => this.submitQuiz());
        this.restartBtn.addEventListener('click', () => this.restartQuiz());
        this.homeBtn.addEventListener('click', () => this.goHome());
        this.tryAgainBtn.addEventListener('click', () => this.tryAgain());
        this.loseHomeBtn.addEventListener('click', () => this.goHome());
        this.toggleSoundBtn.addEventListener('click', () => {
            this.resumeAudioContext();
            this.toggleSound();
        });
        this.hintBtn.addEventListener('click', () => this.toggleHint());
        
        // Add category change event
        if (this.categorySelect) {
            this.categorySelect.addEventListener('change', () => {
                // Show loading feedback immediately
                if (this.questionSource) {
                    const selectedCategory = this.categorySelect.value;
                    const categoryName = this.getCategoryName(selectedCategory);
                    this.questionSource.textContent = `Loading ${categoryName} questions...`;
                }
                
                // Load new questions for the selected category
                this.loadQuestionsFromAPI().then(() => {
                    

                    
                                         // Show success message briefly
                     if (this.questionSource) {
                         const selectedCategory = this.categorySelect.value;
                         const categoryName = this.getCategoryName(selectedCategory);
                         this.questionSource.textContent = `✅ ${categoryName} questions loaded!`;
                         
                         // Reset to normal text after 2 seconds
                         setTimeout(() => {
                             this.questionSource.textContent = `${categoryName}`;
                         }, 2000);
                     }
                });
            });
        }
    }
    
    toggleSound() {
        // Toggle background music only (other sounds always play)
        this.soundEnabled = !this.soundEnabled;
        this.toggleSoundBtn.textContent = this.soundEnabled ? '🎵' : '🔇';
        
        if (this.soundEnabled) {
            if (this.audioGenerator && this.audioGenerator.audioContext) {
                this.backgroundMusicController = this.audioGenerator.generateBackgroundMusic();
            } else if (this.backgroundMusic) {
                this.backgroundMusic.play().catch(() => {});
            }
        } else {
            // Stop background music only
            if (this.backgroundMusic) {
                this.backgroundMusic.pause();
            }
            // Stop generated background music
            if (this.backgroundMusicController) {
                this.backgroundMusicController.stop();
                this.backgroundMusicController = null;
            }
        }
    }
    
    playSound(soundType) {
        // Always play sounds regardless of background music setting
        // Sound toggle only controls background music, not effect sounds
        
        // Use audio generator if available
        if (this.audioGenerator && this.audioGenerator.audioContext) {
            switch(soundType) {
                case 'correct':
                    this.audioGenerator.generateCorrectSound();
                    break;
                case 'wrong':
                    this.audioGenerator.generateWrongSound();
                    break;
                case 'timeUp':
                    this.audioGenerator.generateTimeUpSound();
                    break;
                case 'tick':
                    this.audioGenerator.generateTickSound();
                    break;
            }
        } else {
            // Fallback to HTML audio elements
            switch(soundType) {
                case 'correct':
                    if (this.correctSound) {
                        this.correctSound.currentTime = 0;
                        this.correctSound.play().catch(() => {});
                    }
                    break;
                case 'wrong':
                    if (this.wrongSound) {
                        this.wrongSound.currentTime = 0;
                        this.wrongSound.play().catch(() => {});
                    }
                    break;
                case 'timeUp':
                    if (this.timeUpSound) {
                        this.timeUpSound.currentTime = 0;
                        this.timeUpSound.play().catch(() => {});
                    }
                    break;
                case 'tick':
                    // Simple tick sound using existing audio
                    if (this.correctSound) {
                        this.correctSound.currentTime = 0;
                        this.correctSound.play().catch(() => {});
                    }
                    break;
            }
        }
    }
    
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        document.getElementById(screenId).classList.add('active');
    }
    
    async loadQuestionsFromAPI() {
        try {
            // Show loading indicator on question screen if we're there
            if (this.quizScreen.classList.contains('active')) {
                this.showSkeletonLoading();
            }
            
            if (this.questionSource) {
                this.questionSource.textContent = 'Loading from API...';
            }
            
            // Get selected category
            const selectedCategory = this.categorySelect ? this.categorySelect.value : 'general';
            
            // Build API URL with category
            let apiUrl = 'https://opentdb.com/api.php?amount=10&type=multiple';
            if (selectedCategory !== 'general') {
                apiUrl += `&category=${selectedCategory}`;
            }
            
            // Using Open Trivia Database API for exactly 10 questions
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.response_code === 0 && data.results) {
                // Enhanced randomization: create options, shuffle them, then find correct index
                this.originalQuestions = data.results.map((item, index) => {
                    // Create options array with correct answer first, then shuffle
                    const options = [item.correct_answer, ...item.incorrect_answers];
                    const shuffledOptions = this.shuffleArray(options);
                    
                    // Find the correct answer index after shuffling
                    const correctIndex = shuffledOptions.indexOf(this.decodeHtmlEntities(item.correct_answer));
                    
                    return {
                        question: this.decodeHtmlEntities(item.question) + '?', // Add question mark
                        options: shuffledOptions,
                        correct: correctIndex, // Use the correct index after shuffling
                        hint: this.generateHint(item.question, item.correct_answer) // Add hint
                    };
                });
                
                console.log('Questions loaded from API:', this.originalQuestions.length);
                
                // Additional randomization: shuffle the questions array itself
                this.originalQuestions = this.shuffleArray(this.originalQuestions);
                
                if (this.questionSource) {
                    const categoryName = this.getCategoryName(selectedCategory);
                    this.questionSource.textContent = `${categoryName}`;
                }
            } else {
                // Fallback to default questions if API fails
                console.warn('API returned invalid data, using fallback questions');
                this.loadFallbackQuestions();
            }
        } catch (error) {
            console.error('Failed to load questions from API:', error);
            console.log('Using fallback questions instead');
            this.loadFallbackQuestions();
        } finally {
            // Hide skeleton loading if we're on quiz screen
            if (this.quizScreen.classList.contains('active')) {
                this.hideSkeletonLoading();
            }
        }
    }
    

    
    generateHint(question, correctAnswer) {
        // Generate a hint based on the question and correct answer
        const questionLower = question.toLowerCase();
        const answerLower = correctAnswer.toLowerCase();
        
        if (questionLower.includes('capital')) {
            return 'Think about the main city of this country';
        } else if (questionLower.includes('planet')) {
            return 'Consider the color mentioned in the question';
        } else if (questionLower.includes('ocean')) {
            return 'Think about the largest body of water';
        } else if (questionLower.includes('paint') || questionLower.includes('artist')) {
            return 'This person was a famous Renaissance artist';
        } else if (questionLower.includes('chemical') || questionLower.includes('symbol')) {
            return 'Look at the periodic table for this element';
        } else if (questionLower.includes('country')) {
            return 'Consider unique animals or landmarks';
        } else if (questionLower.includes('mammal')) {
            return 'Think about size and habitat';
        } else if (questionLower.includes('author') || questionLower.includes('wrote')) {
            return 'This person was a famous playwright';
        } else if (questionLower.includes('sun') || questionLower.includes('star')) {
            return 'Consider what stars are made of';
        } else if (questionLower.includes('programming') || questionLower.includes('language')) {
            return 'HTML and CSS are markup languages, not programming languages';
        } else {
            return 'Read the question carefully and think about the context';
        }
    }
    
    loadFallbackQuestions() {
        this.originalQuestions = [
            {
                question: "What is the capital of France?",
                options: ["London", "Berlin", "Paris", "Madrid"],
                correct: 2,
                hint: "Think about the main city of this country"
            },
            {
                question: "Which planet is known as the Red Planet?",
                options: ["Venus", "Mars", "Jupiter", "Saturn"],
                correct: 1,
                hint: "Consider the color mentioned in the question"
            },
            {
                question: "What is the largest ocean on Earth?",
                options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
                correct: 3,
                hint: "Think about the largest body of water"
            },
            {
                question: "Who painted the Mona Lisa?",
                options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
                correct: 2,
                hint: "This person was a famous Renaissance artist"
            },
            {
                question: "What is the chemical symbol for gold?",
                options: ["Ag", "Au", "Fe", "Cu"],
                correct: 1,
                hint: "Look at the periodic table for this element"
            },
            {
                question: "Which country is home to the kangaroo?",
                options: ["New Zealand", "Australia", "South Africa", "India"],
                correct: 1,
                hint: "Consider unique animals or landmarks"
            },
            {
                question: "What is the largest mammal in the world?",
                options: ["African Elephant", "Blue Whale", "Giraffe", "Polar Bear"],
                correct: 1,
                hint: "Think about size and habitat"
            },
            {
                question: "Who wrote 'Romeo and Juliet'?",
                options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
                correct: 1,
                hint: "This person was a famous playwright"
            },
            {
                question: "What is the main component of the sun?",
                options: ["Liquid Lava", "Molten Iron", "Hot Gases", "Solid Rock"],
                correct: 2,
                hint: "Consider what stars are made of"
            },
            {
                question: "Which of these is a programming language?",
                options: ["HTML", "CSS", "JavaScript", "All of the above"],
                correct: 2,
                hint: "HTML and CSS are markup languages, not programming languages"
            }
        ];
        
        // Shuffle the fallback questions to ensure random distribution
        this.originalQuestions = this.shuffleArray(this.originalQuestions);
        
        if (this.questionSource) {
            const selectedCategory = this.categorySelect ? this.categorySelect.value : 'general';
            const categoryName = this.getCategoryName(selectedCategory);
            this.questionSource.textContent = `${categoryName}`;
        }
    }
    
    decodeHtmlEntities(text) {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = text;
        return textarea.value;
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[i], shuffled[j]];
        }
        return shuffled;
    }
    
    shuffleQuestions() {
        // Create a copy of original questions
        const shuffled = [...this.originalQuestions];
        
        // Fisher-Yates shuffle algorithm for questions
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        // Use all questions for the quiz (10 total)
        this.questions = shuffled;
        
        // Shuffle options within each question and update correct answer index
        this.questions.forEach(question => {
            this.shuffleOptions(question);
        });
        
        // Update total questions display
        this.totalQuestions.textContent = this.questions.length;
        
        // Reset user answers array
        this.userAnswers = new Array(this.questions.length).fill(null);
    }
    
    shuffleOptions(question) {
        const originalOptions = [...question.options];
        const correctAnswer = originalOptions[question.correct];
        
        // Fisher-Yates shuffle for options
        for (let i = originalOptions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [originalOptions[i], originalOptions[j]] = [originalOptions[j], originalOptions[i]];
        }
        
        // Update question with shuffled options
        question.options = originalOptions;
        
        // Update correct answer index after shuffling
        question.correct = originalOptions.indexOf(correctAnswer);
        
        // Ensure the correct answer index is valid
        if (question.correct === -1) {
            console.warn('Correct answer not found in shuffled options, resetting to 0');
            question.correct = 0;
        }
    }
    
    startQuiz() {
        // Check if questions are loaded
        if (!this.originalQuestions || this.originalQuestions.length === 0) {
            alert('Questions are still loading. Please wait a moment and try again.');
            return;
        }
        
        // Show quiz screen first
        this.showScreen('quiz-screen');
        
        // Show skeleton loading while preparing questions
        this.showSkeletonLoading();
        
        // Shuffle questions for this quiz session
        this.shuffleQuestions();
        
        this.currentQuestion = 0;
        this.timeLeft = 30;
        this.isQuizComplete = false;
        
        // Simulate loading time for better UX
        setTimeout(() => {
            this.hideSkeletonLoading();
            this.displayQuestion();
            this.startTimer();
            this.updateProgress();
        }, 800);
        
        // Start background music
        if (this.soundEnabled) {
            if (this.audioGenerator && this.audioGenerator.audioContext) {
                this.backgroundMusicController = this.audioGenerator.generateBackgroundMusic();
            } else if (this.backgroundMusic) {
                this.backgroundMusic.play().catch(() => {});
            }
        }
    }
    
    displayQuestion() {
        const question = this.questions[this.currentQuestion];
        
        this.questionText.textContent = question.question;
        this.questionNumber.textContent = this.currentQuestion + 1;
        
        // Reset timer for new question
        this.timeLeft = 30;
        this.timerElement.textContent = this.timeLeft;
        this.timerContainer = document.querySelector('.timer-container');
        this.timerContainer.classList.remove('warning');
        
        // Hide hint for new question
        if (this.hintContainer) {
            this.hintContainer.style.display = 'none';
        }
        if (this.hintBtn) {
            this.hintBtn.textContent = '💡 Show Hint';
        }
        
        // Clear previous options
        this.optionsContainer.innerHTML = '';
        
        // Create option elements
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.innerHTML = `
                <span class="option-label">${String.fromCharCode(65 + index)}.</span>
                ${option}
            `;
            
            // Mark as selected if user has answered
            if (this.userAnswers[this.currentQuestion] === index) {
                optionElement.classList.add('selected');
                optionElement.classList.add('locked'); // Lock selected answers
            }
            
            optionElement.addEventListener('click', () => this.selectOption(index));
            this.optionsContainer.appendChild(optionElement);
        });
        
        this.updateNavigationButtons();
    }
    
    selectOption(optionIndex) {
        // Check if this question is already answered
        if (this.userAnswers[this.currentQuestion] !== null) {
            return; // Don't allow changing answers
        }
        
        // Remove previous selection
        this.optionsContainer.querySelectorAll('.option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Mark new selection and lock it
        this.optionsContainer.children[optionIndex].classList.add('selected');
        this.optionsContainer.children[optionIndex].classList.add('locked');
        
        // Store user answer
        this.userAnswers[this.currentQuestion] = optionIndex;
        
        // Play sound based on correctness
        const isCorrect = optionIndex === this.questions[this.currentQuestion].correct;
        this.playSound(isCorrect ? 'correct' : 'wrong');
        
        // Auto-advance to next question after a short delay
        setTimeout(() => {
            if (this.currentQuestion < this.questions.length - 1) {
                this.nextQuestion();
            }
        }, 1000);
    }
    
    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.displayQuestion();
            this.updateProgress();
        }
    }
    
    nextQuestion() {
        if (this.currentQuestion < this.questions.length - 1) {
            this.currentQuestion++;
            this.displayQuestion();
            this.updateProgress();
        }
    }
    
    updateNavigationButtons() {
        this.prevBtn.disabled = this.currentQuestion === 0;
        this.nextBtn.style.display = this.currentQuestion === this.questions.length - 1 ? 'none' : 'inline-block';
        this.submitBtn.style.display = this.currentQuestion === this.questions.length - 1 ? 'inline-block' : 'none';
    }
    
    updateProgress() {
        const progress = ((this.currentQuestion + 1) / this.questions.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.timerElement.textContent = this.timeLeft;
            
            // Add warning animation and ticking sound when time is running low
            if (this.timeLeft <= 10) {
                this.timerContainer.classList.add('warning');
                this.playSound('tick');
            }
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }
    
    timeUp() {
        this.stopTimer();
        this.playSound('timeUp');
        this.showLoseScreen();
    }
    
    showLoseScreen() {
        const currentQuestion = this.questions[this.currentQuestion];
        
        this.loseQuestionNumber.textContent = this.currentQuestion + 1;
        this.loseQuestionText.textContent = currentQuestion.question;
        this.loseCorrectAnswer.textContent = currentQuestion.options[currentQuestion.correct];
        
        this.showScreen('lose-screen');
    }
    
    tryAgain() {
        // Load new questions before trying again
        this.loadQuestionsFromAPI().then(() => {
            this.startQuiz();
        });
        if (this.questionSource) {
            const selectedCategory = this.categorySelect ? this.categorySelect.value : 'general';
            const categoryName = this.getCategoryName(selectedCategory);
            this.questionSource.textContent = `Loading new ${categoryName} questions...`;
        }
    }
    
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    
    submitQuiz() {
        this.stopTimer();
        this.isQuizComplete = true;
        this.calculateResults();
        this.showResults();
    }
    
    calculateResults() {
        let correct = 0;
        let incorrect = 0;
        
        this.userAnswers.forEach((answer, index) => {
            if (answer === this.questions[index].correct) {
                correct++;
            } else {
                incorrect++;
            }
        });
        
        this.results = {
            correct,
            incorrect,
            total: this.questions.length,
            percentage: Math.round((correct / this.questions.length) * 100)
        };
    }
    
    showResults() {
        this.showScreen('results-screen');
        
        // Update score display
        this.scorePercentage.textContent = `${this.results.percentage}%`;
        this.scoreFraction.textContent = `${this.results.correct}/${this.results.total}`;
        this.correctCount.textContent = this.results.correct;
        this.incorrectCount.textContent = this.results.incorrect;
        
        // Show win/lose message based on 70% threshold
        if (this.results.percentage >= 70) {
            // Winner!
            if (this.winMessage) {
                this.winMessage.style.display = 'block';
            }
            if (this.loseMessage) {
                this.loseMessage.style.display = 'none';
            }
            // Play winning sound
            if (this.audioGenerator && this.audioGenerator.audioContext) {
                this.audioGenerator.generateWinSound();
            } else {
                this.playSound('correct'); // Fallback to regular correct sound
            }
        } else {
            // Loser
            if (this.loseMessage) {
                this.loseMessage.style.display = 'block';
            }
            if (this.winMessage) {
                this.winMessage.style.display = 'none';
            }
            // Play losing sound
            if (this.audioGenerator && this.audioGenerator.audioContext) {
                this.audioGenerator.generateLoseSound();
            } else {
                this.playSound('wrong'); // Fallback to regular wrong sound
            }
        }
        
        // Generate answers review
        this.generateAnswersReview();
    }
    
    generateAnswersReview() {
        this.answersReview.innerHTML = '';
        
        this.questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = userAnswer === question.correct;
            
            const reviewItem = document.createElement('div');
            reviewItem.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
            
            const userAnswerText = userAnswer !== null ? question.options[userAnswer] : 'Not answered';
            const correctAnswerText = question.options[question.correct];
            
            reviewItem.innerHTML = `
                <div class="review-question">${index + 1}. ${question.question}</div>
                <div class="review-answer ${isCorrect ? 'correct' : 'incorrect'}">
                    Your answer: ${userAnswerText}
                </div>
                ${!isCorrect ? `<div class="review-answer correct">Correct answer: ${correctAnswerText}</div>` : ''}
            `;
            
            this.answersReview.appendChild(reviewItem);
        });
    }
    
    restartQuiz() {
        // Load new questions before restarting
        this.loadQuestionsFromAPI().then(() => {
            this.startQuiz();
        });
        if (this.questionSource) {
            const selectedCategory = this.categorySelect ? this.categorySelect.value : 'general';
            const categoryName = this.getCategoryName(selectedCategory);
            this.questionSource.textContent = `Loading new ${categoryName} questions...`;
        }
    }
    
    goHome() {
        this.stopTimer();
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
            this.backgroundMusic.currentTime = 0;
        }
        if (this.backgroundMusicController) {
            this.backgroundMusicController.stop();
            this.backgroundMusicController = null;
        }
        this.showScreen('home-screen');
        
        // Automatically load new questions when going home
        this.loadQuestionsFromAPI();
        if (this.questionSource) {
            const selectedCategory = this.categorySelect ? this.categorySelect.value : 'general';
            const categoryName = this.getCategoryName(selectedCategory);
            this.questionSource.textContent = `Loading new ${categoryName} questions...`;
        }
    }

    toggleHint() {
        if (this.hintContainer && this.hintText) {
            const isVisible = this.hintContainer.style.display !== 'none';
            
            if (isVisible) {
                this.hintContainer.style.display = 'none';
                this.hintBtn.textContent = '💡 Show Hint';
            } else {
                this.hintContainer.style.display = 'block';
                this.hintBtn.textContent = '💡 Hide Hint';
                
                // Show the hint for current question
                const currentQuestion = this.questions[this.currentQuestion];
                if (currentQuestion && currentQuestion.hint) {
                    this.hintText.textContent = currentQuestion.hint;
                }
            }
        }
    }



    getCategoryName(categoryValue) {
        const categories = {
            'general': 'General Knowledge',
            '9': 'Science',
            '18': 'Computer Science',
            '23': 'History',
            '17': 'Science & Nature',
            '22': 'Geography',
            '12': 'Music',
            '14': 'Television',
            '15': 'Video Games',
            '27': 'Animals'
        };
        return categories[categoryValue] || 'General Knowledge';
    }
    
    showSkeletonLoading() {
        if (this.skeletonLoading) {
            this.skeletonLoading.style.display = 'block';
        }
        if (this.optionsContainer) {
            this.optionsContainer.style.display = 'none';
        }
    }
    
    hideSkeletonLoading() {
        if (this.skeletonLoading) {
            this.skeletonLoading.style.display = 'none';
        }
        if (this.optionsContainer) {
            this.optionsContainer.style.display = 'block';
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
});
