const timeSelect = document.getElementById('timeSelect');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const startBtn = document.getElementById('startBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const textArea = document.getElementById('textArea');
const timerDisplay = document.getElementById('timer');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const nextLinePreview = document.getElementById('nextLinePreview');
const motivationalQuote = document.getElementById('motivationalQuote');
const resultModal = document.getElementById('resultModal');
const finalWpm = document.getElementById('finalWpm');
const finalAccuracy = document.getElementById('finalAccuracy');
const finalIncorrectWords = document.getElementById('finalIncorrectWords');
const restartBtn = document.getElementById('restartBtn');

let words = [];
let lines = [];
let currentLineIndex = 0;
let correctWords = 0;
let incorrectWordCount = 0;
let startTime;
let timeLimit = parseInt(timeSelect.value);
let timer;
let isTestRunning = false;

const undoStacks = {};
const redoStacks = {};

const sampleWords = [
    "the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog", "sun", "rises",
    "in", "morning", "stars", "shine", "at", "night", "trees", "bloom", "rivers", "flow",
    "sky", "blue", "green", "forest", "wind", "blows", "clouds", "drift", "dreams", "fly"
];

const motivationalQuotes = [
    "Keep typing, you're getting faster!",
    "Every word counts, stay focused!",
    "Speed comes with practice, keep going!",
    "You're crushing it, one line at a time!",
    "Stay calm and type on!"
];

const sunIcon = `
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
`;

const moonIcon = `
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
`;

function generateText() {
    const wordsPerMinute = 250;
    const totalWords = Math.ceil(wordsPerMinute * (timeLimit / 60));
    words = Array.from({ length: totalWords }, () =>
        sampleWords[Math.floor(Math.random() * sampleWords.length)]
    );
    lines = [];
    for (let i = 0; i < words.length; i += 10) {
        lines.push(words.slice(i, i + 10));
    }
    currentLineIndex = 0;
    displayLine();
}

function displayLine() {
    if (currentLineIndex >= lines.length) {
        endTest();
        return;
    }

    const currentLine = lines[currentLineIndex];
    textArea.innerHTML = `
        <div class="line" id="line-${currentLineIndex}">
            ${currentLine.map(word => `<span class="word">${word}</span>`).join(' ')}
        </div>
        <input type="text" id="input-${currentLineIndex}" class="line-input" autocomplete="off" placeholder="Type this line..." ${isTestRunning ? '' : 'disabled'}>
    `;

    const input = document.getElementById(`input-${currentLineIndex}`);
    if (isTestRunning) {
        input.focus();
        undoStacks[currentLineIndex] = [''];
        redoStacks[currentLineIndex] = [];
        updateButtons();
        input.addEventListener('input', handleInput);
        input.addEventListener('keydown', handleKeydown);
    }

    document.querySelector(`#line-${currentLineIndex} .word:first-child`).classList.add('active');
    updateProgress();
}

function updateProgress() {
    const progress = lines.length > 0 ? (currentLineIndex / lines.length) * 100 : 0;
    progressFill.style.width = `${progress}%`;
    progressPercent.textContent = `${Math.round(progress)}%`;
    nextLinePreview.textContent = currentLineIndex + 1 < lines.length ? `Next: ${lines[currentLineIndex + 1].join(' ')}` : '';
    motivationalQuote.textContent = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
}

function handleInput(e) {
    const input = e.target;
    const text = input.value;
    const lineIndex = currentLineIndex;

    if (!undoStacks[lineIndex]) undoStacks[lineIndex] = [''];
    if (undoStacks[lineIndex][undoStacks[lineIndex].length - 1] !== text) {
        undoStacks[lineIndex].push(text);
        if (undoStacks[lineIndex].length > 50) undoStacks[lineIndex].shift(); 
        redoStacks[lineIndex] = [];
    }

    updateButtons();

    const currentLine = lines[lineIndex];
    const wordsElements = document.querySelector(`#line-${lineIndex}`).children;
    const inputWords = text.trim().split(' ').filter(w => w.length > 0);


    const previousTotalWords = inputWords.length > 0 ? inputWords.length - 1 : 0;
    for (let i = 0; i < Math.min(inputWords.length, currentLine.length); i++) {
        if (inputWords[i] === currentLine[i]) {
            if (i >= previousTotalWords) correctWords++; 
        } else {
            if (i >= previousTotalWords) incorrectWordCount++; 
        }
    }

    
    for (let i = 0; i < currentLine.length; i++) {
        const wordElement = wordsElements[i];
        wordElement.classList.remove('active', 'correct', 'incorrect');
        if (i < inputWords.length) {
            if (inputWords[i] === currentLine[i]) {
                wordElement.classList.add('correct');
            } else {
                wordElement.classList.add('incorrect');
            }
        } else if (i === inputWords.length) {
            wordElement.classList.add('active');
        }
    }
}

function handleKeydown(e) {
    const input = e.target;
    const text = input.value.trim();
    const lineIndex = currentLineIndex;

    if (e.key === 'Enter' && text.length > 0) {
        e.preventDefault();
        currentLineIndex++;
        displayLine(); 
    }

    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        const stack = undoStacks[lineIndex] || [];
        const redo = redoStacks[lineIndex] || [];
        if (stack.length > 1) {
            const last = stack.pop();
            if (redo.length === 0 || redo[redo.length - 1] !== last) {
                redo.push(last);
            }
            input.value = stack[stack.length - 1] || '';
            updateButtons();
            handleInput({ target: input });
        }
    }

    if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        const stack = undoStacks[lineIndex] || [];
        const redo = redoStacks[lineIndex] || [];
        if (redo.length > 0) {
            const redoValue = redo.pop();
            if (stack[stack.length - 1] !== redoValue) {
                stack.push(redoValue);
            }
            input.value = redoValue;
            updateButtons();
            handleInput({ target: input });
        }
    }
}

function updateButtons() {
    const stack = undoStacks[currentLineIndex] || [];
    const redo = redoStacks[currentLineIndex] || [];
    undoBtn.disabled = stack.length <= 1;
    redoBtn.disabled = redo.length === 0;
}

function startTest() {
    if (isTestRunning) return;
    isTestRunning = true;
    currentLineIndex = 0;
    correctWords = 0;
    incorrectWordCount = 0;
    startTime = Date.now();
    timeLimit = parseInt(timeSelect.value);
    timerDisplay.textContent = timeLimit;
    generateText();
    timer = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const timeLeft = timeLimit - elapsed;
    timerDisplay.textContent = timeLeft;
    if (timeLeft <= 0) {
        endTest();
    }
}

function endTest() {
    clearInterval(timer);
    isTestRunning = false;

    const elapsedSeconds = (Date.now() - startTime) / 1000;
    const elapsedMinutes = elapsedSeconds / 60;

    const inputs = document.querySelectorAll('.line-input');
    let totalTypedWords = 0;
    let totalCorrect = 0;
    let totalIncorrect = 0;

    inputs.forEach((input, index) => {
        const expectedWords = lines[index] || [];
        const typedWords = input.value.trim().split(' ').filter(Boolean);
        totalTypedWords += typedWords.length;

        for (let i = 0; i < typedWords.length; i++) {
            if (typedWords[i] === expectedWords[i]) {
                totalCorrect++;
            } else {
                totalIncorrect++;
            }
        }
    });

    const wpm = Math.round(totalCorrect / elapsedMinutes) || 0;
    const accuracy = totalTypedWords > 0 ? Math.round((totalCorrect / totalTypedWords) * 100) : 100;

    finalWpm.textContent = wpm;
    finalAccuracy.textContent = `${accuracy}%`;
    finalIncorrectWords.textContent = totalIncorrect;
    resultModal.style.display = 'flex';

    inputs.forEach(input => input.disabled = true);
}


timeSelect.addEventListener('change', () => {
    if (!isTestRunning) {
        timerDisplay.textContent = timeSelect.value;
        generateText();
    }
});

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    document.body.classList.toggle('dark');
    themeIcon.innerHTML = document.body.classList.contains('dark') ? moonIcon : sunIcon;
});

startBtn.addEventListener('click', startTest);

restartBtn.addEventListener('click', () => {
    resultModal.style.display = 'none';
    isTestRunning = false;
    timerDisplay.textContent = timeSelect.value;
    generateText();
});

undoBtn.addEventListener('click', () => {
    const input = document.getElementById(`input-${currentLineIndex}`);
    const stack = undoStacks[currentLineIndex] || [];
    const redo = redoStacks[currentLineIndex] || [];
    if (stack.length > 1) {
        const last = stack.pop();
        if (redo.length === 0 || redo[redo.length - 1] !== last) {
            redo.push(last);
        }
        input.value = stack[stack.length - 1] || '';
        updateButtons();
        handleInput({ target: input });
    }
});

redoBtn.addEventListener('click', () => {
    const input = document.getElementById(`input-${currentLineIndex}`);
    const redo = redoStacks[currentLineIndex] || [];
    const stack = undoStacks[currentLineIndex] || [];
    if (redo.length > 0) {
        const redoValue = redo.pop();
        if (stack[stack.length - 1] !== redoValue) {
            stack.push(redoValue);
        }
        input.value = redoValue;
        updateButtons();
        handleInput({ target: input });
    }
});

generateText();