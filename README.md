# Webpage Summarizer Chrome Extension

A Chrome extension that summarizes webpage content using Google's Gemini 2.5 Flash Lite API.

## Features

- Extract text content from any webpage
- Generate AI-powered summaries using Gemini
- Clean, intuitive popup interface
- Fast and efficient processing

## Installation

1. **Get the extension files:**
   - All files are in the `webpage-summary` directory

2. **Install in Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `webpage-summary` folder
   - The extension icon should now appear in your toolbar

3. **Add Extension Icons (Optional):**
   - Create or download three icon images: `icon16.png`, `icon48.png`, and `icon128.png`
   - Place them in the extension folder
   - If you skip this, Chrome will use a default icon

## Usage

1. Navigate to any webpage you want to summarize
2. Click the extension icon in your Chrome toolbar
3. Click the "Summarize This Page" button
4. Wait a few seconds for the AI to generate a summary
5. Read the summary in the popup window

## Files Structure

- `manifest.json` - Extension configuration and permissions
- `popup.html` - UI for the extension popup
- `popup.js` - Handles button clicks, extracts page text via injected function, displays results
- `styles.css` - Modern styling for the popup interface
- `background.js` - Service worker that makes API calls to Gemini
- `content.js` - Minimal content script (required by manifest, but text extraction happens via popup.js injection)
- `config.js` - Contains the Gemini API key (DO NOT commit to git)
- `.gitignore` - Prevents committing sensitive files like config.js

## How It Works

1. **Text Extraction**: When you click "Summarize", `popup.js` injects a function into the current page that extracts all visible text content (removes scripts, styles, etc.)
2. **API Call**: The extracted text is sent to `background.js`, which calls the Gemini API with your API key from `config.js`
3. **Display**: The AI-generated summary is returned and displayed in the popup

**Note on content.js**: This file is minimal (just a console.log) because text extraction happens through popup.js injection instead. It's included to satisfy the manifest's content_scripts declaration.

## API Key Security

Your Gemini API key is stored in `config.js`. This file is listed in `.gitignore` to prevent accidentally committing it to version control. Never share this file or push it to GitHub.

**config.js format:**
```javascript
// Configuration file for the Chrome extension
// API Key for Gemini
const GEMINI_API_KEY = 'YOUR_API_KEY_HERE';
```

Replace `YOUR_API_KEY_HERE` with your actual Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

## Notes

- The extension limits page content to ~30,000 characters to avoid API token limits
- Summaries are generated using Gemini 2.5 Flash Lite model
- The extension works on most web pages (some sites may have restrictions)

## Troubleshooting

- **No summary generated:** Check that your API key is valid
- **Extension not loading:** Make sure all files are in the same folder
- **Icon missing:** Add icon PNG files or ignore the warning
