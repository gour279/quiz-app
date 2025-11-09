let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;

const startBtn = document.getElementById("start-btn");
const startScreen = document.getElementById("start-screen");
const quizContainer = document.querySelector(".quiz-container");
const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const timerEl = document.getElementById("timer");

const API_KEY = "YOUR_API_KEY_HERE"; // from quizapi.io

// Decode HTML entities
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Start Quiz
startBtn.addEventListener("click", async() => {
    const category = document.getElementById("category").value;
    const difficulty = document.getElementById("difficulty").value;

    startScreen.style.display = "none";
    quizContainer.style.display = "block";

    if (category === "18") {
        await fetchComputerQuestions(); // from quizapi.io
    } else {
        await fetchGeneralQuestions(category, difficulty); // from opentdb
    }
});

async function fetchGeneralQuestions(category, difficulty) {
    const res = await fetch(
        `https://opentdb.com/api.php?amount=10&type=multiple&category=${category}&difficulty=${difficulty}`
    );
    const data = await res.json();
    questions = data.results.map(q => {
        const answers = [...q.incorrect_answers, q.correct_answer].sort(
            () => Math.random() - 0.5
        );
        return {
            question: decodeHtml(q.question),
            answers: answers.map(a => ({
                text: decodeHtml(a),
                correct: a === q.correct_answer,
            })),
        };
    });
    startQuiz();
}

async function fetchComputerQuestions() {
    const apiKey = "8uHEWhz4m7MgXppjGd3xHxLNPgekn6AHR5QwCSem"; // replace this with your QuizAPI.io key
    const url = `https://quizapi.io/api/v1/questions?apiKey=${apiKey}&category=code&limit=10`;

    try {
        // Show loading message while fetching
        questionEl.innerText = "Loading Computer questions...";
        const response = await fetch(url);

        // If request fails (like 401 Unauthorized), throw error
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            questionEl.innerText = "No Computer questions available. Try again later.";
            return;
        }

        questions = data.map(q => {
            const answers = Object.values(q.answers).filter(a => a !== null);
            const correctKey = Object.keys(q.correct_answers).find(
                k => q.correct_answers[k] === "true"
            );
            const correctAnswer = correctKey ?
                q.answers[correctKey.replace("_correct", "")] :
                null;

            return {
                question: q.question,
                answers: answers.map(a => ({
                    text: a,
                    correct: a === correctAnswer
                }))
            };
        });

        startQuiz();
    } catch (error) {
        console.error("Error fetching QuizAPI.io questions:", error);
        questionEl.innerText = "⚠️ Failed to load Computer questions. Check your API key.";
    }
}


function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    showQuestion();
}

function showQuestion() {
    resetState();
    startTimer();

    const currentQuestion = questions[currentQuestionIndex];
    questionEl.innerText = currentQuestion.question;

    currentQuestion.answers.forEach(answer => {
        const button = document.createElement("button");
        button.innerText = answer.text;
        if (answer.correct) button.dataset.correct = "true";
        button.addEventListener("click", selectAnswer);
        answersEl.appendChild(button);
    });

    progressText.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    progressBar.style.width = `${((currentQuestionIndex) / questions.length) * 100}%`;
}

function resetState() {
    nextBtn.style.display = "none";
    answersEl.innerHTML = "";
    clearInterval(timer);
    timeLeft = 15;
    timerEl.innerText = `Time: ${timeLeft}s`;
}

function selectAnswer(e) {
    clearInterval(timer);
    const selectedButton = e.target;
    const correct = selectedButton.dataset.correct === "true";
    if (correct) score++;

    Array.from(answersEl.children).forEach(button => {
        button.disabled = true;
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        } else if (button === selectedButton) {
            button.classList.add("wrong");
        }
    });

    nextBtn.style.display = "inline-block";
}

nextBtn.addEventListener("click", () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showScore();
    }
});

function showScore() {
    resetState();
    progressBar.style.width = "100%";
    questionEl.innerText = `Quiz Finished! 🎯 Your Score: ${score}/${questions.length} (${Math.round(
    (score / questions.length) * 100
  )}%)`;
    nextBtn.innerText = "Restart";
    nextBtn.style.display = "inline-block";
    nextBtn.onclick = () => location.reload();
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timerEl.innerText = `Time: ${timeLeft}s`;
        if (timeLeft <= 0) {
            clearInterval(timer);
            nextBtn.style.display = "inline-block";
        }
    }, 1000);
}