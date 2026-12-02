
/* =====================================================
   MAISON BELLE | STYLIST ACADEMY
   Interactive Learning Experience

   Designed & Developed by BraxMOV Learning Studio
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       01. COURSE CONFIGURATION
       ================================================= */

    const STORAGE_KEY = "maisonBelleOrientation_v1";
    const PASSING_SCORE = 80;
    const TOTAL_LESSONS = 7;

    const lessonTitles = [
        "Welcome & Orientation",
        "Safety & Sanitation",
        "Hair Artistry & Technique",
        "Client Experience & Etiquette",
        "Business & Financial Essentials",
        "Final Assessment",
        "Course Completion"
    ];

    const state = {
        currentLesson: 0,
        completedLessons: new Set(),
        assessmentScore: null,
        passed: false
    };

    /* =================================================
       02. DOM REFERENCES
       ================================================= */

    const panels = document.querySelectorAll(".lesson-panel");
    const lessonLinks = document.querySelectorAll(".lesson-link");

    const progressBar = document.getElementById("course-progress");
    const progressText = document.getElementById("progress-text");
    const courseStatus = document.getElementById("course-status");

    const startButton = document.getElementById("start-course");
    const restartButton = document.getElementById("restart-course");

    const assessmentContainer =
        document.getElementById("assessment-questions");

    const assessmentFeedback =
        document.getElementById("assessment-feedback");

    const submitAssessment =
        document.getElementById("submit-assessment");

    /* =================================================
       03. UTILITY FUNCTIONS
       ================================================= */

    function announce(message) {
        courseStatus.textContent = message;
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(amount);
    }

    function showFeedback(elementId, message, type) {

        const element = document.getElementById(elementId);

        element.classList.remove("correct", "incorrect");

        if (type) {
            element.classList.add(type);
        }

        element.textContent = message;
    }

    function clearFeedback(elementId) {

        const element = document.getElementById(elementId);

        element.textContent = "";
        element.classList.remove("correct", "incorrect");
    }

    /* =================================================
       04. SAVE AND RESTORE PROGRESS
       ================================================= */

    function saveProgress() {

        const data = {
            currentLesson: state.currentLesson,
            completedLessons: [...state.completedLessons],
            assessmentScore: state.assessmentScore,
            passed: state.passed
        };

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );
        } catch (error) {
            console.warn("Progress could not be saved.", error);
        }
    }

    function loadProgress() {

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) return;

            const data = JSON.parse(saved);

            state.completedLessons = new Set(
                Array.isArray(data.completedLessons)
                    ? data.completedLessons.filter(
                        lesson => Number.isInteger(lesson)
                            && lesson >= 0
                            && lesson <= 4
                    )
                    : []
            );

            state.assessmentScore =
                typeof data.assessmentScore === "number"
                && data.assessmentScore >= 0
                && data.assessmentScore <= 100
                    ? data.assessmentScore
                    : null;

            state.passed =
                data.passed === true
                && state.assessmentScore >= PASSING_SCORE
                && state.completedLessons.size === 5;

            state.currentLesson =
                Number.isInteger(data.currentLesson)
                && data.currentLesson >= 0
                && data.currentLesson < TOTAL_LESSONS
                    ? data.currentLesson
                    : 0;

            if (state.currentLesson === 6 && !state.passed) {
                state.currentLesson = 5;
            }

        } catch (error) {

            console.warn("Saved progress could not be restored.", error);

        }
    }

    /* =================================================
       05. PROGRESS TRACKING
       ================================================= */

    function updateProgress() {

        // Five orientation/learning sections plus assessment.
        const completedCount =
            state.completedLessons.size + (state.passed ? 1 : 0);

        const percentage = Math.min(
            Math.round((completedCount / 6) * 100),
            100
        );

        progressBar.value = percentage;
        progressText.textContent = `${percentage}%`;

        lessonLinks.forEach(link => {

            const index = Number(link.dataset.lesson);
            const completed =
                state.completedLessons.has(index)
                || (index >= 5 && state.passed);

            link.classList.toggle("completed", completed);

            const existingMark =
                link.querySelector(".completion-mark");

            if (existingMark) {
                existingMark.remove();
            }

            if (completed) {

                const mark = document.createElement("span");

                mark.className = "completion-mark";
                mark.textContent = "✓";
                mark.setAttribute("aria-hidden", "true");
                mark.style.marginLeft = "auto";

                link.appendChild(mark);

                link.setAttribute(
                    "aria-label",
                    `${lessonTitles[index]}, completed`
                );

            } else {

                link.setAttribute(
                    "aria-label",
                    lessonTitles[index]
                );

            }

            // Completion is unavailable until the course is passed.
            if (index === 6) {

                link.setAttribute(
                    "aria-disabled",
                    String(!state.passed)
                );

            }

        });

        saveProgress();
    }

    function completeLesson(index) {

        if (index >= 0 && index <= 4) {

            state.completedLessons.add(index);
            updateProgress();

        }
    }

    /* =================================================
       06. COURSE NAVIGATION
       ================================================= */

    function showLesson(index, moveFocus = true) {

        if (!Number.isInteger(index)) return;
        if (index < 0 || index >= TOTAL_LESSONS) return;

        if (index === 6 && !state.passed) {

            announce(
                "Complete all modules and pass the final assessment first."
            );

            return;
        }

        state.currentLesson = index;

        panels.forEach((panel, panelIndex) => {

            panel.hidden = panelIndex !== index;

        });

        lessonLinks.forEach(link => {

            const active =
                Number(link.dataset.lesson) === index;

            link.classList.toggle("active", active);

            if (active) {

                link.setAttribute("aria-current", "step");

            } else {

                link.removeAttribute("aria-current");

            }
        });

        if (index === 6) {
            renderCompletion();
        }

        updateProgress();

        if (moveFocus) {

            const heading = panels[index].querySelector("h1");

            if (heading) {

                heading.focus({ preventScroll: true });
                heading.scrollIntoView({
                    behavior: "auto",
                    block: "start"
                });

            }

            announce(
                `${lessonTitles[index]}. Lesson ${index + 1} of ${TOTAL_LESSONS}.`
            );

        }

        saveProgress();
    }

    startButton.addEventListener("click", () => {

        completeLesson(0);
        showLesson(1);

    });

    lessonLinks.forEach(link => {

        link.addEventListener("click", () => {

            showLesson(Number(link.dataset.lesson));

        });

    });

    document.querySelectorAll("[data-prev]").forEach(button => {

        button.addEventListener("click", () => {

            showLesson(state.currentLesson - 1);

        });

    });

    document.querySelectorAll("[data-next]").forEach(button => {

        button.addEventListener("click", () => {

            const current = state.currentLesson;

            if (
                current >= 1
                && current <= 4
                && !state.completedLessons.has(current)
            ) {

                const messages = {
                    1: "Complete the safety knowledge check correctly before continuing.",
                    2: "Complete the service preparation sequence correctly before continuing.",
                    3: "Complete the client scenario correctly before continuing.",
                    4: "Calculate your weekly earnings before continuing."
                };

                const feedbackIds = {
                    1: "safety-feedback",
                    2: "technique-feedback",
                    3: "etiquette-feedback"
                };

                if (feedbackIds[current]) {

                    showFeedback(
                        feedbackIds[current],
                        messages[current],
                        "incorrect"
                    );

                }

                announce(messages[current]);

                const activity =
                    panels[current].querySelector(
                        "[data-check], #calculate-earnings"
                    );

                if (activity) activity.focus();

                return;
            }

            showLesson(current + 1);

        });

    });

    /* =================================================
       07. MODULE 01 — SAFETY & SANITATION
       ================================================= */

    function checkSafety() {

        const selected = document.querySelector(
            'input[name="safety-question"]:checked'
        );

        if (!selected) {

            showFeedback(
                "safety-feedback",
                "Please select an answer before continuing.",
                "incorrect"
            );

            return;
        }

        if (selected.value === "b") {

            showFeedback(
                "safety-feedback",
                "Correct! Client safety takes priority over appointment timing. Clean and disinfect reusable tools according to applicable requirements and product instructions before beginning the next service.",
                "correct"
            );

            completeLesson(1);

        } else {

            const feedback = {
                a: "Not quite. Beginning a service with improperly prepared tools creates a preventable safety risk. Communicate the delay and prepare clean, disinfected tools.",
                c: "Not quite. Wiping tools with a dry towel does not replace proper cleaning and disinfection. Review the sanitation procedures and try again."
            };

            showFeedback(
                "safety-feedback",
                feedback[selected.value],
                "incorrect"
            );

        }
    }

    /* =================================================
       08. MODULE 02 — HAIR ARTISTRY & TECHNIQUE
       ================================================= */

    function checkTechnique() {

        const consult = document.getElementById(
            "sequence-consult"
        ).value;

        const assess = document.getElementById(
            "sequence-assess"
        ).value;

        const prepare = document.getElementById(
            "sequence-prepare"
        ).value;

        const answers = [consult, assess, prepare];

        if (answers.some(answer => answer === "")) {

            showFeedback(
                "technique-feedback",
                "Assign a position to all three preparation steps.",
                "incorrect"
            );

            return;
        }

        if (new Set(answers).size !== 3) {

            showFeedback(
                "technique-feedback",
                "Each step must have a different position: first, second or third.",
                "incorrect"
            );

            return;
        }

        if (
            consult === "1"
            && assess === "2"
            && prepare === "3"
        ) {

            showFeedback(
                "technique-feedback",
                "Excellent! Start by understanding the client's desired outcome, assess the condition and suitability of their hair, then select the appropriate products, tools and preparation methods.",
                "correct"
            );

            completeLesson(2);

        } else {

            showFeedback(
                "technique-feedback",
                "Not quite. Consider what information you need from the client before evaluating their hair and selecting your tools. Adjust the sequence and try again.",
                "incorrect"
            );

        }
    }

    /* =================================================
       09. MODULE 03 — CLIENT EXPERIENCE & ETIQUETTE
       ================================================= */

    function checkEtiquette() {

        const selected = document.querySelector(
            'input[name="etiquette-question"]:checked'
        );

        if (!selected) {

            showFeedback(
                "etiquette-feedback",
                "Select a response to the client's concern.",
                "incorrect"
            );

            return;
        }

        if (selected.value === "b") {

            showFeedback(
                "etiquette-feedback",
                "Excellent response! Acknowledging the client's concern demonstrates empathy and professionalism. Clarifying expectations helps you identify an appropriate solution while maintaining trust.",
                "correct"
            );

            completeLesson(3);

        } else {

            const feedback = {
                a: "Not quite. Becoming defensive can escalate the situation. Listen to the client's concern and clarify the difference between their expectations and the result.",
                c: "Not quite. Ignoring a concern can damage client trust and retention. Address the issue respectfully before concluding the appointment."
            };

            showFeedback(
                "etiquette-feedback",
                feedback[selected.value],
                "incorrect"
            );

        }
    }

    /* CONNECT KNOWLEDGE CHECK BUTTONS */

    const activityHandlers = {
        safety: checkSafety,
        technique: checkTechnique,
        etiquette: checkEtiquette
    };

    document.querySelectorAll("[data-check]").forEach(button => {

        button.addEventListener("click", () => {

            const activity = button.dataset.check;

            if (activityHandlers[activity]) {
                activityHandlers[activity]();
            }

        });

    });

    /* Clear outdated feedback when answers change. */

    document.querySelectorAll(
        'input[name="safety-question"]'
    ).forEach(input => {

        input.addEventListener("change", () => {
            clearFeedback("safety-feedback");
        });

    });

    document.querySelectorAll(
        'input[name="etiquette-question"]'
    ).forEach(input => {

        input.addEventListener("change", () => {
            clearFeedback("etiquette-feedback");
        });

    });

    [
        "sequence-consult",
        "sequence-assess",
        "sequence-prepare"
    ].forEach(id => {

        document.getElementById(id).addEventListener(
            "change",
            () => clearFeedback("technique-feedback")
        );

    });

    /* =================================================
       10. MODULE 04 — BUSINESS & FINANCE SIMULATION
       ================================================= */

    const clientInput = document.getElementById("client-count");
    const priceInput = document.getElementById("service-price");
    const rentInput = document.getElementById("booth-rent");
    const expenseInput = document.getElementById("weekly-expenses");

    const earningsOutput =
        document.getElementById("earnings-total");

    const calculateButton =
        document.getElementById("calculate-earnings");

    const earningsContainer =
        earningsOutput.closest(".earnings-result");

    // Add a detailed financial breakdown to the existing HTML.

    const financialBreakdown = document.createElement("div");

    financialBreakdown.style.marginTop = "16px";
    financialBreakdown.style.paddingTop = "16px";
    financialBreakdown.style.borderTop =
        "1px solid rgba(255,255,255,0.25)";

    earningsContainer.appendChild(financialBreakdown);

    const financeFeedback = document.createElement("div");

    financeFeedback.id = "finance-feedback";
    financeFeedback.className = "feedback";
    financeFeedback.setAttribute("role", "status");

    calculateButton.insertAdjacentElement(
        "afterend",
        financeFeedback
    );

    function addFinancialRow(label, amount) {

        const row = document.createElement("div");

        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.flexWrap = "wrap";
        row.style.gap = "12px";
        row.style.marginBottom = "8px";

        const labelElement = document.createElement("span");
        labelElement.textContent = label;

        const valueElement = document.createElement("strong");
        valueElement.textContent = formatCurrency(amount);

        row.append(labelElement, valueElement);

        financialBreakdown.appendChild(row);

    }

    function calculateEarnings(markComplete = false) {

        const fields = [
            clientInput,
            priceInput,
            rentInput,
            expenseInput
        ];

        const invalidField = fields.find(field => {

            return field.value.trim() === ""
                || !Number.isFinite(Number(field.value))
                || Number(field.value) < 0
                || !field.checkValidity();

        });

        if (invalidField) {

            earningsOutput.textContent = "—";
            financialBreakdown.replaceChildren();

            showFeedback(
                "finance-feedback",
                "Enter valid, non-negative amounts. Client count must be a whole number.",
                "incorrect"
            );

            if (markComplete) invalidField.focus();

            return;
        }

        const clients = Number(clientInput.value);
        const price = Number(priceInput.value);
        const rent = Number(rentInput.value);
        const expenses = Number(expenseInput.value);

        const revenue = clients * price;
        const totalExpenses = rent + expenses;
        const earnings = revenue - totalExpenses;

        if (
            !Number.isFinite(revenue)
            || !Number.isFinite(totalExpenses)
            || !Number.isFinite(earnings)
        ) {

            earningsOutput.textContent = "—";
            financialBreakdown.replaceChildren();

            showFeedback(
                "finance-feedback",
                "These amounts are too large to calculate. Enter smaller values.",
                "incorrect"
            );

            return;
        }

        earningsOutput.textContent = formatCurrency(earnings);

        financialBreakdown.replaceChildren();

        addFinancialRow("Service revenue", revenue);
        addFinancialRow("Booth rental", rent);
        addFinancialRow("Other expenses", expenses);
        addFinancialRow("Total operating expenses", totalExpenses);

        const breakEvenPrice =
            clients > 0 ? totalExpenses / clients : null;

        if (breakEvenPrice !== null) {

            addFinancialRow(
                "Break-even price per client",
                Math.ceil(breakEvenPrice * 100) / 100
            );

        }

        if (earnings > 0) {

            showFeedback(
                "finance-feedback",
                `Your simulated business generates ${formatCurrency(earnings)} in weekly earnings before taxes and unlisted expenses. Increasing bookings or average service prices, or reducing expenses, can improve profitability.`,
                "correct"
            );

        } else if (earnings === 0) {

            showFeedback(
                "finance-feedback",
                "Your simulated business is breaking even. Revenue covers the listed expenses, but no earnings remain before taxes.",
                null
            );

        } else {

            showFeedback(
                "finance-feedback",
                `Your simulated expenses exceed revenue by ${formatCurrency(Math.abs(earnings))}. Explore how changing bookings, pricing or expenses can improve your financial position.`,
                null
            );

        }

        if (markComplete) {

            completeLesson(4);

            announce(
                `Calculation complete. Estimated weekly earnings: ${formatCurrency(earnings)}.`
            );

        }
    }

    calculateButton.addEventListener("click", () => {

        calculateEarnings(true);

    });

    /* Recalculate automatically when a field changes. */

    [
        clientInput,
        priceInput,
        rentInput,
        expenseInput
    ].forEach(input => {

        input.addEventListener("change", () => {

            calculateEarnings(false);

        });

    });

    /* =================================================
       11. FINAL ASSESSMENT QUESTION BANK
       ================================================= */

    const assessmentQuestions = [

        {
            question:
                "A client arrives before your workstation has been properly prepared. What should you do?",

            options: [
                "Begin the appointment immediately.",
                "Prepare clean and disinfected tools before starting.",
                "Reuse equipment from the previous appointment.",
                "Skip sanitation if the workstation looks clean."
            ],

            correct: 1,

            explanation:
                "Proper cleaning and disinfection help protect clients and stylists from preventable safety risks."
        },

        {
            question:
                "What is the first step in the service preparation process?",

            options: [
                "Apply styling products.",
                "Select a heated styling tool.",
                "Consult with the client.",
                "Begin sectioning the hair."
            ],

            correct: 2,

            explanation:
                "The consultation establishes expectations, desired outcomes and relevant information before selecting a technique."
        },

        {
            question:
                "A client expresses dissatisfaction with the completed service. What is the most professional response?",

            options: [
                "Acknowledge the concern and discuss appropriate solutions.",
                "Explain why the client is incorrect.",
                "Ignore the concern and request payment.",
                "Immediately blame another stylist."
            ],

            correct: 0,

            explanation:
                "Active listening, empathy and solution-oriented communication help maintain professional relationships and client trust."
        },

        {
            question:
                "You serve 10 clients at $100 each. Your weekly booth rental is $200 and other expenses total $100. What are your estimated weekly earnings before taxes?",

            options: [
                "$1,000",
                "$800",
                "$900",
                "$700"
            ],

            correct: 3,

            explanation:
                "Revenue is $1,000. Subtract $200 in booth rental and $100 in other expenses to calculate $700 in estimated earnings."
        },

        {
            question:
                "Before posting a photograph of a client's completed hairstyle on social media, what should you do?",

            options: [
                "Post it automatically because you performed the service.",
                "Obtain the client's permission and follow applicable salon policies.",
                "Post it only if the client is a regular customer.",
                "Assume permission was included in the appointment."
            ],

            correct: 1,

            explanation:
                "Obtaining permission and following applicable policies respects client privacy and supports a professional salon environment."
        }

    ];

    /* =================================================
       12. GENERATE ASSESSMENT INTERFACE
       ================================================= */

    function renderAssessment() {

        assessmentContainer.replaceChildren();

        assessmentQuestions.forEach((question, index) => {

            const card = document.createElement("div");

            card.className = "assessment-question";

            const questionNumber = document.createElement("span");

            questionNumber.className = "eyebrow";

            questionNumber.textContent =
                `QUESTION ${String(index + 1).padStart(2, "0")} OF ${assessmentQuestions.length}`;

            card.appendChild(questionNumber);

            const fieldset = document.createElement("fieldset");

            fieldset.className = "question";

            const legend = document.createElement("legend");

            legend.textContent = question.question;

            fieldset.appendChild(legend);

            question.options.forEach((option, optionIndex) => {

                const label = document.createElement("label");

                label.className = "answer-option";

                const input = document.createElement("input");

                input.type = "radio";
                input.name = `assessment-${index}`;
                input.value = String(optionIndex);

                const answerText = document.createElement("span");

                answerText.textContent = option;

                label.append(input, answerText);

                fieldset.appendChild(label);

            });

            card.appendChild(fieldset);

            const feedback = document.createElement("div");

            feedback.id = `assessment-result-${index}`;
            feedback.className = "feedback";

            card.appendChild(feedback);

            assessmentContainer.appendChild(card);

        });
    }

    /* =================================================
       13. ASSESSMENT GRADING
       ================================================= */

    function gradeAssessment() {

        const answers = [];

        for (let i = 0; i < assessmentQuestions.length; i++) {

            const selected = document.querySelector(
                `input[name="assessment-${i}"]:checked`
            );

            if (!selected) {

                showFeedback(
                    "assessment-feedback",
                    `Please answer Question ${i + 1} before submitting your assessment.`,
                    "incorrect"
                );

                const firstOption = document.querySelector(
                    `input[name="assessment-${i}"]`
                );

                if (firstOption) firstOption.focus();

                return;
            }

            answers.push(Number(selected.value));

        }

        let correctAnswers = 0;

        assessmentQuestions.forEach((question, index) => {

            const correct =
                answers[index] === question.correct;

            if (correct) {
                correctAnswers++;
            }

            const feedbackMessage = correct
                ? `Correct! ${question.explanation}`
                : `Incorrect. The correct answer is: ${question.options[question.correct]} ${question.explanation}`;

            showFeedback(
                `assessment-result-${index}`,
                feedbackMessage,
                correct ? "correct" : "incorrect"
            );

        });

        const score = Math.round(
            (correctAnswers / assessmentQuestions.length) * 100
        );

        state.assessmentScore = score;

        const passedAssessment = score >= PASSING_SCORE;

        const completedAllModules =
            [0, 1, 2, 3, 4].every(
                lesson => state.completedLessons.has(lesson)
            );

        state.passed =
            passedAssessment && completedAllModules;

        const oldCompletionButton =
            document.getElementById("view-completion");

        if (oldCompletionButton) {
            oldCompletionButton.remove();
        }

        if (state.passed) {

            showFeedback(
                "assessment-feedback",
                `Congratulations! You scored ${score}% (${correctAnswers} out of ${assessmentQuestions.length}). You have successfully completed the Maison Belle orientation program. Review your feedback below or view your results.`,
                "correct"
            );

            const completionButton =
                document.createElement("button");

            completionButton.id = "view-completion";
            completionButton.className = "primary-button";
            completionButton.textContent = "View Completion →";
            completionButton.style.marginTop = "20px";

            completionButton.addEventListener("click", () => {

                showLesson(6);

            });

            assessmentFeedback.insertAdjacentElement(
                "afterend",
                completionButton
            );

            completionButton.focus();

        } else if (passedAssessment) {

            const remaining = [0, 1, 2, 3, 4].filter(
                lesson => !state.completedLessons.has(lesson)
            ).map(lesson => lessonTitles[lesson]);

            showFeedback(
                "assessment-feedback",
                `You scored ${score}% and passed the assessment. Complete these remaining sections before receiving your course completion: ${remaining.join(", ")}. Then return and resubmit your assessment.`,
                null
            );

        } else {

            showFeedback(
                "assessment-feedback",
                `You scored ${score}% (${correctAnswers} out of ${assessmentQuestions.length}). A minimum score of ${PASSING_SCORE}% is required. Review the feedback under each question and try again.`,
                "incorrect"
            );

        }

        updateProgress();
        saveProgress();

    }

    submitAssessment.addEventListener(
        "click",
        gradeAssessment
    );

    /* =================================================
       14. COURSE COMPLETION
       ================================================= */

    function renderCompletion() {

        const finalScore =
            document.getElementById("final-score");

        const completionMessage =
            document.getElementById("completion-message");

        finalScore.textContent =
            `${state.assessmentScore ?? 0}%`;

        if (state.assessmentScore === 100) {

            completionMessage.textContent =
                "Outstanding performance! You demonstrated a strong understanding of the salon's introductory safety, service preparation, client experience and business principles.";

        } else {

            completionMessage.textContent =
                "Congratulations! You successfully completed all required orientation activities and achieved the minimum assessment score.";

        }
    }

    /* =================================================
       15. REVIEW AND RESET COURSE
       ================================================= */

    restartButton.addEventListener("click", () => {

        // Review without losing completed course progress.
        showLesson(0);

    });

    const resetButton = document.createElement("button");

    resetButton.className = "secondary-button";
    resetButton.textContent = "Restart Course";
    resetButton.style.marginTop = "16px";
    resetButton.style.width = "100%";

    const sidebarFooter = document.querySelector(".sidebar-footer");

    sidebarFooter.appendChild(resetButton);

    // Add reset control to the welcome screen as well,
    // since the sidebar footer is hidden on mobile.

    const mobileResetButton = resetButton.cloneNode(true);

    mobileResetButton.style.width = "auto";

    document.querySelector(
        "#lesson-0 .instruction-card"
    ).appendChild(mobileResetButton);

    function resetCourse() {

        const confirmed = window.confirm(
            "Restart this course? Your saved progress and assessment score will be cleared."
        );

        if (!confirmed) return;

        state.currentLesson = 0;
        state.completedLessons.clear();
        state.assessmentScore = null;
        state.passed = false;

        try {

            localStorage.removeItem(STORAGE_KEY);

        } catch (error) {

            console.warn("Saved progress could not be removed.");

        }

        document.querySelectorAll('input[type="radio"]')
            .forEach(input => {

                input.checked = false;

            });

        [
            "sequence-consult",
            "sequence-assess",
            "sequence-prepare"
        ].forEach(id => {

            document.getElementById(id).value = "";

        });

        clientInput.value = 12;
        priceInput.value = 120;
        rentInput.value = 250;
        expenseInput.value = 150;

        document.querySelectorAll(".feedback")
            .forEach(element => {

                element.textContent = "";
                element.classList.remove(
                    "correct",
                    "incorrect"
                );

            });

        document.getElementById("view-completion")?.remove();

        document.getElementById("final-score").textContent = "--";
        document.getElementById("completion-message").textContent = "";

        renderAssessment();
        calculateEarnings(false);
        showLesson(0);

        announce("Course restarted. Progress has been cleared.");

    }

    resetButton.addEventListener("click", resetCourse);

    mobileResetButton.addEventListener("click", resetCourse);

    /* =================================================
       16. INITIALIZE LEARNING EXPERIENCE
       ================================================= */

    loadProgress();

    renderAssessment();

    calculateEarnings(false);

    showLesson(state.currentLesson, false);

    updateProgress();

    console.info(
        "Maison Belle Stylist Academy initialized successfully."
    );

});
