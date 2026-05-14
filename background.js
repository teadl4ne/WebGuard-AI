const API_KEY = "your_api_key";

const cache = {};

chrome.browserAction.onClicked.addListener((tab) => {

    chrome.tabs.sendMessage(tab.id, {
        action: "TOGGLE_OVERLAY"
    });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

    if (request.action === "ANALYZE_PAGE") {

        analyze(request.data).then(sendResponse);

        return true;
    }
});

async function analyze(data) {

    const cacheKey = data.url;

    if (cache[cacheKey]) {

        console.log("Using cached result");

        return cache[cacheKey];
    }

    const prompt = `
You are a cybersecurity AI.

Analyze this webpage for phishing, scams, fake login attempts,
misleading content, impersonation, suspicious behavior,
credential harvesting, malicious redirects,
and social engineering indicators.

Evaluate:
- suspicious wording
- urgency manipulation
- fake branding
- suspicious URLs
- misleading forms
- unusual requests
- HTTPS presence
- dangerous link patterns

Return STRICT JSON ONLY.

{
  "risk": "Low | Medium | High",
  "confidence": number,
  "red_flags": ["..."],
  "reason": "...",
  "advice": "..."
}

URL:
${data.url}

HTTPS:
${data.isHTTPS}

LINKS:
${data.links.join("\n")}

TEXT:
${data.text.slice(0, 3000)}
`;

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ]
                })
            }
        );

        if (!response.ok) {

            const errText = await response.text();

            console.error("HTTP ERROR:", response.status, errText);

            return fallback("HTTP " + response.status);
        }

        const json = await response.json();

        const text =
            json?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) {

            return fallback("Empty AI response");
        }

        const match = text.match(/\{[\s\S]*\}/);

        if (!match) {

            return fallback("No JSON returned");
        }

        const parsed = JSON.parse(match[0]);

        cache[cacheKey] = parsed;

        return parsed;

    } catch (e) {

        console.error("API ERROR:", e);

        return fallback("Request failed");
    }
}

function fallback(msg) {

    return {
        risk: "Error",
        confidence: 0,
        red_flags: ["System issue"],
        reason: msg,
        advice: "Check API key / try again"
    };
}