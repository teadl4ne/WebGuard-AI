function createOverlay() {

    if (document.getElementById("webguard-overlay")) return;

    const overlay = document.createElement("div");

    overlay.id = "webguard-overlay";

    overlay.innerHTML = `
        <div id="wg-header">
            <span>WebGuard AI</span>
            <button id="wg-close">X</button>
        </div>

        <button id="wg-scan">Scan Page</button>

        <div id="wg-loading" class="hidden">
            Analyzing...
        </div>

        <div id="wg-result"></div>
    `;

    const style = document.createElement("style");

    style.innerHTML = `
        #webguard-overlay {
            position: fixed;
            top: 20px;
            right: 20px;
            width: 300px;
            background: #D3EAE8;
            border-radius: 10px;
            padding: 12px;
            z-index: 999999;
            font-family: Arial;
            box-shadow: 0 0 10px rgba(0,0,0,0.2);
        }

        #wg-header {
            display: flex;
            justify-content: space-between;
            color: #206BE7;
            font-weight: bold;
            align-items: center;
        }

        #wg-header span {
            margin: 0 auto;
        }

        #wg-close {
            background: none;
            border: none;
            color: #206BE7;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
        }

        #wg-scan {
            width: 100%;
            margin-top: 10px;
            padding: 8px;
            background: #6DFACD;
            color: #206BE7;
            font-weight: bold;
            border: 2px outset #39f4c2;
            border-radius: 5px;
            cursor: pointer;
        }

        #wg-loading {
            margin-top: 10px;
            color: #206BE7;
            font-weight: bold;
        }

        #wg-result {
            margin-top: 10px;
            color: #206BE7;
            word-break: break-word;
        }

        .hidden {
            display: none;
        }
    `;

    document.body.appendChild(style);
    document.body.appendChild(overlay);

    /*
    CLOSE BUTTON
    */

    document.getElementById("wg-close").onclick = () => {
        overlay.remove();
    };

    /*
    SCAN BUTTON
    */

    document.getElementById("wg-scan").onclick = async () => {

        const loading = document.getElementById("wg-loading");
        const resultDiv = document.getElementById("wg-result");

        loading.classList.remove("hidden");

        resultDiv.innerHTML = "";

        const data = {
            text: document.body.innerText,
            url: window.location.href,
            links: Array.from(document.links)
                .map(a => a.href)
                .slice(0, 10),
            isHTTPS: location.protocol === "https:"
        };

        try {

            const result = await chrome.runtime.sendMessage({
                action: "ANALYZE_PAGE",
                data: data
            });

            loading.classList.add("hidden");

            if (!result) {

                resultDiv.innerHTML = `
                    <p style="color:red">
                        No analysis response received.
                    </p>
                `;

                return;
            }

            const flags = Array.isArray(result.red_flags)
                ? result.red_flags
                : ["No details"];

            let color = "gray";

            if (result.risk === "Low") color = "green";
            if (result.risk === "Medium") color = "orange";
            if (result.risk === "High") color = "red";
            if (result.risk === "Error") color = "red";

            resultDiv.innerHTML = `
                <p>
                    <strong style="color:${color}">
                        Risk: ${result.risk}
                    </strong>
                </p>

                <p>${result.reason}</p>

                <ul>
                    ${flags.map(f => `<li>${f}</li>`).join("")}
                </ul>

                <p>
                    <strong>Advice:</strong>
                    ${result.advice}
                </p>
            `;

        } catch (e) {

            console.error(e);

            loading.classList.add("hidden");

            resultDiv.innerHTML = `
                <p style="color:red">
                    Analysis failed.
                </p>
            `;
        }
    };
}

/*
MESSAGE HANDLER
*/

chrome.runtime.onMessage.addListener(
    (request, sender, sendResponse) => {

        if (request.action === "GET_PAGE_DATA") {

            sendResponse({
                text: document.body.innerText,
                url: window.location.href,

                links: Array.from(document.links)
                    .map(a => a.href)
                    .slice(0, 10),

                isHTTPS:
                    location.protocol === "https:"
            });

            return true;
        }
    }
);

/*
INITIALIZATION
*/

window.addEventListener("load", () => {

    setTimeout(() => {

        createOverlay();

    }, 1000);
});

chrome.runtime.onMessage.addListener((request) => {

    if (request.action === "TOGGLE_OVERLAY") {

        const existing =
            document.getElementById("webguard-overlay");

        if (existing) {

            existing.remove();

        } else {

            createOverlay();
        }
    }
});