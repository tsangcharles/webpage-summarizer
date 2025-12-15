// Background service worker for Chrome extension
// Handles API calls to Gemini

// Load API key from config
let GEMINI_API_KEY = '';

// Load the API key when the service worker starts
self.addEventListener('activate', () => {
  console.log('Service worker activated');
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarize') {
    handleSummarize(request.text, sendResponse);
    return true; // Will respond asynchronously
  }
});

async function handleSummarize(text, sendResponse) {
  // Get the API key from config.js
  try {
    const config = await fetch(chrome.runtime.getURL('config.js'))
      .then(response => response.text())
      .then(text => {
        // Extract API key from config.js
        const match = text.match(/GEMINI_API_KEY\s*=\s*['"]([^'"]+)['"]/);
        return match ? match[1] : null;
      });

    if (!config) {
      sendResponse({ error: 'API key not found in config.js' });
      return;
    }

    GEMINI_API_KEY = config;

    // Call Gemini API
    const summary = await summarizeWithGemini(text);
    sendResponse({ summary });
  } catch (error) {
    console.error('Error:', error);
    sendResponse({ error: error.message || 'Failed to generate summary' });
  }
}

async function summarizeWithGemini(text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

  const requestBody = {
    contents: [{
      parts: [{
        text: `Summarize the following webpage content in exactly 3-5 bullet points. Each bullet point should be a complete sentence. Focus on the main topic, key points, and important details. Format:\n\n• [Main topic/purpose]\n• [Key point 1]\n• [Key point 2]\n• [Additional important detail if relevant]\n\nWebpage content:\n${text}`
      }]
    }],
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
    throw new Error('Invalid response from Gemini API');
  }

  return data.candidates[0].content.parts[0].text;
}
