let expenses = [];
let payments = [];

// ===========================
// Add Expense
// ===========================

async function addExpense() {

    const description =
        document.getElementById("description").value;

    const amount =
        parseFloat(document.getElementById("amount").value);

    const payer =
        document.getElementById("payer").value;

    const splitType =
        document.getElementById("splitType").value;

    // Validation
    if (!description || !amount || !payer) {

        showToastMessage(
            "Please fill all fields",
            "error"
        );

        return;
    }

    const names = window.getChipNames();

    let splitDetails = {};

    // ===========================
    // Equal Split
    // ===========================

    if (splitType === "equal") {

        const splitAmount =
            amount / names.length;

        names.forEach(name => {
            splitDetails[name] =
                splitAmount.toFixed(2);
        });
    }

    // ===========================
    // Unequal Split
    // ===========================

    else if (splitType === "unequal") {

        const splitInputs =
            document.querySelectorAll(".split-value");

        splitInputs.forEach(input => {

            const name =
                input.dataset.name;

            splitDetails[name] =
                parseFloat(input.value || 0);
        });
    }

    // ===========================
    // Percentage Split
    // ===========================

    else if (splitType === "percentages") {

        const splitInputs =
            document.querySelectorAll(".split-value");

        splitInputs.forEach(input => {

            const name =
                input.dataset.name;

            const percentage =
                parseFloat(input.value || 0);

            splitDetails[name] =
                ((percentage / 100) * amount)
                .toFixed(2);
        });
    }

    // ===========================
    // Shares Split
    // ===========================

    else if (splitType === "shares") {

        const splitInputs =
            document.querySelectorAll(".split-value");

        let totalShares = 0;

        splitInputs.forEach(input => {
            totalShares +=
                parseFloat(input.value || 0);
        });

        splitInputs.forEach(input => {

            const name =
                input.dataset.name;

            const shares =
                parseFloat(input.value || 0);

            splitDetails[name] =
                ((shares / totalShares) * amount)
                .toFixed(2);
        });
    }

    const expense = {
        description,
        payer,
        amount,
        splitType,
        splitDetails
    };

    expenses.push(expense);

    // ===========================
    // Save to Backend
    // ===========================

    try {

        const response = await fetch(
            "http://localhost:3000/api/expenses",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify(expense)
            }
        );

        const data = await response.json();

        console.log(data);

    } catch (error) {

        console.log(error);
    }

    renderExpenses();

    calculateSettlement();

    clearForm();

    showToastMessage(
        "Expense Added!",
        "success"
    );
}

// ===========================
// Render Expenses Table
// ===========================

function renderExpenses() {

    const tbody =
        document.querySelector(
            "#expensesTable tbody"
        );

    tbody.innerHTML = "";

    expenses.forEach((expense, index) => {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>

            <td>${expense.description}</td>

            <td>${expense.payer}</td>

            <td>₹${expense.amount}</td>

            <td>
                ${Object.entries(expense.splitDetails)
                    .map(([name, value]) =>
                        `${name}: ₹${value}`
                    )
                    .join("<br>")
                }
            </td>
        `;

        tbody.appendChild(row);
    });
}

// ===========================
// Calculate Settlement
// ===========================

function calculateSettlement() {

    const names =
        window.getChipNames();

    let balances = {};

    names.forEach(name => {
        balances[name] = 0;
    });

    expenses.forEach(expense => {

        balances[expense.payer] +=
            expense.amount;

        Object.entries(expense.splitDetails)
            .forEach(([name, value]) => {

                balances[name] -=
                    parseFloat(value);
            });
    });

    const settlementDiv =
        document.getElementById(
            "settlementDetails"
        );

    settlementDiv.innerHTML = "";

    names.forEach(name => {

        const balance =
            balances[name];

        const p =
            document.createElement("p");

        if (balance > 0) {

            p.innerHTML =
                `<span class="balance-positive">
                    ${name} gets ₹${balance.toFixed(2)}
                </span>`;
        }

        else if (balance < 0) {

            p.innerHTML =
                `<span class="balance-negative">
                    ${name} owes ₹${Math.abs(balance).toFixed(2)}
                </span>`;
        }

        else {

            p.innerHTML =
                `<span class="balance-zero">
                    ${name} is settled
                </span>`;
        }

        settlementDiv.appendChild(p);
    });
}

// ===========================
// Clear Form
// ===========================

function clearForm() {

    document.getElementById(
        "description"
    ).value = "";

    document.getElementById(
        "amount"
    ).value = "";

    document.getElementById(
        "payer"
    ).value = "";

    document.getElementById(
        "splitDetails"
    ).innerHTML = "";
}

// ===========================
// Toast Message
// ===========================

function showToastMessage(
    message,
    type = "success"
) {

    const toast =
        document.createElement("div");

    toast.className =
        `toast-message ${type}`;

    toast.innerHTML =
        `<span>${message}</span>`;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("visible");
    }, 100);

    setTimeout(() => {

        toast.classList.remove("visible");

        setTimeout(() => {
            toast.remove();
        }, 500);

    }, 2500);
}
// ===========================
// Logout
// ===========================

function logoutUser() {

    localStorage.removeItem(
        "isLoggedIn"
    );

    window.location.href =
        "login.html";
}