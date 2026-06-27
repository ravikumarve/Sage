// API Configuration
const API_BASE_URL = '/api';

// Generate a random user ID for chat sessions
const USER_ID = 'user_' + Math.random().toString(36).substr(2, 9);

// DOM Elements
const explainBtn = document.getElementById('explain-btn');
const quizBtn = document.getElementById('quiz-btn');
const summarizeBtn = document.getElementById('summarize-btn');
const sendBtn = document.getElementById('send-btn');
const generateImageBtn = document.getElementById('generate-image-btn');
const chatInput = document.getElementById('chat-input');
const fileInput = document.getElementById('file-input');
const fileName = document.getElementById('file-name');
const themeToggle = document.getElementById('theme-toggle');

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initEventListeners();
    initSmoothScrolling();
    loadChatHistory();
});

function initEventListeners() {
    // Explain Concept
    explainBtn.addEventListener('click', handleExplain);
    
    // Generate Quiz
    quizBtn.addEventListener('click', handleQuiz);
    
    // Summarize Notes
    summarizeBtn.addEventListener('click', handleSummarize);
    
    // Chat
    sendBtn.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChat();
    });
    
    // Image Generation
    generateImageBtn.addEventListener('click', handleImageGeneration);
    document.getElementById('image-prompt').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleImageGeneration();
    });
    
    // File Upload
    fileInput.addEventListener('change', handleFileUpload);
    
    // Suggestion buttons
    document.querySelectorAll('.suggestion-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const question = e.target.dataset.question;
            chatInput.value = question;
            handleChat();
        });
    });
    
    // Navigation menu toggle
    document.querySelector('.menu-toggle').addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
}

function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                document.querySelector('.nav-links').classList.remove('active');
            }
        });
    });
}

// Handle File Upload
function handleFileUpload() {
    const file = fileInput.files[0];
    if (file) {
        fileName.textContent = file.name;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('notes').value = e.target.result;
        };
        
        if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
            reader.readAsText(file);
        } else {
            alert('Please upload text files only (.txt)');
            fileInput.value = '';
            fileName.textContent = 'No file chosen';
        }
    }
}

// API Call Helper
async function makeApiCall(endpoint, data, loadingElementId) {
    try {
        if (loadingElementId) {
            document.getElementById(loadingElementId).classList.remove('hidden');
        }
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (loadingElementId) {
            document.getElementById(loadingElementId).classList.add('hidden');
        }
        
        if (response.status === 429) {
            const retryAfter = result.retry_after || 60;
            showRateLimitToast(retryAfter);
            return null;
        }
        
        if (!result.success) {
            throw new Error(result.error || 'API request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        
        if (loadingElementId) {
            document.getElementById(loadingElementId).classList.add('hidden');
        }
        
        showError(error.message);
        return null;
    }
}

function showRateLimitToast(seconds) {
    const toast = document.createElement('div');
    toast.className = 'rate-limit-toast';
    toast.innerHTML = `
        <i class="fas fa-clock"></i>
        <span>Rate limit reached. Please wait <strong id="countdown">${seconds}</strong> seconds.</span>
    `;
    
    if (!document.getElementById('rate-limit-styles')) {
        const style = document.createElement('style');
        style.id = 'rate-limit-styles';
        style.textContent = `
            .rate-limit-toast {
                position: fixed;
                top: 80px;
                right: 20px;
                background: var(--warning);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: var(--border-radius);
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: var(--shadow);
                z-index: 9999;
                animation: slideIn 0.3s ease;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    let remaining = seconds;
    const countdownEl = toast.querySelector('#countdown');
    
    const interval = setInterval(() => {
        remaining--;
        countdownEl.textContent = remaining;
        
        if (remaining <= 0) {
            clearInterval(interval);
            toast.remove();
        }
    }, 1000);
}

// Handle Explain Concept
async function handleExplain() {
    const topic = document.getElementById('topic').value.trim();
    const level = document.getElementById('level').value;
    
    if (!topic) {
        showError('Please enter a topic to explain');
        return;
    }
    
    const result = await makeApiCall('/explain', { topic, level }, 'explain-loading');
    
    if (result) {
        const outputElement = document.getElementById('explain-output');
        outputElement.innerHTML = result.formatted || result.explanation;
        
        addCopyButton(outputElement, result.explanation);
        outputElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Handle Generate Quiz
async function handleQuiz() {
    const topic = document.getElementById('quiz-topic').value.trim();
    const numQuestions = parseInt(document.getElementById('quiz-count').value);
    const difficulty = document.getElementById('difficulty').value;
    
    if (!topic) {
        showError('Please enter a quiz topic');
        return;
    }
    
    if (numQuestions < 1 || numQuestions > 10) {
        showError('Please select between 1 and 10 questions');
        return;
    }
    
    const result = await makeApiCall('/quiz', { 
        topic, 
        num_questions: numQuestions, 
        difficulty 
    }, 'quiz-loading');
    
    if (result && result.quiz) {
        displayQuiz(result.quiz);
    }
}

function displayQuiz(quizData) {
    const outputElement = document.getElementById('quiz-output');
    let html = `
        <div class="quiz-header">
            <h4>${quizData.topic} Quiz</h4>
            <p>${quizData.questions.length} questions • Select your answers</p>
        </div>
    `;
    
    quizData.questions.forEach((q, index) => {
        html += `
            <div class="quiz-question" id="question-${index}">
                <h5>${index + 1}. ${q.question}</h5>
                <div class="quiz-options">
                    ${q.options.map((opt, optIndex) => `
                        <div class="quiz-option" 
                             data-question="${index}" 
                             data-option="${optIndex}"
                             onclick="selectAnswer(${index}, ${optIndex}, '${q.correct_answer}')">
                            ${String.fromCharCode(65 + optIndex)}. ${opt}
                        </div>
                    `).join('')}
                </div>
                <div class="quiz-explanation" id="explanation-${index}">
                    <strong>Explanation:</strong> ${q.explanation}
                </div>
            </div>
        `;
    });
    
    html += `
        <div class="quiz-actions">
            <button onclick="checkAllAnswers()" class="action-button" style="margin-top: 1rem;">
                <i class="fas fa-check-circle"></i> Check All Answers
            </button>
            <button onclick="resetQuiz()" class="action-button" style="margin-top: 1rem; background: var(--gray);">
                <i class="fas fa-redo"></i> Reset Quiz
            </button>
        </div>
    `;
    
    outputElement.innerHTML = html;
    outputElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Quiz Functions
window.selectAnswer = function(questionIndex, optionIndex, correctAnswer) {
    const questionElement = document.getElementById(`question-${questionIndex}`);
    const optionElements = questionElement.querySelectorAll('.quiz-option');
    
    optionElements.forEach(opt => {
        opt.classList.remove('selected', 'correct-answer');
    });
    
    const selectedOption = optionElements[optionIndex];
    selectedOption.classList.add('selected');
    
    const selectedAnswer = String.fromCharCode(65 + optionIndex);
    
    if (selectedAnswer === correctAnswer) {
        selectedOption.classList.add('correct-answer');
        questionElement.classList.add('correct');
        questionElement.classList.remove('incorrect');
    } else {
        questionElement.classList.add('incorrect');
        questionElement.classList.remove('correct');
        
        const correctIndex = correctAnswer.charCodeAt(0) - 65;
        optionElements[correctIndex].classList.add('correct-answer');
        document.getElementById(`explanation-${questionIndex}`).style.display = 'block';
    }
};

window.checkAllAnswers = function() {
    const questions = document.querySelectorAll('.quiz-question');
    let correctCount = 0;
    
    questions.forEach((q, index) => {
        if (q.classList.contains('correct')) {
            correctCount++;
        } else if (!q.classList.contains('incorrect')) {
            q.classList.add('incorrect');
            document.getElementById(`explanation-${index}`).style.display = 'block';
        }
    });
    
    const score = Math.round((correctCount / questions.length) * 100);
    alert(`Quiz Complete!\n\nScore: ${score}%\nCorrect: ${correctCount}/${questions.length}`);
};

window.resetQuiz = function() {
    const questions = document.querySelectorAll('.quiz-question');
    questions.forEach((q, index) => {
        q.classList.remove('correct', 'incorrect');
        const options = q.querySelectorAll('.quiz-option');
        options.forEach(opt => {
            opt.classList.remove('selected', 'correct-answer');
        });
        document.getElementById(`explanation-${index}`).style.display = 'none';
    });
};

// Handle Summarize Notes
async function handleSummarize() {
    const notes = document.getElementById('notes').value.trim();
    
    if (!notes) {
        showError('Please enter notes to summarize');
        return;
    }
    
    if (notes.length < 50) {
        showError('Please provide more detailed notes (at least 50 characters)');
        return;
    }
    
    const result = await makeApiCall('/summarize', { notes }, 'summarize-loading');
    
    if (result) {
        const outputElement = document.getElementById('summarize-output');
        outputElement.innerHTML = result.formatted || result.summary;
        
        addCopyButton(outputElement, result.summary);
        outputElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Handle Chat
async function handleChat() {
    const message = chatInput.value.trim();
    
    if (!message) {
        showError('Please enter a message');
        return;
    }
    
    addChatMessage(message, 'user');
    chatInput.value = '';
    
    const typingIndicator = addTypingIndicator();
    
    const result = await makeApiCall('/chat', { 
        message, 
        user_id: USER_ID 
    });
    
    typingIndicator.remove();
    
    if (result) {
        addChatMessage(result.response, 'ai');
    }
}

// Handle Image Generation
async function handleImageGeneration() {
    const prompt = document.getElementById('image-prompt').value.trim();
    
    if (!prompt) {
        showError('Please describe the image you want to generate');
        return;
    }
    
    const result = await makeApiCall('/generate_image', { prompt }, 'image-loading');
    
    if (result && result.success) {
        const outputElement = document.getElementById('image-output');
        outputElement.innerHTML = `
            <div class="image-result">
                <h4>${escapeHtml(prompt)}</h4>
                <img src="${result.image_url}" alt="${escapeHtml(prompt)}" loading="lazy">
                <div class="image-actions">
                    <a href="${result.image_url}" download="study-image.png" class="image-download">
                        <i class="fas fa-download"></i> Download Image
                    </a>
                    <button onclick="regenerateImage('${escapeHtml(prompt)}')" class="action-button" style="background: var(--secondary);">
                        <i class="fas fa-redo"></i> Regenerate
                    </button>
                </div>
                <p class="image-note"><i class="fas fa-info-circle"></i> Tip: Use this image in your study notes or presentations!</p>
            </div>
        `;
        
        outputElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function regenerateImage(prompt) {
    document.getElementById('image-prompt').value = prompt;
    handleImageGeneration();
}

// Chat History Persistence
function loadChatHistory() {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
        try {
            const history = JSON.parse(savedHistory);
            const chatMessages = document.getElementById('chat-messages');
            chatMessages.innerHTML = '';
            
            history.forEach(msg => {
                addChatMessage(msg.text, msg.sender, false);
            });
            
            chatMessages.scrollTop = chatMessages.scrollHeight;
        } catch (e) {
            console.error('Failed to load chat history:', e);
        }
    }
}

function saveChatMessage(text, sender) {
    const key = 'chatHistory';
    let history = [];
    const saved = localStorage.getItem(key);
    
    if (saved) {
        try {
            history = JSON.parse(saved);
        } catch (e) {
            history = [];
        }
    }
    
    history.push({ text, sender, timestamp: Date.now() });
    
    if (history.length > 50) {
        history = history.slice(-50);
    }
    
    localStorage.setItem(key, JSON.stringify(history));
}

function clearChatHistory() {
    localStorage.removeItem('chatHistory');
}

// Chat Functions
function addChatMessage(text, sender, shouldSave = true) {
    const chatMessages = document.getElementById('chat-messages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    if (sender === 'user') {
        messageDiv.innerHTML = `
            <div class="message-content" style="margin-left: auto; background: var(--primary); color: white;">
                <p>${escapeHtml(text)}</p>
            </div>
            <div class="message-avatar" style="background: var(--secondary);">
                <i class="fas fa-user"></i>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                ${formatChatResponse(text)}
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    if (shouldSave) {
        saveChatMessage(text, sender);
    }
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chat-messages');
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai-message typing-indicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return typingDiv;
}

function formatChatResponse(text) {
    let formatted = escapeHtml(text);
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/^- (.*?)(?=\n|$)/gm, '• $1<br>');
    formatted = formatted.replace(/^\d+\. (.*?)(?=\n|$)/gm, '<span class="list-number">$&</span><br>');
    formatted = formatted.replace(/\n/g, '<br>');
    return formatted;
}

// Utility Functions
function showError(message) {
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${escapeHtml(message)}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            .error-toast {
                position: fixed;
                top: 80px;
                right: 20px;
                background: var(--danger);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: var(--border-radius);
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: var(--shadow);
                z-index: 9999;
                animation: slideIn 0.3s ease;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            .error-toast button {
                background: none;
                border: none;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addCopyButton(container, text) {
    if (container.querySelector('.copy-button')) return;
    
    const copyButton = document.createElement('button');
    copyButton.className = 'copy-button';
    copyButton.innerHTML = '<i class="fas fa-copy"></i> Copy';
    copyButton.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: var(--primary);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: var(--border-radius);
        cursor: pointer;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 5px;
        transition: var(--transition);
    `;
    
    copyButton.addEventListener('mouseenter', () => {
        copyButton.style.background = 'var(--primary-dark)';
    });
    
    copyButton.addEventListener('mouseleave', () => {
        copyButton.style.background = 'var(--primary)';
    });
    
    copyButton.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(text);
            copyButton.innerHTML = '<i class="fas fa-check"></i> Copied!';
            copyButton.style.background = 'var(--success)';
            
            setTimeout(() => {
                copyButton.innerHTML = '<i class="fas fa-copy"></i> Copy';
                copyButton.style.background = 'var(--primary)';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
            showError('Failed to copy text');
        }
    });
    
    container.style.position = 'relative';
    container.appendChild(copyButton);
}

// Add typing dots animation
const typingStyles = document.createElement('style');
typingStyles.textContent = `
    .typing-dots {
        display: flex;
        gap: 4px;
        padding: 10px;
    }
    .typing-dots span {
        width: 8px;
        height: 8px;
        background: var(--gray);
        border-radius: 50%;
        animation: bounce 1.4s infinite ease-in-out both;
    }
    .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
    .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
    @keyframes bounce {
        0%, 80%, 100% { transform: scale(0); }
        40% { transform: scale(1); }
    }
`;
document.head.appendChild(typingStyles);