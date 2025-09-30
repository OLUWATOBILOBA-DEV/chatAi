
const prompts = document.getElementById('prompts');
const chatBox = document.getElementById('chatBox');

// --- Local Storage Chat History ---
function saveChatHistory() {
    const messages = Array.from(chatBox.querySelectorAll('.message')).map(msg => {
        const bubble = msg.querySelector('div');
        return {
            text: bubble ? bubble.innerHTML : '',
            sender: bubble ? bubble.className : ''
        };
    });
    localStorage.setItem('chatHistory', JSON.stringify(messages));
}

function loadChatHistory() {
    const history = localStorage.getItem('chatHistory');
    if (history) {
        chatBox.innerHTML = '';
        JSON.parse(history).forEach(msg => {
            const msgDiv = document.createElement('div');
            msgDiv.className = 'message';
            const bubble = document.createElement('div');
            bubble.className = msg.sender;
            bubble.innerHTML = msg.text;
            msgDiv.appendChild(bubble);
            chatBox.appendChild(msgDiv);
        });
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

window.addEventListener('DOMContentLoaded', loadChatHistory);


function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message';
    const bubble = document.createElement('div');
    bubble.className = sender;
    let icon = sender === 'ai' ? '🤖' : '🧑';
    let formatted = text
        .replace(/```([\s\S]*?)```/g, '<pre class="bg-light p-2 rounded">$1</pre>')
        .replace(/\n/g, '<br>');
    bubble.innerHTML = `<span style=\"margin-right:8px;vertical-align:middle;\">${icon}</span> <span>${formatted}</span>`;
    msgDiv.appendChild(bubble);
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    saveChatHistory();
}



// Show 'AI is thinking...' as a chat bubble
let thinkingMsgDiv = null;
function showThinking() {
    thinkingMsgDiv = document.createElement('div');
    thinkingMsgDiv.className = 'message';
    const bubble = document.createElement('div');
    bubble.className = 'ai';
    bubble.innerHTML = '<span style="margin-right:8px;vertical-align:middle;">🤖</span> <span><em>AI is thinking<span id="dots">...</span></em></span>';
    thinkingMsgDiv.appendChild(bubble);
    chatBox.appendChild(thinkingMsgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function hideThinking() {
    if (thinkingMsgDiv && thinkingMsgDiv.parentNode) {
        thinkingMsgDiv.parentNode.removeChild(thinkingMsgDiv);
        thinkingMsgDiv = null;
    }
}


async function getGeminiResponse() {
    const myKey = "AIzaSyAl1M6AMHZDMsZlBb3MvRMeC1r2TFiuZk0";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${myKey}`;
    const userText = prompts.value.trim();
    if (!userText) return;
    appendMessage(userText, 'user');
    prompts.value = '';
    showThinking();
    // Show thinking for at least 600ms for realism
    let aiText = "";
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userText }] }]
            })
        });
        const data = await response.json();
        aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || getMockResponse(userText);
    } catch (err) {
        aiText = getMockResponse(userText);
    }
    setTimeout(() => {
        hideThinking();
        appendMessage(aiText, 'ai');
    }, 600);
}

function getMockResponse(userText) {
    const lower = userText.toLowerCase();
    if (lower.includes("hello") || lower.includes("hi")) {
        return "Hello! How can I assist you today?";
    }
    if (lower.includes("your name")) {
        return "My name is GitHub Copilot, your AI assistant.";
    }
    if (lower.includes("who are you")) {
        return "I'm an AI created to help you with coding and questions!";
    }
    if (lower.includes("thank you") || lower.includes("thanks")) {
        return "You're welcome! If you need anything else, just ask.";
    }
    if (lower.includes("joke")) {
        return "Why do programmers prefer dark mode? Because light attracts bugs!";
    }
    return "I'm here to help! Ask me anything about coding, AI, or more.";
}