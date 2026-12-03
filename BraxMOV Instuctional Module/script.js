
/* ==================================================
   BRAXMOV — THE EMPLOYEE EXPERIENCE

   Interactive Employee Onboarding
   Designed & Developed by BraxMOV Learning Studio
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* ==============================================
       01. COURSE CONFIGURATION
       ============================================== */

    const STORAGE_KEY = "braxmovEmployeeExperience_v1";

    const PASSING_SCORE = 80;

    const TOTAL_SCREENS = 6;

    const chapterNames = [
        "Welcome",
        "Our Company",
        "Your Role",
        "Safety & Expectations",
        "Final Assessment",
        "Completion"
    ];

    const $ = id => document.getElementById(id);

    const screens = document.querySelectorAll(
        ".experience-screen"
    );

    const chapterIndicators = document.querySelectorAll(
        ".chapter-indicator"
    );


    /* ==============================================
       02. APPLICATION STATE
       ============================================== */

    function createInitialState() {

        return {

            currentScreen: 0,

            completedModules: [],

            assessmentScore: null,

            passed: false,

            responses: {

                company: "",

                assignments: {
                    a: "",
                    b: "",
                    c: ""
                },

                standards: [],

                assessment: {}

            }

        };

    }

    let state = createInitialState();


    /* ==============================================
       03. ACCESSIBLE ANNOUNCEMENTS
       ============================================== */

    function announce(message) {

        const announcement = $("course-announcement");

        if (announcement) {

            announcement.textContent = message;

        }

    }


    /* ==============================================
       04. FEEDBACK SYSTEM
       ============================================== */

    function showFeedback(id, message, type = "") {

        const element = $(id);

        if (!element) return;

        element.textContent = message;

        element.classList.remove(
            "correct",
            "incorrect",
            "success",
            "error"
        );

        if (type) {

            element.classList.add(type);

        }

    }

    function clearFeedback(id) {

        showFeedback(id, "");

    }


    /* ==============================================
       05. SAVE COURSE PROGRESS
       ============================================== */

    function saveProgress() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(state)
            );

        } catch (error) {

            console.warn(
                "Course progress could not be saved.",
                error
            );

        }

    }


    /* ==============================================
       06. RESTORE COURSE PROGRESS
       ============================================== */

    function loadProgress() {

        try {

            const savedProgress =
                localStorage.getItem(STORAGE_KEY);

            if (!savedProgress) return;

            const saved = JSON.parse(savedProgress);

            if (!saved || typeof saved !== "object") {

                return;

            }

            const completed = Array.isArray(
                saved.completedModules
            )
                ? saved.completedModules
                : [];

            state.completedModules = [
                ...new Set(
                    completed.filter(
                        module =>
                            Number.isInteger(module)
                            && module >= 0
                            && module <= 3
                    )
                )
            ];

            state.assessmentScore =
                Number.isFinite(saved.assessmentScore)
                && saved.assessmentScore >= 0
                && saved.assessmentScore <= 100
                    ? saved.assessmentScore
                    : null;

            state.passed =
                saved.passed === true
                && state.assessmentScore >= PASSING_SCORE
                && [0, 1, 2, 3].every(
                    module =>
                        state.completedModules.includes(module)
                );

            const responses = saved.responses || {};

            state.responses.company =
                typeof responses.company === "string"
                    ? responses.company
                    : "";

            state.responses.assignments = {

                a: responses.assignments?.a || "",
                b: responses.assignments?.b || "",
                c: responses.assignments?.c || ""

            };

            state.responses.standards =
                Array.isArray(responses.standards)
                    ? responses.standards
                    : [];

            state.responses.assessment =
                responses.assessment
                && typeof responses.assessment === "object"
                    ? responses.assessment
                    : {};

            const requestedScreen =
                Number.isInteger(saved.currentScreen)
                    ? saved.currentScreen
                    : 0;

            state.currentScreen = Math.max(
                0,
                Math.min(
                    requestedScreen,
                    getHighestUnlockedScreen()
                )
            );

        } catch (error) {

            console.warn(
                "Saved progress could not be restored.",
                error
            );

            state = createInitialState();

        }

    }


    /* ==============================================
       07. MODULE COMPLETION
       ============================================== */

    function isComplete(module) {

        return state.completedModules.includes(module);

    }

    function completeModule(module) {

        if (!isComplete(module)) {

            state.completedModules.push(module);

        }

        updateProgress();

    }

    function getHighestUnlockedScreen() {

        if (!isComplete(0)) return 0;

        if (!isComplete(1)) return 1;

        if (!isComplete(2)) return 2;

        if (!isComplete(3)) return 3;

        if (!state.passed) return 4;

        return 5;

    }


    /* ==============================================
       08. UPDATE PROGRESS INDICATORS
       ============================================== */

    function updateProgress() {

        /*
         * Progress is divided into five milestones:
         *
         * Welcome completed       = 20%
         * Company completed       = 40%
         * Role completed          = 60%
         * Standards completed     = 80%
         * Assessment passed       = 100%
         */

        const completedCount =
            state.completedModules.length
            + (state.passed ? 1 : 0);

        const percentage = Math.min(
            100,
            completedCount * 20
        );

        if ($("course-progress")) {

            $("course-progress").value = percentage;

        }

        if ($("progress-text")) {

            $("progress-text").textContent =
                `${percentage}% Complete`;

        }

        if ($("current-chapter")) {

            $("current-chapter").textContent =
                chapterNames[state.currentScreen];

        }

        if ($("chapter-counter")) {

            $("chapter-counter").textContent =
                `${String(state.currentScreen + 1)
                    .padStart(2, "0")} / 06`;

        }

        chapterIndicators.forEach(indicator => {

            const step = Number(
                indicator.dataset.step
            );

            const active =
                step === state.currentScreen;

            const completed =
                isComplete(step)
                || (step >= 4 && state.passed);

            indicator.classList.toggle(
                "active",
                active
            );

            indicator.classList.toggle(
                "completed",
                completed
            );

            if (active) {

                indicator.setAttribute(
                    "aria-current",
                    "step"
                );

            } else {

                indicator.removeAttribute(
                    "aria-current"
                );

            }

        });

        updateContinueButtons();

        saveProgress();

    }


    /* ==============================================
       09. UNLOCK CONTINUE BUTTONS
       ============================================== */

    function updateContinueButtons() {

        const companyButton = $("continue-company");

        const roleButton = $("continue-role");

        const standardsButton = $("continue-standards");

        if (companyButton) {

            companyButton.disabled = !isComplete(1);

        }

        if (roleButton) {

            roleButton.disabled = !isComplete(2);

        }

        if (standardsButton) {

            standardsButton.disabled = !isComplete(3);

        }

    }


    /* ==============================================
       10. SCREEN NAVIGATION
       ============================================== */

    function showScreen(index, moveFocus = true) {

        if (
            !Number.isInteger(index)
            || index < 0
            || index >= TOTAL_SCREENS
        ) {

            return;

        }

        if (index > getHighestUnlockedScreen()) {

            announce(
                "Complete the current activity before continuing."
            );

            return;

        }

        const targetScreen = $(`screen-${index}`);

        if (!targetScreen) return;

        screens.forEach(screen => {

            screen.hidden =
                screen.id !== `screen-${index}`;

        });

        state.currentScreen = index;

        if (index === 5) {

            renderCompletion();

        }

        updateProgress();

        if (moveFocus) {

            const heading =
                targetScreen.querySelector("h1");

            if (heading) {

                heading.setAttribute(
                    "tabindex",
                    "-1"
                );

                heading.focus({
                    preventScroll: true
                });

            }

            window.scrollTo({
                top: 0,
                behavior: "auto"
            });

            announce(
                `${chapterNames[index]}. Section ${
                    index + 1
                } of ${TOTAL_SCREENS}.`
            );

        }

    }


    /* ==============================================
       11. START EXPERIENCE
       ============================================== */

    $("start-course")?.addEventListener(
        "click",
        () => {

            completeModule(0);

            showScreen(1);

        }
    );


    /* ==============================================
       12. PREVIOUS & CONTINUE BUTTONS
       ============================================== */

    document.querySelectorAll("[data-next]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    showScreen(
                        Number(button.dataset.next)
                    );

                }
            );

        });

    document.querySelectorAll("[data-back]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    showScreen(
                        Number(button.dataset.back)
                    );

                }
            );

        });


    /* ==============================================
       13. MODULE ONE — COMPANY KNOWLEDGE
       ============================================== */

    const companyOptions =
        document.querySelectorAll(
            'input[name="company-question"]'
        );

    companyOptions.forEach(option => {

        option.addEventListener("change", () => {

            state.responses.company = option.value;

            clearFeedback("company-feedback");

            saveProgress();

        });

    });

    function checkCompanyKnowledge() {

        const selected = document.querySelector(
            'input[name="company-question"]:checked'
        );

        if (!selected) {

            showFeedback(
                "company-feedback",
                "Please select a response before submitting.",
                "incorrect"
            );

            companyOptions[0]?.focus();

            return;

        }

        state.responses.company = selected.value;

        if (selected.value === "b") {

            showFeedback(
                "company-feedback",

                "Correct! BraxMOV transforms information into clear, practical learning experiences that support understanding and performance. Our purpose extends beyond visual presentation. We design with the learner and the desired outcome in mind. Chapter One is complete.",

                "correct"
            );

            completeModule(1);

            announce(
                "Correct response. Chapter One complete. Continue to Your Role is now available."
            );

            $("continue-company")?.focus();

        } else {

            showFeedback(
                "company-feedback",

                "Not quite. BraxMOV prioritizes meaningful learning outcomes rather than appearance alone or a one-size-fits-all approach. Review the company philosophy and try again.",

                "incorrect"
            );

        }

        saveProgress();

    }

    $("check-company")?.addEventListener(
        "click",
        checkCompanyKnowledge
    );


    /* ==============================================
       14. MODULE TWO — CLIENT ASSIGNMENT MATCHING
       ============================================== */

    const assignments = [

        {

            key: "a",

            id: "assignment-a",

            feedbackId: "assignment-a-feedback",

            correct: "guide",

            success:
                "Correct! A training guide provides a written reference that employees can consult during their workflow.",

            incorrect:
                "Consider a deliverable employees can quickly reference while preparing property listings."

        },

        {

            key: "b",

            id: "assignment-b",

            feedbackId: "assignment-b-feedback",

            correct: "video",

            success:
                "Correct! An instructional video allows users to visually observe each action performed within the software.",

            incorrect:
                "This client needs a visual demonstration showing exactly how the process is performed."

        },

        {

            key: "c",

            id: "assignment-c",

            feedbackId: "assignment-c-feedback",

            correct: "module",

            success:
                "Correct! An interactive learning module supports structured lessons, practical activities and graded assessments.",

            incorrect:
                "This assignment requires more than information delivery. Learners must practice decisions and demonstrate their knowledge."

        }

    ];

    assignments.forEach(assignment => {

        const select = $(assignment.id);

        if (!select) return;

        select.addEventListener("change", () => {

            state.responses.assignments[
                assignment.key
            ] = select.value;

            select.classList.remove(
                "correct",
                "incorrect"
            );

            select.removeAttribute("aria-invalid");

            clearFeedback(
                assignment.feedbackId
            );

            clearFeedback("role-feedback");

            saveProgress();

        });

        select.setAttribute(
            "aria-describedby",
            assignment.feedbackId
        );

    });

    function checkRoleKnowledge() {

        let correctCount = 0;

        let unanswered = false;

        let firstUnanswered = null;

        assignments.forEach(assignment => {

            const select = $(assignment.id);

            if (!select) return;

            const value = select.value;

            state.responses.assignments[
                assignment.key
            ] = value;

            select.classList.remove(
                "correct",
                "incorrect"
            );

            if (!value) {

                unanswered = true;

                if (!firstUnanswered) {

                    firstUnanswered = select;

                }

                select.classList.add("incorrect");

                select.setAttribute(
                    "aria-invalid",
                    "true"
                );

                showFeedback(
                    assignment.feedbackId,
                    "Select a recommended learning solution.",
                    "incorrect"
                );

                return;

            }

            if (value === assignment.correct) {

                correctCount++;

                select.classList.add("correct");

                select.removeAttribute(
                    "aria-invalid"
                );

                showFeedback(
                    assignment.feedbackId,
                    assignment.success,
                    "correct"
                );

            } else {

                select.classList.add("incorrect");

                select.setAttribute(
                    "aria-invalid",
                    "true"
                );

                showFeedback(
                    assignment.feedbackId,
                    assignment.incorrect,
                    "incorrect"
                );

            }

        });

        if (unanswered) {

            showFeedback(
                "role-feedback",

                "Complete all three client recommendations before submitting.",

                "incorrect"
            );

            firstUnanswered?.focus();

        } else if (
            correctCount === assignments.length
        ) {

            showFeedback(
                "role-feedback",

                "Excellent work! All three recommendations are correct. Effective instructional designers select learning solutions based on the audience, business need and desired outcome. Chapter Two is complete.",

                "correct"
            );

            completeModule(2);

            announce(
                "All three recommendations are correct. Chapter Two complete."
            );

            $("continue-role")?.focus();

        } else {

            showFeedback(
                "role-feedback",

                `You correctly matched ${correctCount} of 3 client assignments. Review the individual feedback and revise your recommendations.`,

                "incorrect"
            );

        }

        saveProgress();

    }

    $("check-role")?.addEventListener(
        "click",
        checkRoleKnowledge
    );


    /* ==============================================
       15. MODULE THREE — SAFETY & EXPECTATIONS
       ============================================== */

    const standardsOptions =
        document.querySelectorAll(
            'input[name="standards-check"]'
        );

    const correctStandards = [

        "security",

        "accessibility",

        "safety"

    ];

    standardsOptions.forEach(option => {

        option.addEventListener(
            "change",
            () => {

                state.responses.standards = [
                    ...document.querySelectorAll(
                        'input[name="standards-check"]:checked'
                    )
                ].map(input => input.value);

                clearFeedback(
                    "standards-feedback"
                );

                saveProgress();

            }
        );

    });

    function checkProfessionalStandards() {

        const selected = [
            ...document.querySelectorAll(
                'input[name="standards-check"]:checked'
            )
        ].map(input => input.value);

        state.responses.standards = selected;

        if (selected.length === 0) {

            showFeedback(
                "standards-feedback",

                "Select the conditions that require corrective action before submitting your review.",

                "incorrect"
            );

            standardsOptions[0]?.focus();

            return;

        }

        const correct =
            selected.length === correctStandards.length
            && correctStandards.every(
                value => selected.includes(value)
            );

        if (correct) {

            showFeedback(
                "standards-feedback",

                "Quality review complete. You correctly identified all three concerns: unauthorized sharing of confidential information, inaccessible interactive controls and an unsafe workspace. These concerns must be reported or addressed through the appropriate procedures before delivery. A deadline never eliminates our responsibility to protect people, information and quality. Chapter Three is complete.",

                "correct"
            );

            completeModule(3);

            announce(
                "All workplace concerns identified correctly. Chapter Three complete. Final assessment unlocked."
            );

            $("continue-standards")?.focus();

        } else {

            const missed = correctStandards.filter(
                value => !selected.includes(value)
            );

            const extra = selected.filter(
                value => !correctStandards.includes(value)
            );

            let message =
                "Your review requires additional attention. ";

            if (missed.length > 0) {

                message +=
                    "Consider whether you identified every physical safety, information security and accessibility concern. ";

            }

            if (extra.length > 0) {

                message +=
                    "Approved content and properly documented revisions are examples of good professional practice, not problems requiring correction.";

            }

            showFeedback(
                "standards-feedback",

                message.trim(),

                "incorrect"
            );

        }

        saveProgress();

    }

    $("check-standards")?.addEventListener(
        "click",
        checkProfessionalStandards
    );


    /* ==============================================
       16. FINAL ASSESSMENT QUESTION BANK
       ============================================== */

    const assessmentQuestions = [

        /* QUESTION 01 — COMPANY */

        {

            question:
                "What is the primary purpose of BraxMOV Learning Studio?",

            options: [

                "To produce visually impressive materials without evaluating learning outcomes.",

                "To transform information into clear, practical learning experiences that support understanding and performance.",

                "To develop identical instructional materials for every client.",

                "To focus exclusively on entertainment production."

            ],

            correct: 1,

            explanation:
                "BraxMOV combines creativity, technology and education to develop useful learning experiences that address specific audience and business needs."

        },


        /* QUESTION 02 — SERVICES */

        {

            question:
                "A business needs a concise written resource employees can reference while performing a routine procedure. Which deliverable is most appropriate?",

            options: [

                "A promotional video.",

                "An interactive final examination.",

                "A training guide or standard operating procedure.",

                "A general advertising campaign."

            ],

            correct: 2,

            explanation:
                "Training guides provide accessible, practical reference information that supports employees during their workflow."

        },


        /* QUESTION 03 — INSTRUCTIONAL DESIGN */

        {

            question:
                "During the Analyze stage of ADDIE, what should an instructional designer establish?",

            options: [

                "The target audience, learning needs and desired performance outcomes.",

                "The final animation style before understanding the audience.",

                "The publication date without reviewing the requirements.",

                "The final assessment score before developing the training."

            ],

            correct: 0,

            explanation:
                "Analysis establishes the audience, learning problem, business requirements and intended outcomes before instructional development begins."

        },


        /* QUESTION 04 — SAFETY & SECURITY */

        {

            question:
                "You discover confidential client information has been uploaded to an unauthorized file-sharing service. What should you do?",

            options: [

                "Ignore it because the project is nearly complete.",

                "Share the link with additional colleagues.",

                "Delete all related records without notifying anyone.",

                "Stop further unauthorized sharing and promptly report the issue through the appropriate security process."

            ],

            correct: 3,

            explanation:
                "Confidential information must be protected. Suspected security incidents should be reported promptly through authorized organizational procedures."

        },


        /* QUESTION 05 — QUALITY ASSURANCE */

        {

            question:
                "A learning module looks visually polished, but several interactive buttons cannot be accessed using a keyboard. What is the appropriate response?",

            options: [

                "Deliver the module because the visual design is complete.",

                "Address the accessibility issue, retest the experience and obtain required approval before delivery.",

                "Remove the accessibility requirements from the project.",

                "Assume every learner will use a mouse."

            ],

            correct: 1,

            explanation:
                "A complete learning experience must be functionally usable and address applicable accessibility requirements, not simply look visually polished."

        }

    ];


    /* ==============================================
       17. GENERATE ASSESSMENT INTERFACE
       ============================================== */

    function renderAssessment() {

        const container = $("assessment-questions");

        if (!container) return;

        container.replaceChildren();

        assessmentQuestions.forEach(
            (question, index) => {

                const card =
                    document.createElement("article");

                card.className =
                    "assessment-question";

                const number =
                    document.createElement("span");

                number.className =
                    "question-number";

                number.textContent =
                    `QUESTION ${
                        String(index + 1).padStart(2, "0")
                    } / 05`;

                const fieldset =
                    document.createElement("fieldset");

                const legend =
                    document.createElement("legend");

                legend.textContent =
                    question.question;

                fieldset.appendChild(legend);

                question.options.forEach(
                    (option, optionIndex) => {

                        const label =
                            document.createElement("label");

                        label.className =
                            "assessment-option";

                        const input =
                            document.createElement("input");

                        input.type = "radio";

                        input.name =
                            `assessment-${index}`;

                        input.value =
                            String(optionIndex);

                        input.checked =
                            String(
                                state.responses.assessment[index]
                            ) === String(optionIndex);

                        input.addEventListener(
                            "change",
                            () => {

                                state.responses.assessment[
                                    index
                                ] = optionIndex;

                                clearFeedback(
                                    `question-feedback-${index}`
                                );

                                saveProgress();

                            }
                        );

                        const text =
                            document.createElement("span");

                        text.textContent = option;

                        label.append(
                            input,
                            text
                        );

                        fieldset.appendChild(label);

                    }
                );

                const result =
                    document.createElement("div");

                result.id =
                    `question-feedback-${index}`;

                result.className =
                    "question-feedback";

                card.append(
                    number,
                    fieldset,
                    result
                );

                container.appendChild(card);

            }
        );

    }


    /* ==============================================
       18. ASSESSMENT SCORING
       ============================================== */

    function gradeAssessment(event) {

        event?.preventDefault();

        if (
            ![0, 1, 2, 3].every(
                module => isComplete(module)
            )
        ) {

            showFeedback(
                "assessment-feedback",

                "Complete all three instructional modules before submitting your final assessment.",

                "incorrect"
            );

            return;

        }

        const answers = [];

        /* Validate that every question is answered */

        for (
            let index = 0;
            index < assessmentQuestions.length;
            index++
        ) {

            const selected = document.querySelector(
                `input[name="assessment-${index}"]:checked`
            );

            if (!selected) {

                showFeedback(
                    "assessment-feedback",

                    `Please answer Question ${
                        index + 1
                    } before submitting your assessment.`,

                    "incorrect"
                );

                document.querySelector(
                    `input[name="assessment-${index}"]`
                )?.focus();

                return;

            }

            answers.push(
                Number(selected.value)
            );

        }

        let correctCount = 0;

        /* Evaluate each answer */

        assessmentQuestions.forEach(
            (question, index) => {

                const correct =
                    answers[index] === question.correct;

                if (correct) {

                    correctCount++;

                }

                state.responses.assessment[index] =
                    answers[index];

                const message = correct

                    ? `Correct! ${question.explanation}`

                    : `Incorrect. ${question.explanation}`;

                showFeedback(
                    `question-feedback-${index}`,

                    message,

                    correct
                        ? "correct"
                        : "incorrect"
                );

            }
        );

        const percentage = Math.round(
            correctCount
            / assessmentQuestions.length
            * 100
        );

        state.assessmentScore = percentage;

        state.passed =
            percentage >= PASSING_SCORE;

        const actions = $("assessment-actions");

        const retryButton = $("retry-assessment");

        const completionButton = $("view-completion");

        const submitButton = $("submit-assessment");

        if (actions) {

            actions.hidden = false;

        }

        /*
         * Freeze submitted responses.
         * The learner can unlock them through Retry.
         */

        document.querySelectorAll(
            '#assessment-questions input'
        ).forEach(input => {

            input.disabled = true;

        });

        if (submitButton) {

            submitButton.disabled = true;

        }


        /* SUCCESSFUL ASSESSMENT */

        if (state.passed) {

            showFeedback(
                "assessment-feedback",

                `Congratulations! You scored ${percentage}% (${correctCount} of 5 correct). You have successfully completed all three onboarding modules and achieved the required passing score. Select View Your Results to finish your experience.`,

                "correct"
            );

            if (retryButton) {

                retryButton.hidden = true;

            }

            if (completionButton) {

                completionButton.hidden = false;

                completionButton.focus();

            }

            announce(
                `Assessment passed with a score of ${percentage} percent. Your completion results are available.`
            );


        /* UNSUCCESSFUL ASSESSMENT */

        } else {

            showFeedback(
                "assessment-feedback",

                `You scored ${percentage}% (${correctCount} of 5 correct). A minimum score of 80% is required. Review the corrective feedback and select Retry Assessment when you are ready.`,

                "incorrect"
            );

            if (completionButton) {

                completionButton.hidden = true;

            }

            if (retryButton) {

                retryButton.hidden = false;

                retryButton.focus();

            }

            announce(
                `Assessment score: ${percentage} percent. Review the feedback and retry the assessment.`
            );

        }

        updateProgress();

    }

    $("assessment-form")?.addEventListener(
        "submit",
        gradeAssessment
    );


    /* ==============================================
       19. RETRY ASSESSMENT
       ============================================== */

    function retryAssessment() {

        state.assessmentScore = null;

        state.passed = false;

        state.responses.assessment = {};

        renderAssessment();

        clearFeedback(
            "assessment-feedback"
        );

        if ($("assessment-actions")) {

            $("assessment-actions").hidden = true;

        }

        if ($("retry-assessment")) {

            $("retry-assessment").hidden = true;

        }

        if ($("view-completion")) {

            $("view-completion").hidden = true;

        }

        if ($("submit-assessment")) {

            $("submit-assessment").disabled = false;

        }

        updateProgress();

        $("assessment-heading")?.focus();

        window.scrollTo({
            top: 0,
            behavior: "auto"
        });

        announce(
            "Assessment reset. You may now answer all five questions again."
        );

    }

    $("retry-assessment")?.addEventListener(
        "click",
        retryAssessment
    );


    /* ==============================================
       20. COMPLETION SCREEN
       ============================================== */

    function renderCompletion() {

        if (!state.passed) return;

        const score = state.assessmentScore;

        if ($("final-score")) {

            $("final-score").textContent =
                `${score}%`;

        }

        if ($("completion-status")) {

            $("completion-status").textContent =
                "Onboarding Complete";

        }

        if ($("completion-message")) {

            $("completion-message").textContent =

                score === 100

                    ? "Outstanding work. You completed all three instructional modules and answered every assessment question correctly. You have demonstrated a strong understanding of our company, your responsibilities and our professional standards."

                    : "Congratulations on completing your orientation. You have demonstrated the foundational knowledge needed to understand our company, instructional design responsibilities and professional expectations.";

        }

    }

    $("view-completion")?.addEventListener(
        "click",
        () => {

            if (state.passed) {

                showScreen(5);

            }

        }
    );


    /* ==============================================
       21. REVIEW COMPLETED COURSE
       ============================================== */

    $("review-course")?.addEventListener(
        "click",
        () => {

            showScreen(0);

            announce(
                "Review mode. Your completed modules and assessment score have been preserved."
            );

        }
    );


    /* ==============================================
       22. RESTORE SAVED ACTIVITY RESPONSES
       ============================================== */

    function restoreResponses() {

        /* Company question */

        companyOptions.forEach(option => {

            option.checked =
                option.value === state.responses.company;

        });

        /* Client assignments */

        assignments.forEach(assignment => {

            const select = $(assignment.id);

            if (select) {

                select.value =
                    state.responses.assignments[
                        assignment.key
                    ] || "";

            }

        });

        /* Workplace safety selections */

        standardsOptions.forEach(option => {

            option.checked =
                state.responses.standards.includes(
                    option.value
                );

        });

    }


    /* ==============================================
       23. RESTORE COMPLETED MODULE FEEDBACK
       ============================================== */

    function restoreCompletedFeedback() {

        if (isComplete(1)) {

            showFeedback(
                "company-feedback",

                "Chapter One completed. You may review this activity or continue to the next chapter.",

                "correct"
            );

        }

        if (isComplete(2)) {

            showFeedback(
                "role-feedback",

                "Chapter Two completed. Your instructional design activity has been recorded.",

                "correct"
            );

        }

        if (isComplete(3)) {

            showFeedback(
                "standards-feedback",

                "Chapter Three completed. Your workplace safety and professional standards activity has been recorded.",

                "correct"
            );

        }

    }


    /* ==============================================
       24. RESTORE ASSESSMENT RESULTS
       ============================================== */

    function restoreAssessmentResults() {

        if (state.assessmentScore === null) {

            return;

        }

        const actions = $("assessment-actions");

        const completionButton = $("view-completion");

        const retryButton = $("retry-assessment");

        if (actions) {

            actions.hidden = false;

        }

        document.querySelectorAll(
            '#assessment-questions input'
        ).forEach(input => {

            input.disabled = true;

        });

        if ($("submit-assessment")) {

            $("submit-assessment").disabled = true;

        }

        assessmentQuestions.forEach(
            (question, index) => {

                const answer =
                    state.responses.assessment[index];

                const correct =
                    answer === question.correct;

                showFeedback(
                    `question-feedback-${index}`,

                    correct

                        ? `Correct! ${question.explanation}`

                        : `Incorrect. ${question.explanation}`,

                    correct
                        ? "correct"
                        : "incorrect"
                );

            }
        );

        if (state.passed) {

            showFeedback(
                "assessment-feedback",

                `Assessment completed successfully. Your saved score is ${state.assessmentScore}%.`,

                "correct"
            );

            if (completionButton) {

                completionButton.hidden = false;

            }

            if (retryButton) {

                retryButton.hidden = true;

            }

        } else {

            showFeedback(
                "assessment-feedback",

                `Your previous score was ${state.assessmentScore}%. Select Retry Assessment to try again.`,

                "incorrect"
            );

            if (retryButton) {

                retryButton.hidden = false;

            }

            if (completionButton) {

                completionButton.hidden = true;

            }

        }

    }


    /* ==============================================
       25. FULL COURSE RESET
       ============================================== */

    function resetCourse() {

        const confirmed = window.confirm(

            "Restart the BraxMOV Employee Experience? All saved responses, progress and assessment results will be cleared."

        );

        if (!confirmed) return;

        state = createInitialState();

        try {

            localStorage.removeItem(
                STORAGE_KEY
            );

        } catch (error) {

            console.warn(
                "Saved progress could not be cleared."
            );

        }

        /* Clear radio buttons and checkboxes */

        document.querySelectorAll(
            'input[type="radio"], input[type="checkbox"]'
        ).forEach(input => {

            input.checked = false;

            input.disabled = false;

        });

        /* Reset assignment selections */

        document.querySelectorAll("select")
            .forEach(select => {

                select.selectedIndex = 0;

                select.classList.remove(
                    "correct",
                    "incorrect"
                );

                select.removeAttribute(
                    "aria-invalid"
                );

            });

        /* Clear all feedback */

        document.querySelectorAll(
            ".activity-feedback, "
            + ".assignment-feedback, "
            + ".question-feedback"
        ).forEach(element => {

            element.textContent = "";

            element.classList.remove(
                "correct",
                "incorrect",
                "success",
                "error"
            );

        });

        /* Reset assessment controls */

        if ($("assessment-actions")) {

            $("assessment-actions").hidden = true;

        }

        if ($("retry-assessment")) {

            $("retry-assessment").hidden = true;

        }

        if ($("view-completion")) {

            $("view-completion").hidden = true;

        }

        if ($("submit-assessment")) {

            $("submit-assessment").disabled = false;

        }

        /* Clear completion results */

        if ($("final-score")) {

            $("final-score").textContent = "--";

        }

        if ($("completion-message")) {

            $("completion-message").textContent = "";

        }

        /* Rebuild assessment */

        renderAssessment();

        /* Return to welcome screen */

        showScreen(0);

        updateProgress();

        announce(
            "The onboarding experience has been restarted. All progress has been cleared."
        );

    }

    $("restart-course")?.addEventListener(
        "click",
        resetCourse
    );

    $("reset-progress")?.addEventListener(
        "click",
        resetCourse
    );


    /* ==============================================
       26. INITIALIZE THE EXPERIENCE
       ============================================== */

    loadProgress();

    renderAssessment();

    restoreResponses();

    restoreCompletedFeedback();

    restoreAssessmentResults();

    showScreen(
        state.currentScreen,
        false
    );

    updateProgress();

    console.info(
        "BraxMOV Employee Experience initialized successfully."
    );

});


/* ==================================================
   END OF BRAXMOV EMPLOYEE EXPERIENCE
   ================================================== */
