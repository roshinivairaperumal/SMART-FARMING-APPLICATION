/* ============================================
   FARMING HUB - AI CHATBOT JAVASCRIPT
   ============================================ */

const API_URL = 'http://localhost:3000/api';
let currentChatId = null;
let chatHistory = [];

// Check authentication
const token = localStorage.getItem('farmingHubToken');
const user = JSON.parse(localStorage.getItem('farmingHubUser') || '{}');

if (!token) {
    window.location.href = 'login.html';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadUserInfo();
    loadChatHistory();
    initChatForm();
    autoResizeTextarea();
});

// Load user info
function loadUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (user.name) {
        userInfo.querySelector('.user-name').textContent = user.name;
        userInfo.querySelector('.user-role').textContent = user.role || 'Farmer';
    }
}

// Load chat history from localStorage
function loadChatHistory() {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
        displayChatHistory();
    }
}

// Display chat history in sidebar
function displayChatHistory() {
    const historyContainer = document.getElementById('chatHistory');
    
    if (chatHistory.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comment-slash"></i>
                <p>No previous chats</p>
            </div>
        `;
        return;
    }
    
    historyContainer.innerHTML = chatHistory.map((chat, index) => `
        <div class="chat-history-item ${currentChatId === chat.id ? 'active' : ''}" onclick="loadChat('${chat.id}')">
            <h4>${chat.title}</h4>
            <p>${new Date(chat.timestamp).toLocaleDateString()}</p>
        </div>
    `).join('');
}

// Start new chat
function startNewChat() {
    currentChatId = Date.now().toString();
    document.getElementById('welcomeScreen').style.display = 'flex';
    document.getElementById('chatMessages').style.display = 'none';
    document.getElementById('chatMessages').innerHTML = '';
}

// Ask predefined question
function askQuestion(question) {
    document.getElementById('messageInput').value = question;
    document.getElementById('chatForm').dispatchEvent(new Event('submit'));
}

// Initialize chat form
function initChatForm() {
    const form = document.getElementById('chatForm');
    const input = document.getElementById('messageInput');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const message = input.value.trim();
        if (!message) return;
        
        // Hide welcome screen, show chat
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('chatMessages').style.display = 'flex';
        
        // Add user message
        addMessage(message, 'user');
        input.value = '';
        input.style.height = 'auto';
        
        // Show typing indicator
        showTypingIndicator();
        showLoadingToast(true);
        
        // Send to backend
        try {
            const response = await fetch(`${API_URL}/chatbot`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ message })
            });
            
            const data = await response.json();
            
            hideTypingIndicator();
            showLoadingToast(false);
            
            if (data.success) {
                addMessage(data.reply, 'bot');
                
                // Save to chat history
                saveChatMessage(message, data.reply);
            } else {
                addMessage('Sorry, I encountered an error. Please try again.', 'bot');
            }
        } catch (error) {
            console.error('Chat error:', error);
            hideTypingIndicator();
            showLoadingToast(false);
            addMessage('Sorry, I\'m having trouble connecting. Please check your internet connection.', 'bot');
        }
    });
    
    // Allow Enter to send, Shift+Enter for new line
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.dispatchEvent(new Event('submit'));
        }
    });
}

// Add message to chat
function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chatMessages');
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-${sender === 'bot' ? 'robot' : 'user'}"></i>
        </div>
        <div class="message-content">
            <div class="message-bubble">${text}</div>
            <span class="message-time">${timestamp}</span>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot typing-message';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        </div>
    `;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Show/hide loading toast
function showLoadingToast(show) {
    const toast = document.getElementById('loadingToast');
    if (show) {
        toast.classList.add('show');
    } else {
        toast.classList.remove('show');
    }
}

// Save chat message to history
function saveChatMessage(userMsg, botReply) {
    if (!currentChatId) {
        currentChatId = Date.now().toString();
    }
    
    let chat = chatHistory.find(c => c.id === currentChatId);
    
    if (!chat) {
        chat = {
            id: currentChatId,
            title: userMsg.substring(0, 50) + (userMsg.length > 50 ? '...' : ''),
            timestamp: new Date().toISOString(),
            messages: []
        };
        chatHistory.unshift(chat);
    }
    
    chat.messages.push({ user: userMsg, bot: botReply, timestamp: new Date().toISOString() });
    
    // Keep only last 20 chats
    if (chatHistory.length > 20) {
        chatHistory = chatHistory.slice(0, 20);
    }
    
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    displayChatHistory();
}

// Load previous chat
function loadChat(chatId) {
    const chat = chatHistory.find(c => c.id === chatId);
    if (!chat) return;
    
    currentChatId = chatId;
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('chatMessages').style.display = 'flex';
    
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.innerHTML = '';
    
    chat.messages.forEach(msg => {
        addMessage(msg.user, 'user');
        addMessage(msg.bot, 'bot');
    });
    
    displayChatHistory();
}

// Auto-resize textarea
function autoResizeTextarea() {
    const textarea = document.getElementById('messageInput');
    textarea.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
}

// Logout
function logout() {
    localStorage.removeItem('farmingHubToken');
    localStorage.removeItem('farmingHubUser');
    window.location.href = 'login.html';
}
