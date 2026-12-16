const input = document.querySelector("#country");
const listbox = document.querySelector("#country-listbox");
const options = [...listbox.querySelectorAll('[role="option"]')];
const status = document.querySelector("#results-status");

let visibleOptions = [...options];
let activeIndex = -1;
let selectedOption = null;

function openList() {
    if (visibleOptions.length === 0) return;

    listbox.hidden = false;
    input.setAttribute("aria-expanded", "true");

    const selectedIndex = visibleOptions.indexOf(selectedOption);

    if (selectedIndex >= 0) {
        setActiveOption(selectedIndex);
    }
}

function closeList() {
    setActiveOption(-1);

    listbox.hidden = true;
    input.setAttribute("aria-expanded", "false");
}

function showAllOptions() {
    options.forEach(option => {
        option.hidden = false;
    });

    visibleOptions = [...options];
}

function setActiveOption(index) {
    activeIndex = index;
    const activeOption = visibleOptions[index];

    options.forEach(option => {
        const isActive = option === activeOption;

        option.setAttribute(
            "aria-selected",
            isActive ? "true" : "false"
        );

        option.classList.toggle("active", isActive);
    });

    if (!activeOption) {
        input.removeAttribute("aria-activedescendant");
        return;
    }

    /*
     * Set aria-selected before changing aria-activedescendant.
     * This gives assistive technology the complete option state
     * when the active-descendant change is exposed.
     */
    input.setAttribute(
        "aria-activedescendant",
        activeOption.id
    );

    activeOption.scrollIntoView({
        block: "nearest"
    });
}

function openAvailableOptions() {
    if (!listbox.hidden) return;

    if (input.value.trim() === "") {
        showAllOptions();
        openList();
    } else {
        filterOptions();
    }
}

function filterOptions() {
    const query = input.value.trim().toLowerCase();

    visibleOptions = options.filter(option => {
        const matches = option.textContent
            .trim()
            .toLowerCase()
            .includes(query);

        option.hidden = !matches;
        return matches;
    });

    setActiveOption(-1);

    const count = visibleOptions.length;

    if (count > 0) {
        openList();
    } else {
        closeList();
    }
}

function acceptOption(option) {
    selectedOption = option;
    input.value = option.textContent.trim();
    closeList();
    input.focus();
}

/*
 * Typing filters the available options.
 */
input.addEventListener("input", () => {
    selectedOption = null;

    options.forEach(option => {
        option.setAttribute("aria-selected", "false");
    });

    filterOptions();
});

/*
 * Clicking or tapping the input opens the complete list when
 * no filtered results are currently displayed.
 */
input.addEventListener("click", () => {
    openAvailableOptions();
});

// Handle keyboard navigation and selection
input.addEventListener("keydown", event => {
    /*
     * Close the listbox without interfering with native focus navigation.
     */
    if (event.key === "Tab") {
        closeList();
        return;
    }

    /*
     * Return visual and programmatic focus to the input when navigating within its text.
     */
    if (["ArrowLeft", "ArrowRight", "Home", "End"]
        .includes(event.key)) {
        setActiveOption(-1);
        return;
    }

    switch (event.key) {
        case "ArrowDown":
            event.preventDefault();

            openAvailableOptions();

            if (visibleOptions.length > 0) {
                const nextIndex =
                    activeIndex < visibleOptions.length - 1
                        ? activeIndex + 1
                        : 0;

                setActiveOption(nextIndex);
            }
            break;

        case "ArrowUp":
            event.preventDefault();

            openAvailableOptions();

            if (visibleOptions.length > 0) {
                const previousIndex =
                    activeIndex > 0
                        ? activeIndex - 1
                        : visibleOptions.length - 1;

                setActiveOption(previousIndex);
            }
            break;

        case "Enter":
            if (!listbox.hidden && activeIndex >= 0) {
                event.preventDefault();
                acceptOption(visibleOptions[activeIndex]);
            }
            break;

        case "Escape":
            if (!listbox.hidden) {
                event.preventDefault();
                closeList();
            }
            break;
    }
});

/*
 * Prevent a primary mouse press on an option from moving DOM focus away from the input.
 * Do not select the option at this point.
 */
listbox.addEventListener("pointerdown", event => {
    const option = event.target.closest('[role="option"]');

    if (!option || option.hidden || listbox.hidden) return;

    if (event.pointerType === "mouse" && event.button === 0) {
        event.preventDefault();
    }
});

/*
 * Select an option on activation, allowing users to cancel an accidental pointer action.
 */
listbox.addEventListener("click", event => {
    const option = event.target.closest('[role="option"]');

    if (!option || option.hidden || listbox.hidden) return;

    acceptOption(option);
});

/*
 * Close the listbox when focus moves outside the combobox.
 */
document.addEventListener("focusin", event => {
    if (
        event.target !== input &&
        !listbox.contains(event.target)
    ) {
        closeList();
    }
});

/*
 * Close the listbox when the user clicks or taps outside the combobox.
 */
document.addEventListener("click", event => {
    if (
        event.target !== input &&
        !listbox.contains(event.target)
    ) {
        closeList();
    }
});