const form = document.querySelector("#application-form");
const submitButton = form.querySelector("button[type='submit']");
const toast = document.querySelector("#toast");
const toastMessage = document.querySelector("#toast-message");
// Uncomment the line below for 6.2_end.html
//const toastStatus = document.querySelector("#toast-status");
const dismissButton = document.querySelector("#dismiss-toast");

let toastTimeout;

function showToast(message) {
    toastMessage.textContent = message;
    // Uncomment the line below for 6.2_end.html
    //toastStatus.textContent = message;

    if (!toast.matches(":popover-open")) {
        toast.showPopover();
    }

    toast.classList.add("is-visible");
}


function hideToast() {
    toast.classList.remove("is-visible");

    if (toast.matches(":popover-open")) {
        toast.hidePopover();
    }

    // Return focus to an available form control.
    if (submitButton.disabled) {
        form.querySelector("#name").focus();
    } else {
        submitButton.focus();
    }
}

// Mimicking server side processing
form.addEventListener("submit", function (event) {
    event.preventDefault();

    submitButton.disabled = true;
    showToast("Submitting your request...");

    // Simulate a request to the server.
    setTimeout(function () {
        showToast("Your request has been received.");
        submitButton.disabled = false;
        form.reset();
    }, 5000);
});

dismissButton.addEventListener("click", hideToast);