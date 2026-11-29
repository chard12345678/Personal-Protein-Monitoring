
/* =================================
   1. MY PROTEIN TRACKER
================================= */

// Get HTML elements

const goalForm = document.getElementById("goal-form");
const foodForm = document.getElementById("food-form");

const dailyGoalInput = document.getElementById("daily-goal");

const foodNameInput = document.getElementById("food-name");
const proteinInput = document.getElementById("protein-content");
const servingsInput = document.getElementById("servings");
const foodDateInput = document.getElementById("food-date");

const totalProteinDisplay = document.getElementById("total-protein");
const proteinGoalDisplay = document.getElementById("protein-goal");
const remainingProteinDisplay = document.getElementById("remaining-protein");

const progressPercentageDisplay = document.getElementById("progress-percentage");
const progressFill = document.getElementById("progress-fill");

const foodList = document.getElementById("food-list");
const weeklySummary = document.getElementById("weekly-summary");


/* =================================
   2. LOAD SAVED DATA
================================= */

let proteinGoal = Number(localStorage.getItem("proteinGoal")) || 0;

let foodEntries = [];

try {
    const savedEntries = JSON.parse(
        localStorage.getItem("foodEntries")
    );

    if (Array.isArray(savedEntries)) {
        foodEntries = savedEntries;
    }

} catch (error) {
    console.error("Could not load saved food entries:", error);
}

let editingId = null;


/* =================================
   3. GET TODAY'S DATE
================================= */

function getLocalDate() {

    const now = new Date();

    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
        .toISOString()
        .split("T")[0];

}

// Set today's date automatically

foodDateInput.value = getLocalDate();


/* =================================
   4. SAVE DATA
================================= */

function saveData() {

    localStorage.setItem(
        "proteinGoal",
        proteinGoal
    );

    localStorage.setItem(
        "foodEntries",
        JSON.stringify(foodEntries)
    );

}


/* =================================
   5. SET DAILY PROTEIN GOAL
================================= */

goalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newGoal = Number(dailyGoalInput.value);

    if (!Number.isFinite(newGoal) || newGoal <= 0) {

        alert("Please enter a valid protein goal.");

        return;
    }

    proteinGoal = newGoal;

    saveData();

    dailyGoalInput.value = "";

    updateDashboard();

    alert("Daily protein goal saved!");

});


/* =================================
   6. ADD OR EDIT FOOD
================================= */

foodForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const foodName = foodNameInput.value.trim();

    const protein = Number(proteinInput.value);

    const servings = Number(servingsInput.value);

    const date = foodDateInput.value;


    // Validate food information

    if (
        foodName === "" ||
        !Number.isFinite(protein) ||
        protein < 0 ||
        !Number.isFinite(servings) ||
        servings <= 0 ||
        !date
    ) {

        alert("Please enter valid food information.");

        return;
    }


    // Create food entry

    const entry = {

        id: editingId !== null
            ? editingId
            : Date.now().toString() + Math.random(),

        name: foodName,

        protein: protein,

        servings: servings,

        date: date

    };


    // Check if editing an existing entry

    if (editingId !== null) {

        const index = foodEntries.findIndex(
            item => item.id === editingId
        );

        if (index !== -1) {

            foodEntries[index] = entry;

        }

        editingId = null;

    } else {

        // Add new food entry

        foodEntries.push(entry);

    }


    // Save and update website

    saveData();

    foodForm.reset();

    foodDateInput.value = getLocalDate();

    const submitButton = foodForm.querySelector("button[type='submit']");

    submitButton.textContent = "Add Food";

    updateDashboard();

    alert("Food entry saved successfully!");

});


/* =================================
   7. CALCULATE DAILY PROTEIN
================================= */

function calculateDailyProtein() {

    const today = getLocalDate();

    return foodEntries

        .filter(item => item.date === today)

        .reduce((total, item) => {

            return total + (item.protein * item.servings);

        }, 0);

}


/* =================================
   8. UPDATE DASHBOARD
================================= */

function updateDashboard() {

    const totalProtein = calculateDailyProtein();

    const remainingProtein = Math.max(
        proteinGoal - totalProtein,
        0
    );


    // Calculate percentage

    const percentage = proteinGoal > 0
        ? (totalProtein / proteinGoal) * 100
        : 0;


    // Display dashboard values

    totalProteinDisplay.textContent =
        totalProtein.toFixed(1);

    proteinGoalDisplay.textContent =
        proteinGoal.toFixed(1);

    remainingProteinDisplay.textContent =
        remainingProtein.toFixed(1);

    progressPercentageDisplay.textContent =
        percentage.toFixed(1);


    // Update progress bar

    progressFill.style.width =
        Math.min(percentage, 100) + "%";


    // Update other sections

    renderFoodHistory();

    renderWeeklySummary();

}


/* =================================
   9. DISPLAY FOOD HISTORY
================================= */

function renderFoodHistory() {

    foodList.innerHTML = "";


    // Check if there are food entries

    if (foodEntries.length === 0) {

        foodList.innerHTML = `
            <tr>
                <td colspan="6">No food entries yet.</td>
            </tr>
        `;

        return;
    }


    // Sort entries by date

    const sortedEntries = [...foodEntries].sort(
        (a, b) => b.date.localeCompare(a.date)
    );


    sortedEntries.forEach(function(item) {

        const row = document.createElement("tr");


        // Date

        const dateCell = document.createElement("td");

        dateCell.textContent = item.date;


        // Food name

        const nameCell = document.createElement("td");

        nameCell.textContent = item.name;


        // Protein per serving

        const proteinCell = document.createElement("td");

        proteinCell.textContent = item.protein.toFixed(1) + " g";


        // Number of servings

        const servingsCell = document.createElement("td");

        servingsCell.textContent = item.servings;


        // Total protein

        const totalCell = document.createElement("td");

        totalCell.textContent =
            (item.protein * item.servings).toFixed(1) + " g";


        // Action buttons

        const actionCell = document.createElement("td");


        // Edit button

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.type = "button";

        editButton.addEventListener("click", function() {

            editFood(item.id);

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.style.backgroundColor = "#dc3545";

        deleteButton.style.marginLeft = "5px";

        deleteButton.addEventListener("click", function() {

            deleteFood(item.id);

        });


        // Add buttons to action cell

        actionCell.append(editButton, deleteButton);


        // Add all cells to row

        row.append(
            dateCell,
            nameCell,
            proteinCell,
            servingsCell,
            totalCell,
            actionCell
        );


        // Display row

        foodList.appendChild(row);

    });

}


/* =================================
   10. EDIT FOOD
================================= */

function editFood(id) {

    const item = foodEntries.find(
        food => food.id === id
    );

    if (!item) return;


    editingId = id;


    // Display existing values in form

    foodNameInput.value = item.name;

    proteinInput.value = item.protein;

    servingsInput.value = item.servings;

    foodDateInput.value = item.date;


    // Change button text

    const submitButton = foodForm.querySelector("button[type='submit']");

    submitButton.textContent = "Update Food";


    // Scroll to food form

    foodForm.scrollIntoView({
        behavior: "smooth"
    });

}


/* =================================
   11. DELETE FOOD
================================= */

function deleteFood(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this food entry?"
    );

    if (!confirmDelete) return;


    // Remove selected food

    foodEntries = foodEntries.filter(
        item => item.id !== id
    );


    // Reset form if deleted entry was being edited

    if (editingId === id) {

        editingId = null;

        foodForm.reset();

        foodDateInput.value = getLocalDate();

        const submitButton = foodForm.querySelector("button[type='submit']");

        submitButton.textContent = "Add Food";

    }


    saveData();

    updateDashboard();

}


/* =================================
   12. WEEKLY PROTEIN SUMMARY
================================= */

function renderWeeklySummary() {

    weeklySummary.innerHTML = "";

    const today = getLocalDate();

    const todayDate = new Date(today + "T00:00:00");


    // Display the last seven days

    for (let i = 6; i >= 0; i--) {

        const date = new Date(todayDate);

        date.setDate(date.getDate() - i);


        // Format date

        const dateString = [

            date.getFullYear(),

            String(date.getMonth() + 1).padStart(2, "0"),

            String(date.getDate()).padStart(2, "0")

        ].join("-");


        // Calculate protein for the selected date

        const dailyTotal = foodEntries

            .filter(item => item.date === dateString)

            .reduce((total, item) => {

                return total + (item.protein * item.servings);

            }, 0);


        // Create daily summary card

        const dayCard = document.createElement("div");


        // Day heading

        const heading = document.createElement("h3");

        heading.textContent = date.toLocaleDateString(

            "en-US",

            {

                weekday: "long",

                month: "short",

                day: "numeric"

            }

        );


        // Protein amount

        const amount = document.createElement("p");

        amount.textContent = dailyTotal.toFixed(1) + " g protein";


        // Add elements to card

        dayCard.append(heading, amount);


        // Display card

        weeklySummary.appendChild(dayCard);

    }

}


/* =================================
   13. INITIALIZE WEBSITE
================================= */

// Save and display existing data

saveData();

updateDashboard();
