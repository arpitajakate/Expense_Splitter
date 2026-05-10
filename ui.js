document.addEventListener("DOMContentLoaded", () => {

    const chipInput =
        document.getElementById("chipInput");

    const chipContainer =
        document.getElementById("chipContainer");

    const names = [];

    // ==============================
    // ADD CHIP
    // ==============================

    chipInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter" || event.key === ",") {

            event.preventDefault();

            const name = this.value.trim();

            if (name && !names.includes(name)) {

                names.push(name);

                const chip =
                    document.createElement("div");

                chip.classList.add("chip");

                chip.innerHTML = `
                    ${name}
                    <button class="close-btn">
                        ×
                    </button>
                `;

                chip.querySelector("button")
                    .onclick = () => {

                        chip.remove();

                        const index =
                            names.indexOf(name);

                        names.splice(index, 1);

                        updatePayerOptions();
                    };

                chipContainer.insertBefore(
                    chip,
                    chipInput
                );

                updatePayerOptions();
            }

            this.value = "";
        }
    });

    // ==============================
    // GLOBAL ACCESS
    // ==============================

    window.getChipNames = () => names;
});

// ================================
// UPDATE PAYER DROPDOWN
// ================================

function updatePayerOptions() {

    const payer =
        document.getElementById("payer");

    payer.innerHTML =
        `<option value="">Select Payer</option>`;

    const chips =
        document.querySelectorAll(".chip");

    chips.forEach(chip => {

        const name =
            chip.textContent.replace("×", "").trim();

        const option =
            document.createElement("option");

        option.value = name;

        option.textContent = name;

        payer.appendChild(option);
    });
}

// ================================
// SPLIT DETAILS UI
// ================================

function showSplitDetails() {

    const splitType =
        document.getElementById("splitType").value;

    const splitDetails =
        document.getElementById("splitDetails");

    splitDetails.innerHTML = "";

    if (splitType === "equal") return;

    const names = window.getChipNames();

    names.forEach(name => {

        splitDetails.innerHTML += `

            <div class="mb-2">

                <label>${name}</label>

                <input
                    type="number"
                    class="form-control split-value"
                    data-name="${name}"
                    placeholder="Enter value"
                >

            </div>
        `;
    });
}