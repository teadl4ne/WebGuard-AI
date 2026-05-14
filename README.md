# WebGuard AI

WebGuard AI is a Mozilla Firefox browser extension that analyzes the currently opened webpage using the Gemini AI API to help users detect potentially malicious or suspicious website characteristics.

The extension scans webpage content and URL context, sends relevant data to Gemini AI for evaluation, and displays a contextual security analysis directly inside the extension UI.

## Features

- AI-powered webpage analysis using Gemini API
- Website legitimacy assessment
- Phishing detection analysis
- HTTP and HTTPS protocol inspection
- Trustworthiness evaluation
- Context-aware security explanation
- Risk level classification:
  - Low
  - Medium
  - High
- Context-based user safety advice
- Cached scan results to reduce repeated API calls
- Toggleable extension popup interface
- Responsive scaling with browser zoom settings
- Firefox extension debugging support

## How It Works

1. The extension scans the currently opened webpage on user's demand.
2. Relevant webpage content and URL information are collected.
3. The data is sent to the Gemini AI API for analysis.
4. Gemini AI returns a contextual security evaluation.
5. The extension displays the analysis inside a browser popup interface.

## User Interface

The extension displays:

- Risk level indicator
- Legitimacy analysis
- Connection protocol
- Phishing indicators
- Contextual explanation
- User safety recommendations

The popup can be opened or hidden using the browser extension icon.

## Caching

Analysis results are cached locally to:

- Improve response speed
- Reduce unnecessary Gemini API requests
- Improve usability during repeated visits

## Firefox Extension Testing

This extension is intended to be tested through Firefox extension debugging.

To load the extension manually in Firefox:

1. Open Firefox
2. Navigate to:
   about:debugging
3. Click:
   Load Temporary Add-on
4. Select the extension manifest file

The extension should then become active for testing.

## Technologies Used

- JavaScript
- HTML
- CSS
- Mozilla Firefox Extension APIs
- Gemini AI API

## License

This project is intended for educational and research purposes.