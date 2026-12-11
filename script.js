document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("quiz-form");

    if (!form) return;

    const timerDisplay = document.getElementById("timer");
    const results = document.getElementById("quiz-results");
    const submitButton = document.getElementById("submit-quiz");

    const answerKey = {
        q1: "a",
        q2: "b",
        q3: ["malware", "malicious software"],
        q4: "c",
        q5: ["a", "b"],
        q6: ["encryption", "data encryption"],
        q7: "a",
        q8: "a",
        q9: "a",
        q10: ["authentication", "identity verification"]
    };

    const questionText = [
        "What does cybersecurity mainly protect?",
        "Which is an example of phishing?",
        "What is harmful software called?",
        "Which password is generally strongest?",
        "Which actions help protect online accounts?",
        "What is the process of turning readable data into coded data called?",
        "What is one purpose of a firewall?",
        "Why are software updates important?",
        "What is the main reason to back up important files?",
        "What is checking a user's identity called?"
    ];

    let seconds = 600;
    let startedAt;
    let interval = null;
    let submitted = false;

    const formatTime = value => {
        return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
    };

    const updateTimer = () => {
        timerDisplay.textContent = formatTime(seconds);
    };

    const startTimer = () => {
        clearInterval(interval);

        seconds = 600;
        startedAt = Date.now();
        submitted = false;

        submitButton.disabled = false;
        updateTimer();

        interval = setInterval(() => {
            seconds--;
            updateTimer();

            if (seconds <= 0) {
                seconds = 0;
                updateTimer();
                submitQuiz(true);
            }
        }, 1000);
    };

    const selected = name => {
        return Array.from(
            form.querySelectorAll(`[name="${name}"]:checked`)
        ).map(element => element.value);
    };

    const submitQuiz = timedOut => {
        if (submitted) return;

        submitted = true;
        clearInterval(interval);
        submitButton.disabled = true;

        let score = 0;
        const lines = [];

        for (let i = 1; i <= 10; i++) {
            const key = `q${i}`;
            let correct = false;

            if (Array.isArray(answerKey[key])) {
                if (key === "q5") {
                    const values = selected(key).sort();
                    correct = JSON.stringify(values) ===
                        JSON.stringify([...answerKey[key]].sort());
                } else {
                    const answer = form.elements[key].value
                        .trim()
                        .toLowerCase();

                    correct = answerKey[key].includes(answer);
                }
            } else if (["q3", "q6", "q10"].includes(key)) {
                const answer = form.elements[key].value
                    .trim()
                    .toLowerCase();

                correct = answer === answerKey[key];
            } else {
                correct = selected(key)[0] === answerKey[key];
            }

            if (correct) {
                score += 10;
            }

            lines.push(`
                <p>
                    <strong>${i}. ${questionText[i - 1]}</strong><br>
                    ${correct ? "Correct — 10/10 points" : "Incorrect — 0/10 points"}
                </p>
            `);
        }

        const elapsed = timedOut
            ? 600
            : Math.min(600, Math.floor((Date.now() - startedAt) / 1000));

        document.getElementById("result-heading").textContent =
            score >= 70 ? "Result: PASS" : "Result: TRY AGAIN";

        document.getElementById("score-line").textContent =
            `Total score: ${score}/100 (${score / 10}/10 correct). ` +
            (timedOut ? "Time expired. " : "") +
            (score >= 70
                ? "You passed!"
                : "You did not reach the 70-point passing score.");

        document.getElementById("time-line").textContent =
            `Time spent: ${formatTime(elapsed)}`;

        document.getElementById("feedback").innerHTML = lines.join("");

        results.hidden = false;

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    form.addEventListener("submit", event => {
        event.preventDefault();
        submitQuiz(false);
    });

    document.getElementById("retake-quiz").addEventListener("click", () => {
        form.reset();
        results.hidden = true;
        startTimer();
    });

    startTimer();
});
