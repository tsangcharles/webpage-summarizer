document.addEventListener('DOMContentLoaded', () => {
  const summarizeBtn = document.getElementById('summarizeBtn');
  const loading = document.getElementById('loading');
  const result = document.getElementById('result');
  const summaryText = document.getElementById('summaryText');
  const error = document.getElementById('error');

  summarizeBtn.addEventListener('click', async () => {
    // Hide previous results/errors
    result.classList.add('hidden');
    error.classList.add('hidden');
    loading.classList.remove('hidden');
    summarizeBtn.disabled = true;

    try {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Inject content script and get page text
      const [{ result: pageText }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractPageText
      });

      if (!pageText || pageText.trim().length === 0) {
        throw new Error('No text content found on this page');
      }

      // Send message to background script to get summary
      chrome.runtime.sendMessage(
        { action: 'summarize', text: pageText },
        (response) => {
          loading.classList.add('hidden');
          summarizeBtn.disabled = false;

          if (response.error) {
            error.textContent = response.error;
            error.classList.remove('hidden');
          } else {
            summaryText.textContent = response.summary;
            result.classList.remove('hidden');
          }
        }
      );
    } catch (err) {
      loading.classList.add('hidden');
      summarizeBtn.disabled = false;
      error.textContent = `Error: ${err.message}`;
      error.classList.remove('hidden');
    }
  });
});

// Function to extract text from the page
function extractPageText() {
  // Remove script, style, and other non-content elements
  const clone = document.cloneNode(true);
  const elementsToRemove = clone.querySelectorAll('script, style, noscript, iframe, svg');
  elementsToRemove.forEach(el => el.remove());

  // Get text content
  const text = clone.body.innerText || clone.body.textContent || '';
  
  // Clean up whitespace
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 30000); // Limit to ~30k characters to avoid token limits
}
