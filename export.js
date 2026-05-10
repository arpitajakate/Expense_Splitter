function exportToCSV() {

    let csv =
        "Description,Payer,Amount\n";

    expenses.forEach(expense => {

        csv +=
            `${expense.description},
             ${expense.payer},
             ${expense.amount}\n`;
    });

    const blob =
        new Blob([csv], { type: "text/csv" });

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = "expenses.csv";

    a.click();
}

// ================================
// COPY SETTLEMENT
// ================================

function copySettlementDetailsAsText() {

    const text =
        document.getElementById(
            "settlementDetails"
        ).innerText;

    navigator.clipboard.writeText(text);

    alert("Copied!");
}