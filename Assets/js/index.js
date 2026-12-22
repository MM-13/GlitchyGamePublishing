// Phone menu: the links jump within this page, so close the menu after a tap (coming-soon.html has no menu).
document.getElementById("site-nav")?.addEventListener("click", (event) => {
    if (event.target.closest("a")) event.currentTarget.hidePopover?.();
});

// The one scroll effect on the homepage: the featured game's art glitches in the first time it comes into view.
const featureArt = document.querySelector(".feature-art");
if (featureArt && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    featureArt.classList.add("is-waiting");
    new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        featureArt.classList.replace("is-waiting", "is-arriving");
        featureArt.addEventListener("animationend", () => featureArt.classList.remove("is-arriving"), { once: true });
    }, { threshold: .4 }).observe(featureArt);
}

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
// MailerLite checks the reCAPTCHA itself and uses double opt-in, so fake sign-ups are
// rejected or never confirmed. The honeypot and minimum fill time below also stop simple
// bots before anything is sent.
const MIN_FILL_MS = 2500; // humans take longer than this to type an email
const pageLoadedAt = Date.now();

function setStatus(text) {
    const status = document.getElementById("status");
    status.className = "status";
    status.textContent = text;
    status.removeAttribute("aria-label");
}

function guardSubmit(form) {
    const honeypot = form.querySelector(".hp input");
    const isBot = (honeypot && honeypot.value !== "") || Date.now() - pageLoadedAt < MIN_FILL_MS;

    if (isBot) {
        // Pretend it worked so the bot moves on, but send nothing.
        handleFormSuccess();
        return false;
    }

    // Forms with a reCAPTCHA box need it ticked; MailerLite would reject the sign-up otherwise.
    if (form.querySelector(".g-recaptcha")) {
        if (!window.grecaptcha) {
            setStatus("THE ROBOT CHECK DIDN'T LOAD. RELOAD THE PAGE AND TRY AGAIN.");
            return false;
        }
        if (grecaptcha.getResponse() === "") {
            setStatus("TICK THE \"I'M NOT A ROBOT\" BOX FIRST.");
            return false;
        }
    }

    // The honeypot is ours only; a disabled field is not sent.
    if (honeypot) honeypot.disabled = true;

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
    const form = document.getElementById("notifyForm");
    setStatus(form.dataset.success || "SIGNAL RECEIVED. YOU'RE ON THE LIST.");

    // Clear the email box; a reCAPTCHA answer only works once, so reset it too.
    form.reset();
    if (window.grecaptcha && form.querySelector(".g-recaptcha")) grecaptcha.reset();

    // Reset the submission flag so they can enter a different email if needed
    window.submitted = false;
}
