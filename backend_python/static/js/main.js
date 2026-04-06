document.addEventListener('DOMContentLoaded', () => {
    const queryInput = document.getElementById('queryInput');
    const sendBtn = document.getElementById('sendBtn');
    const responseArea = document.getElementById('responseArea');
    const statusText = document.getElementById('statusText');

    async function sendQuery() {
        const query = queryInput.value.trim();
        if (!query) return;

        // Set UI to loading state
        sendBtn.disabled = true;
        sendBtn.textContent = 'Thinking...';
        statusText.textContent = 'AI is processing...';
        responseArea.textContent = 'Generating intelligent response based on retrieved context...';
        responseArea.style.opacity = '0.5';

        try {
            const response = await fetch('/api/query', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query: query, useOpenAI: true }),
            });

            const data = await response.json();
            
            // Success state
            responseArea.textContent = data.answer;
            responseArea.style.opacity = '1';
            statusText.textContent = 'Response received';
            
            // Clean up
            queryInput.value = '';
        } catch (error) {
            console.error('Error:', error);
            responseArea.textContent = 'Failed to connect to the AI engine. Please ensure the Flask server is running.';
            statusText.textContent = 'Engine Offline';
        } finally {
            sendBtn.disabled = false;
            sendBtn.textContent = 'Query AI';
        }
    }

    sendBtn.addEventListener('click', sendQuery);
    queryInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendQuery();
    });
});
