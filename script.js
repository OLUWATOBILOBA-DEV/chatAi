
const prompts = document.getElementById('prompts');
const chatBox = document.getElementById('chatBox');


function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message';
    const bubble = document.createElement('div');
    bubble.className = sender;
    // Add icon and support for line breaks/markdown-like formatting
    let icon = sender === 'ai' ? '🤖' : '🧑';
    // Convert line breaks to <br> and wrap code blocks
    let formatted = text
        .replace(/```([\s\S]*?)```/g, '<pre class="bg-light p-2 rounded">$1</pre>')
        .replace(/\n/g, '<br>');
    bubble.innerHTML = `<span style="margin-right:8px;vertical-align:middle;">${icon}</span> <span>${formatted}</span>`;
    msgDiv.appendChild(bubble);
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}


function showThinking() {
    const thinkingDiv = document.getElementById('thinking');
    if (thinkingDiv) thinkingDiv.style.display = '';
}

function hideThinking() {
    const thinkingDiv = document.getElementById('thinking');
    if (thinkingDiv) thinkingDiv.style.display = 'none';
}

async function getGeminiResponse() {
    const myKey = "AIzaSyAl1M6AMHZDMsZlBb3MvRMeC1r2TFiuZk0";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${myKey}`;
    const userText = prompts.value.trim();
    if (!userText) return;
    appendMessage(userText, 'user');
    prompts.value = '';
    showThinking();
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
    hideThinking();
    appendMessage(aiText, 'ai');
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