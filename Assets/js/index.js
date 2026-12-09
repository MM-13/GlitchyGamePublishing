// Track whether the form has been physically submitted by the user
window.submitted = false;

// Replace this with the deployed Google Apps Script web app URL.
/*const subscriberCountUrl = "https://script.google.com/macros/s/AKfycbxRyDaB9xIDTpr0y-J0BaNTCgm03N-C4QAbd-vS7Iuhh8jIHwdQV4qTNlnFAe4sitfu/exec";

async function updateSubscriberCount() {
    const countElement = document.getElementById("subscriberCount");

    if (!countElement) {
        return;
    }

    try {
        const response = await fetch(subscriberCountUrl, { cache: "no-store" });

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();
        countElement.textContent = Number(data.count).toLocaleString();
    } catch (error) {
        console.error("Unable to update subscriber count:", error);
    }
}

updateSubscriberCount();
setInterval(updateSubscriberCount, 5000);*/

// Bot protection.
// The Google Form has a required "Verification" question that only accepts FORM_TOKEN.
// The token is added here at submit time, never in the HTML, so bots that post straight
// to Google, or that scrape the form fields from the page, are rejected by Google itself.
// EDIT: set FORM_TOKEN_ENTRY to the Verification question's entry ID (e.g. "entry.123456789").
// Until then no token is sent and the form works as before.
const FORM_TOKEN_ENTRY = "";
const FORM_TOKEN = "ggp-3d3f655b2d60cc12";
const MIN_FILL_MS = 2500; // humans take longer than this to type an email
const pageLoadedAt = Date.now();

function guardSubmit(form) {
    const honeypot = form.querySelector(".hp input");
    const isBot = (honeypot && honeypot.value !== "") || Date.now() - pageLoadedAt < MIN_FILL_MS;

    if (isBot) {
        // Pretend it worked so the bot moves on, but send nothing.
        handleFormSuccess();
        return false;
    }

    // The honeypot is ours only; a disabled field is not sent to Google.
    if (honeypot) honeypot.disabled = true;

    if (FORM_TOKEN_ENTRY) {
        let token = form.querySelector('input[name="' + FORM_TOKEN_ENTRY + '"]');
        if (!token) {
            token = document.createElement("input");
            token.type = "hidden";
            token.name = FORM_TOKEN_ENTRY;
            form.appendChild(token);
        }
        token.value = FORM_TOKEN;
    }

    showRegistrationProgress();
    return true;
}

function showRegistrationProgress() {
    window.submitted = true;

    const status = document.getElementById("status");
    status.className = "status is-loading";
    status.textContent = "";
    status.setAttribute("aria-label", "Registering your email");
}

function handleFormSuccess() {
    // Display your custom confirmation message
    const status = document.getElementById("status");
    status.className = "status";
    status.textContent = "SIGNAL RECEIVED — YOU'RE ON THE LIST";
    status.removeAttribute("aria-label");

    // Clear the text input box
    const form = document.getElementById("notifyForm");
    form.reset();

    // Reset the submission flag so they can enter a different email if needed
    window.submitted = false;
}
