
/* ==================================================
   NOVAOPS ENGINEERING ACADEMY
   From Code to Deployment

   Developed by BraxMOV Learning Studio
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* ==============================================
       01. CONFIGURATION
       ============================================== */

    const STORAGE_KEY = "novaopsEngineering_v1";
    const PASSING_SCORE = 80;

    const lessonTitles = [
        "Mission Briefing",
        "Software Development Lifecycle",
        "Git & Version Control",
        "Debugging & Troubleshooting",
        "Quality Assurance & Deployment",
        "Final Assessment",
        "Training Completion"
    ];

    const state = {
        currentLesson: 0,
        completedLessons: new Set(),
        assessmentScore: null,
        passed: false
    };

    const $ = id => document.getElementById(id);

    const panels = document.querySelectorAll(".lesson-panel");

    const lessonLinks = document.querySelectorAll(".lesson-link");

    const progressBar = $("course-progress");
    const progressText = $("progress-text");
    const courseStatus = $("course-status");

    /* ==============================================
       02. UTILITIES
       ============================================== */

    function announce(message) {

        if (courseStatus) {
            courseStatus.textContent = message;
        }

    }

    function feedback(id, message, type = "") {

        const element = $(id);

        if (!element) {
            announce(message);
            return;
        }

        element.textContent = message;

        element.classList.remove("correct", "incorrect");

        if (type) {
            element.classList.add(type);
        }

    }

    function bindClick(ids, handler) {

        const bound = new Set();

        ids.forEach(id => {

            const element = $(id);

            if (element && !bound.has(element)) {

                element.addEventListener("click", handler);

                bound.add(element);

            }

        });

    }

    /* ==============================================
       03. SAVE AND RESTORE PROGRESS
       ============================================== */

    function saveProgress() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    currentLesson: state.currentLesson,
                    completedLessons: [
                        ...state.completedLessons
                    ],
                    assessmentScore: state.assessmentScore,
                    passed: state.passed
                })
            );

        } catch (error) {

            console.warn(
                "Unable to save training progress.",
                error
            );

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
                        index =>
                            Number.isInteger(index)
                            && index >= 0
                            && index <= 4
                    )
                    : []
            );

            state.assessmentScore =
                Number.isFinite(data.assessmentScore)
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
                && data.currentLesson <= 6
                    ? data.currentLesson
                    : 0;

            if (state.currentLesson === 6 && !state.passed) {

                state.currentLesson = 5;

            }

        } catch (error) {

            console.warn(
                "Unable to restore saved progress.",
                error
            );

        }

    }

    /* ==============================================
       04. COURSE PROGRESS
       ============================================== */

    function updateProgress() {

        const completed =
            state.completedLessons.size
            + (state.passed ? 1 : 0);

        const percent = Math.round(
            (completed / 6) * 100
        );

        if (progressBar) {
            progressBar.value = percent;
        }

        if (progressText) {
            progressText.textContent = `${percent}%`;
        }

        lessonLinks.forEach(link => {

            const index = Number(link.dataset.lesson);

            const finished =
                state.completedLessons.has(index)
                || (index >= 5 && state.passed);

            link.classList.toggle("completed", finished);

            link.querySelector(".completion-mark")?.remove();

            if (finished) {

                const mark = document.createElement("span");

                mark.className = "completion-mark";
                mark.textContent = "✓";
                mark.setAttribute("aria-hidden", "true");

                link.appendChild(mark);

            }

            link.setAttribute(
                "aria-label",
                lessonTitles[index]
                + (finished ? ", completed" : "")
            );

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

    /* ==============================================
       05. NAVIGATION
       ============================================== */

    function showLesson(index, moveFocus = true) {

        if (
            !Number.isInteger(index)
            || index < 0
            || index > 6
            || !$(`lesson-${index}`)
        ) {
            return;
        }

        if (index === 6 && !state.passed) {

            announce(
                "Complete all training modules and pass the assessment first."
            );

            return;

        }

        state.currentLesson = index;

        panels.forEach(panel => {

            panel.hidden =
                panel.id !== `lesson-${index}`;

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

        if (moveFocus) {

            const heading =
                $(`lesson-${index}`).querySelector("h1");

            if (heading) {

                heading.setAttribute("tabindex", "-1");

                heading.focus({ preventScroll: true });

                heading.scrollIntoView({
                    behavior: "auto",
                    block: "start"
                });

            }

            announce(
                `${lessonTitles[index]}. Section ${index + 1} of 7.`
            );

        }

        updateProgress();

    }

    bindClick(
        ["start-course", "start-training"],
        () => {

            completeLesson(0);
            showLesson(1);

        }
    );

    lessonLinks.forEach(link => {

        link.addEventListener("click", () => {

            showLesson(Number(link.dataset.lesson));

        });

    });

    document.querySelectorAll("[data-prev]")
        .forEach(button => {

            button.addEventListener("click", () => {

                showLesson(state.currentLesson - 1);

            });

        });

    document.querySelectorAll("[data-next]")
        .forEach(button => {

            button.addEventListener("click", () => {

                const current = state.currentLesson;

                if (
                    current >= 1
                    && current <= 4
                    && !state.completedLessons.has(current)
                ) {

                    const message =
                        "Complete the interactive exercise successfully before continuing.";

                    const messageIds = {
                        1: "lifecycle-feedback",
                        2: "git-feedback",
                        3: "debug-feedback",
                        4: "qa-feedback"
                    };

                    feedback(
                        messageIds[current],
                        message,
                        "incorrect"
                    );

                    announce(message);

                    return;

                }

                showLesson(current + 1);

            });

        });

    /* ==============================================
       06. SOFTWARE DEVELOPMENT LIFECYCLE
       ============================================== */

    const lifecycleStages = [
        ["requirements", 1],
        ["planning", 2],
        ["development", 3],
        ["testing", 4],
        ["deployment", 5]
    ];

    function checkLifecycle() {

        const selections = lifecycleStages.map(
            ([stage, expected]) => {

                const element =
                    $(`sequence-${stage}`)
                    || $(`stage-${stage}`)
                    || $(`sdlc-${stage}`);

                return {
                    value: element
                        ? Number(element.value)
                        : 0,
                    expected
                };

            }
        );

        if (selections.some(item => item.value === 0)) {

            feedback(
                "lifecycle-feedback",
                "Assign a position to every development stage.",
                "incorrect"
            );

            return;

        }

        const unique = new Set(
            selections.map(item => item.value)
        );

        if (unique.size !== lifecycleStages.length) {

            feedback(
                "lifecycle-feedback",
                "Each development stage must have a unique position.",
                "incorrect"
            );

            return;

        }

        const correct = selections.every(
            item => item.value === item.expected
        );

        if (correct) {

            feedback(
                "lifecycle-feedback",
                "Excellent! Requirements establish the problem, planning defines the approach, development builds the solution, testing evaluates quality, and deployment releases the application. Real-world teams often revisit these stages iteratively.",
                "correct"
            );

            completeLesson(1);

        } else {

            feedback(
                "lifecycle-feedback",
                "Not quite. Begin by understanding the requirements. Plan the solution before developing it, then test the application before deployment.",
                "incorrect"
            );

        }

    }

    bindClick(
        ["check-lifecycle", "check-sequence"],
        checkLifecycle
    );

    /* ==============================================
       07. GIT TERMINAL SIMULATOR
       ============================================== */

    const terminalOutput = $("terminal-output");
    const terminalInput = $("terminal-input");

    const gitState = {
        branch: "main",
        inspected: false,
        staged: false,
        committed: false
    };

    function terminalLine(message, type = "info") {

        if (!terminalOutput) return;

        const line = document.createElement("div");

        line.className = `terminal-line ${type}`;

        line.textContent = message;

        terminalOutput.appendChild(line);

        terminalOutput.scrollTop =
            terminalOutput.scrollHeight;

    }

    function initializeTerminal() {

        if (!terminalOutput) return;

        terminalOutput.replaceChildren();

        gitState.branch = "main";
        gitState.inspected = false;
        gitState.staged = false;
        gitState.committed = false;

        terminalLine(
            "NovaOps Engineering Sandbox v1.0",
            "success"
        );

        terminalLine(
            "Repository: novaops-checkout"
        );

        terminalLine(
            "Current branch: main"
        );

        terminalLine(
            "Assignment: Create a feature branch, inspect the repository, stage the supplied changes and commit your work."
        );

        terminalLine(
            'Type "help" to view supported commands.'
        );

    }

    function checkGitCompletion() {

        const finished =
            gitState.branch === "feature/checkout"
            && gitState.inspected
            && gitState.staged
            && gitState.committed;

        if (finished) {

            terminalLine(
                "MISSION COMPLETE: Git workflow validated.",
                "success"
            );

            feedback(
                "git-feedback",
                "Excellent work! You created a feature branch, checked the repository status, staged changes and recorded a commit. In a real team, the next step would generally involve pushing the branch and opening a pull request.",
                "correct"
            );

            completeLesson(2);

        }

    }

    function executeCommand() {

        if (!terminalInput) return;

        const command = terminalInput.value
            .trim()
            .replace(/\s+/g, " ");

        if (!command) return;

        terminalInput.value = "";

        terminalLine(
            `$ ${command}`,
            "command"
        );

        /* Help */

        if (command === "help") {

            terminalLine(
                "Supported commands:"
            );

            terminalLine(
                "git status"
            );

            terminalLine(
                "git branch"
            );

            terminalLine(
                "git checkout -b feature/checkout"
            );

            terminalLine(
                "git switch -c feature/checkout"
            );

            terminalLine(
                "git add ."
            );

            terminalLine(
                'git commit -m "Describe your changes"'
            );

            terminalLine(
                "git log"
            );

            terminalLine(
                "clear"
            );

        }

        /* Repository status */

        else if (command === "git status") {

            terminalLine(
                `On branch ${gitState.branch}`
            );

            if (gitState.committed) {

                terminalLine(
                    "Working tree clean.",
                    "success"
                );

            } else if (gitState.staged) {

                terminalLine(
                    "Changes to be committed:"
                );

                terminalLine(
                    "    modified: checkout.js"
                );

            } else {

                terminalLine(
                    "Changes not staged for commit:"
                );

                terminalLine(
                    "    modified: checkout.js",
                    "error"
                );

            }

            if (gitState.branch === "feature/checkout") {

                gitState.inspected = true;

            }

        }

        /* List branches */

        else if (command === "git branch") {

            terminalLine(
                gitState.branch === "main"
                    ? "* main"
                    : "  main\n* feature/checkout"
            );

        }

        /* Create feature branch */

        else if (
            command === "git checkout -b feature/checkout"
            || command === "git switch -c feature/checkout"
        ) {

            if (gitState.branch === "feature/checkout") {

                terminalLine(
                    "The feature branch already exists.",
                    "info"
                );

            } else {

                gitState.branch = "feature/checkout";

                terminalLine(
                    "Switched to a new branch 'feature/checkout'.",
                    "success"
                );

            }

        }

        /* Stage changes */

        else if (
            command === "git add ."
            || command === "git add checkout.js"
        ) {

            if (gitState.branch !== "feature/checkout") {

                terminalLine(
                    "Training requirement: Create the feature branch first.",
                    "error"
                );

            } else if (!gitState.inspected) {

                terminalLine(
                    "Training requirement: Inspect the repository using git status first.",
                    "error"
                );

            } else if (gitState.committed) {

                terminalLine(
                    "No new changes to stage."
                );

            } else {

                gitState.staged = true;

                terminalLine(
                    "Simulation: checkout.js staged successfully.",
                    "success"
                );

            }

        }

        /* Commit changes */

        else if (
            /^git commit -m (["']).+\1$/.test(command)
        ) {

            if (
                gitState.branch !== "feature/checkout"
                || !gitState.staged
            ) {

                terminalLine(
                    "Create the feature branch and stage your changes before committing.",
                    "error"
                );

            } else if (gitState.committed) {

                terminalLine(
                    "Nothing to commit, working tree clean."
                );

            } else {

                gitState.committed = true;

                terminalLine(
                    "[feature/checkout a7c9201] Commit recorded",
                    "success"
                );

                terminalLine(
                    "1 file changed, simulated commit complete."
                );

            }

        }

        /* View simulated history */

        else if (command === "git log") {

            if (gitState.committed) {

                terminalLine(
                    "a7c9201 — Feature checkout changes"
                );

            }

            terminalLine(
                "8d24b01 — Initial project setup"
            );

        }

        /* Clear terminal */

        else if (command === "clear") {

            terminalOutput?.replaceChildren();

        }

        /* Unsupported command */

        else {

            terminalLine(
                "Command not recognized by this training simulator. Type help to view supported commands.",
                "error"
            );

        }

        checkGitCompletion();

        announce(
            "Simulated command processed. Review the terminal output."
        );

        terminalInput.focus();

    }

    bindClick(
        ["run-command", "execute-command"],
        executeCommand
    );

    if (terminalInput) {

        terminalInput.addEventListener(
            "keydown",
            event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    executeCommand();

                }

            }
        );

    }

    bindClick(
        ["reset-terminal"],
        initializeTerminal
    );

    /* ==============================================
       08. INTERACTIVE DEBUGGING LAB
       ============================================== */

    const originalCode =
`function calculateTotal(price, quantity) {
    return price + quantity;
}

calculateTotal(25, 4);`;

    const codeInput =
        $("code-input")
        || $("code-editor")
        || $("debug-code");

    const testOutput =
        $("test-output")
        || $("debug-output");

    function setTestOutput(message, type = "") {

        if (!testOutput) {

            announce(message);

            return;

        }

        testOutput.textContent = message;

        testOutput.classList.remove(
            "success",
            "error"
        );

        if (type) {

            testOutput.classList.add(type);

        }

    }

    function resetCode() {

        if (codeInput) {

            codeInput.value = originalCode;

        }

        setTestOutput(
            "Ready. Identify the faulty arithmetic operator and run the simulated tests."
        );

        feedback("debug-feedback", "");

    }

    function runTests() {

        if (!codeInput) return;

        const source = codeInput.value.trim();

        if (!source) {

            setTestOutput(
                "ERROR: No source code provided.",
                "error"
            );

            return;

        }

        /*
         * Rule-based validation.
         * No eval(), Function(), or arbitrary
         * JavaScript execution is used.
         *
         * This checks the expected exercise structure,
         * not general JavaScript syntax or behavior.
         */

        const expectedPattern =
            /^function\s+calculateTotal\s*\(\s*price\s*,\s*quantity\s*\)\s*\{\s*return\s+(?:price\s*\*\s*quantity|quantity\s*\*\s*price)\s*;?\s*\}\s*(?:calculateTotal\s*\(\s*25\s*,\s*4\s*\)\s*;?)?$/;

        const correct =
            expectedPattern.test(source);

        if (correct) {

            const examples = [
                { price: 25, quantity: 4 },
                { price: 10, quantity: 3 },
                { price: 50, quantity: 0 }
            ];

            const simulatedResults = examples.map(
                test => {

                    const total =
                        test.price * test.quantity;

                    return (
                        `✓ Example: ${test.price} × ${test.quantity} = ${total}`
                    );

                }
            );

            setTestOutput(
                [
                    "NOVAOPS TEST SIMULATOR",
                    "",
                    "✓ Expected code structure recognized.",
                    "✓ Multiplication operator validated.",
                    "",
                    ...simulatedResults,
                    "",
                    "SIMULATED EXERCISE: PASSED"
                ].join("\n"),
                "success"
            );

            feedback(
                "debug-feedback",
                "Excellent! The original function added price and quantity instead of multiplying them. The corrected expression calculates the total cost based on the number of products purchased.",
                "correct"
            );

            completeLesson(3);

        } else {

            setTestOutput(
                [
                    "NOVAOPS TEST SIMULATOR",
                    "",
                    "✗ Expected correction not recognized.",
                    "",
                    "Expected calculation: 25 × 4 = 100",
                    "Original calculation: 25 + 4 = 29",
                    "",
                    "HINT: Replace the addition operator with the multiplication operator while preserving the original function structure."
                ].join("\n"),
                "error"
            );

            feedback(
                "debug-feedback",
                "Review the arithmetic operator used in your return statement, then try again.",
                "incorrect"
            );

        }

    }

    bindClick(
        ["run-tests", "run-code", "test-code"],
        runTests
    );

    bindClick(
        ["reset-code"],
        resetCode
    );

    if (codeInput) {

        codeInput.addEventListener("input", () => {

            setTestOutput(
                "Source modified. Run the simulated tests to validate your correction."
            );

            feedback("debug-feedback", "");

        });

    }

    /* ==============================================
       09. QUALITY ASSURANCE & DEPLOYMENT
       ============================================== */

    /*
     * Expected QA exercise:
     *
     * Functional test: PASS
     * Keyboard navigation: FAIL
     * Code review: PENDING
     * Security check: FAIL
     *
     * The learner must identify all three
     * unresolved deployment blockers.
     */

    function checkQA() {

        const selected = [
            ...document.querySelectorAll(
                'input[name="qa-check"]:checked'
            )
        ].map(input => input.value);

        const required = [
            "accessibility",
            "review",
            "security"
        ];

        const correct =
            selected.length === required.length
            && required.every(
                value => selected.includes(value)
            );

        if (selected.length === 0) {

            feedback(
                "qa-feedback",
                "Select the unresolved issues that must be addressed before this application can be released.",
                "incorrect"
            );

            return;

        }

        if (correct) {

            feedback(
                "qa-feedback",
                "Release correctly blocked. Resolve the failed keyboard navigation test, complete code review and address the security issue before approving this simulated deployment. Functional correctness alone does not establish release readiness.",
                "correct"
            );

            completeLesson(4);

        } else {

            feedback(
                "qa-feedback",
                "Not quite. Review every test result. Failed accessibility and security checks, along with the pending required code review, must be resolved under this project's release criteria.",
                "incorrect"
            );

        }

    }

    bindClick(
        ["check-qa", "submit-qa", "check-deployment"],
        checkQA
    );

    /* ==============================================
       10. FINAL ASSESSMENT
       ============================================== */

    const questions = [

        {
            question:
                "What should a software development team establish before building a new feature?",

            options: [
                "Production deployment settings",
                "Requirements and acceptance criteria",
                "The final release announcement",
                "The application color scheme only"
            ],

            correct: 1,

            explanation:
                "Requirements and acceptance criteria establish what the feature must accomplish and how success will be evaluated."
        },

        {
            question:
                "What is the purpose of creating a feature branch?",

            options: [
                "To permanently delete the main branch",
                "To bypass all code reviews",
                "To isolate development work from the main branch",
                "To automatically deploy code"
            ],

            correct: 2,

            explanation:
                "Feature branches allow developers to work on changes independently before integrating them into the shared codebase."
        },

        {
            question:
                "Which Git command records staged changes in the local repository?",

            options: [
                "git commit",
                "git status",
                "git branch",
                "git log"
            ],

            correct: 0,

            explanation:
                "Git commit records staged changes as a new commit in the local repository history."
        },

        {
            question:
                "A function uses price + quantity to calculate a purchase total. Which correction is appropriate?",

            options: [
                "price - quantity",
                "price / quantity",
                "quantity + price",
                "price * quantity"
            ],

            correct: 3,

            explanation:
                "Multiplication calculates the total cost by combining the individual product price with the quantity purchased."
        },

        {
            question:
                "An application passes functional tests but fails required security and accessibility checks. What should happen next?",

            options: [
                "Deploy immediately",
                "Resolve the failed checks and retest before release",
                "Ignore the failures",
                "Remove the failing tests"
            ],

            correct: 1,

            explanation:
                "Release readiness includes functional quality, accessibility, security and the project's required approval processes."
        }

    ];

    const assessmentContainer =
        $("assessment-questions");

    function renderAssessment() {

        if (!assessmentContainer) return;

        assessmentContainer.replaceChildren();

        questions.forEach((item, index) => {

            const card =
                document.createElement("article");

            card.className = "assessment-question";

            const heading =
                document.createElement("span");

            heading.className = "eyebrow";

            heading.textContent =
                `QUESTION ${String(index + 1).padStart(2, "0")} / 05`;

            const fieldset =
                document.createElement("fieldset");

            fieldset.className = "question";

            const legend =
                document.createElement("legend");

            legend.textContent = item.question;

            fieldset.appendChild(legend);

            item.options.forEach((option, optionIndex) => {

                const label =
                    document.createElement("label");

                label.className = "answer-option";

                const input =
                    document.createElement("input");

                input.type = "radio";

                input.name = `assessment-${index}`;

                input.value = String(optionIndex);

                const text =
                    document.createElement("span");

                text.textContent = option;

                label.append(input, text);

                fieldset.appendChild(label);

            });

            const result =
                document.createElement("div");

            result.id = `assessment-result-${index}`;

            result.className = "feedback";

            card.append(
                heading,
                fieldset,
                result
            );

            assessmentContainer.appendChild(card);

        });

    }

    /* ==============================================
       11. ASSESSMENT GRADING
       ============================================== */

    function gradeAssessment() {

        const answers = [];

        for (
            let index = 0;
            index < questions.length;
            index++
        ) {

            const selected =
                document.querySelector(
                    `input[name="assessment-${index}"]:checked`
                );

            if (!selected) {

                feedback(
                    "assessment-feedback",
                    `Please answer Question ${index + 1}.`,
                    "incorrect"
                );

                document.querySelector(
                    `input[name="assessment-${index}"]`
                )?.focus();

                return;

            }

            answers.push(Number(selected.value));

        }

        let correctCount = 0;

        questions.forEach((item, index) => {

            const correct =
                answers[index] === item.correct;

            if (correct) {

                correctCount++;

            }

            feedback(
                `assessment-result-${index}`,
                correct
                    ? `Correct! ${item.explanation}`
                    : `Incorrect. Correct answer: ${item.options[item.correct]}. ${item.explanation}`,
                correct ? "correct" : "incorrect"
            );

        });

        const score = Math.round(
            correctCount / questions.length * 100
        );

        state.assessmentScore = score;

        const allModulesComplete =
            [0, 1, 2, 3, 4].every(
                index =>
                    state.completedLessons.has(index)
            );

        state.passed =
            score >= PASSING_SCORE
            && allModulesComplete;

        $("view-completion")?.remove();

        if (state.passed) {

            feedback(
                "assessment-feedback",
                `Training passed! You scored ${score}% (${correctCount} of ${questions.length}). All engineering modules have been completed.`,
                "correct"
            );

            const button =
                document.createElement("button");

            button.id = "view-completion";

            button.className = "primary-button";

            button.textContent =
                "View Engineering Results →";

            button.style.marginTop = "20px";

            button.addEventListener(
                "click",
                () => showLesson(6)
            );

            $("assessment-feedback")
                ?.insertAdjacentElement(
                    "afterend",
                    button
                );

            button.focus();

        } else if (score >= PASSING_SCORE) {

            const remaining =
                [0, 1, 2, 3, 4]
                    .filter(index =>
                        !state.completedLessons.has(index)
                    )
                    .map(index => lessonTitles[index]);

            feedback(
                "assessment-feedback",
                `Assessment passed with ${score}%. Complete the following remaining sections, then resubmit your assessment: ${remaining.join(", ")}.`,
                ""
            );

        } else {

            feedback(
                "assessment-feedback",
                `Your score is ${score}%. A minimum of 80% is required. Review the feedback and try again.`,
                "incorrect"
            );

        }

        updateProgress();

    }

    bindClick(
        ["submit-assessment"],
        gradeAssessment
    );

    /* ==============================================
       12. COMPLETION EXPERIENCE
       ============================================== */

    function renderCompletion() {

        if ($("final-score")) {

            $("final-score").textContent =
                `${state.assessmentScore ?? 0}%`;

        }

        if ($("completion-message")) {

            $("completion-message").textContent =
                state.assessmentScore === 100
                    ? "Outstanding performance. You successfully demonstrated foundational knowledge of the software development lifecycle, Git workflows, debugging and release quality assurance."
                    : "Congratulations. You completed the engineering simulations and achieved the required assessment score.";

        }

    }

    bindClick(
        ["review-course", "restart-course"],
        () => showLesson(0)
    );

    /* ==============================================
       13. RESET TRAINING
       ============================================== */

    function resetTraining() {

        const confirmed = window.confirm(
            "Restart NovaOps Engineering Academy? Your saved progress and assessment score will be cleared."
        );

        if (!confirmed) return;

        state.currentLesson = 0;
        state.completedLessons.clear();
        state.assessmentScore = null;
        state.passed = false;

        try {

            localStorage.removeItem(STORAGE_KEY);

        } catch (error) {

            console.warn(
                "Saved progress could not be cleared."
            );

        }

        document.querySelectorAll(
            'input[type="radio"], input[type="checkbox"]'
        ).forEach(input => {

            input.checked = false;

        });

        document.querySelectorAll("select")
            .forEach(select => {

                select.selectedIndex = 0;

            });

        document.querySelectorAll(".feedback")
            .forEach(element => {

                element.textContent = "";

                element.classList.remove(
                    "correct",
                    "incorrect"
                );

            });

        $("view-completion")?.remove();

        initializeTerminal();
        resetCode();
        renderAssessment();
        showLesson(0);

        announce(
            "Engineering training restarted."
        );

    }

    bindClick(
        ["reset-course", "reset-training"],
        resetTraining
    );

    /* ==============================================
       14. ACTIVITY BUTTON CONNECTIONS
       ============================================== */

    const activityHandlers = {
        lifecycle: checkLifecycle,
        sdlc: checkLifecycle,
        qa: checkQA,
        deployment: checkQA,
        debug: runTests,
        debugging: runTests
    };

    document.querySelectorAll("[data-check]")
        .forEach(button => {

            /*
             * Avoid registering duplicate handlers
             * on buttons already connected by ID.
             */

            const boundIds = [
                "check-lifecycle",
                "check-sequence",
                "check-qa",
                "submit-qa",
                "check-deployment",
                "run-tests",
                "run-code",
                "test-code"
            ];

            if (boundIds.includes(button.id)) return;

            const handler =
                activityHandlers[button.dataset.check];

            if (handler) {

                button.addEventListener(
                    "click",
                    handler
                );

            }

        });

    /* ==============================================
       15. INITIALIZATION
       ============================================== */

    loadProgress();

    initializeTerminal();

    resetCode();

    renderAssessment();

    showLesson(
        state.currentLesson,
        false
    );

    updateProgress();

    console.info(
        "NovaOps Engineering Academy initialized."
    );

});
