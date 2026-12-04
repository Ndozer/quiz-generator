let currentCorrectAnswer = '';
let currentTopic = '';
let hasAnswered = false;

const categoryMap = {
    science: 17,
    computers: 18,
    math: 19,
    mythology: 20,
    sports: 21,
    geography: 22,
    history: 23,
};

document.getElementById('generate').addEventListener('click', () => {
    const topic = document.getElementById('topic-input').value.trim();
    if (!topic) {
        alert('Please enter a topic first!');
        return;
    }

    currentTopic = topic;
    displayQuiz();
});

async function generateQuizFromAPI(topic) {
    const categoryId = categoryMap[topic.toLowerCase().trim()];
    if (!categoryId) {
        throw new Error(`Topic "${topic}" is not supported.`);
    }

    const response = await fetch(
        `https://opentdb.com/api.php?amount=1&category=${categoryId}&type=multiple`
    );
    const data = await response.json();
    if (data.response_code !== 0) {
        throw new Error('Could not retrieve quiz data.');
    }

    const item = data.results[0];
    const choices = [...item.incorrect_answers];
    const answerPosition = Math.floor(Math.random() * (choices.length + 1));
    choices.splice(answerPosition, 0, item.correct_answer);

    return {
        question: item.question,
        choices,
        answer: item.correct_answer,
        difficulty: item.difficulty,
    };
}

async function displayQuiz() {
    const display = document.getElementById('response');
    display.innerHTML = '<p>Loading question...</p>';
    hasAnswered = false;

    try {
        const quiz = await generateQuizFromAPI(currentTopic);
        currentCorrectAnswer = quiz.answer;
        display.innerHTML = `
            <section>
                <span>${quiz.difficulty}</span>
                <h3>${quiz.question}</h3>
                <ul>
                    ${quiz.choices
                        .map(
                            (choice) => `
                                <li class="quiz-choice" data-choice="${choice.replace(/"/g, '&quot;')}">
                                    ${choice}
                                </li>
                            `
                        )
                        .join('')}
                </ul>
                <button id="next-btn" style="display: none">Next</button>
            </section>
        `;

        display.querySelectorAll('.quiz-choice').forEach((element) => {
            element.addEventListener('click', () => {
                checkAnswer(element, element.dataset.choice);
            });
        });
        document.getElementById('next-btn').addEventListener('click', displayQuiz);
    } catch (error) {
        display.innerHTML = '';
        alert(error.message);
    }
}

function checkAnswer(selected, choice) {
    if (hasAnswered) {
        return;
    }
    hasAnswered = true;

    const choices = document.querySelectorAll('.quiz-choice');
    if (choice === currentCorrectAnswer) {
        selected.style.color = '#065f46';
        selected.style.backgroundColor = '#ecfdf5';
    } else {
        selected.style.color = '#991b1b';
        selected.style.backgroundColor = '#fef2f2';

        choices.forEach((element) => {
            if (element.textContent.trim() === currentCorrectAnswer) {
                element.style.color = '#065f46';
                element.style.backgroundColor = '#ecfdf5';
            }
        });
    }

    choices.forEach((element) => {
        element.style.pointerEvents = 'none';
    });
    document.getElementById('next-btn').style.display = 'block';
}
