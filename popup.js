document.getElementById("scan").onclick = async () => {

    const loading = document.getElementById("loading");
    const resultDiv = document.getElementById("result");

    loading.classList.remove("hidden");
    resultDiv.innerHTML = "";

    try {

        chrome.tabs.query(
            {
                active: true,
                currentWindow: true
            },

            function(tabs) {

                if (!tabs || tabs.length === 0) {

                    loading.classList.add("hidden");

                    resultDiv.innerHTML = `
                        <p style="color:red;">
                            No active tab found.
                        </p>
                    `;

                    return;
                }

                const tab = tabs[0];

                chrome.tabs.sendMessage(
                    tab.id,
                    { action: "GET_PAGE_DATA" },

                    async function(data) {

                        if (chrome.runtime.lastError) {

                            loading.classList.add("hidden");

                            resultDiv.innerHTML = `
                                <p style="color:red;">
                                    Content script unavailable.
                                </p>
                            `;

                            console.error(chrome.runtime.lastError);
                            return;
                        }

                        if (!data) {

                            loading.classList.add("hidden");

                            resultDiv.innerHTML = `
                                <p style="color:red;">
                                    Failed to get page data.
                                </p>
                            `;

                            return;
                        }

                        try {

                            const result = await chrome.runtime.sendMessage({
                                action: "ANALYZE_PAGE",
                                data: data
                            });

                            loading.classList.add("hidden");

                            const flags = Array.isArray(result.red_flags)
                                ? result.red_flags
                                : ["No details"];

                            let color = "gray";

                            if (result.risk === "Low") color = "green";
                            if (result.risk === "Medium") color = "orange";
                            if (result.risk === "High") color = "red";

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

                        } catch (err) {

                            loading.classList.add("hidden");

                            console.error(err);

                            resultDiv.innerHTML = `
                                <p style="color:red;">
                                    Analysis failed.
                                </p>
                            `;
                        }
                    }
                );
            }
        );

    } catch (err) {

        loading.classList.add("hidden");

        console.error(err);

        resultDiv.innerHTML = `
            <p style="color:red;">
                Unexpected popup error.
            </p>
        `;
    }
};