alert("script loaded");
// ==================== 1. LOGIN & LOGOUT LOGIC ====================
const correctUsername = "Nilesh";
const correctPassword = "1234";

if (localStorage.getItem("isLoggedIn") === "true") {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    document.getElementById('userProfileName').innerText = localStorage.getItem("username");
     // App khulte hi due dates check karo
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const userInp = document.getElementById('username').value;
    const passInp = document.getElementById('password').value;
    const errorMsg = document.getElementById('loginError');

    if(userInp.toLowerCase() === correctUsername.toLowerCase() && passInp === correctPassword) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("username", userInp);

        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('userProfileName').innerText = userInp;
        errorMsg.style.display = 'none';
        // Login hote hi due dates check karo
    } else {
        errorMsg.style.display = 'block';
    }
});

function logoutUser() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("username");
    location.reload();
}


// ==================== 2. STUDYFLOW APP LOGIC ====================
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

let savedTasks = JSON.parse(localStorage.getItem("studyFlowTasks")) || [];

function updateDashboard() {
    let total = savedTasks.length;
    let completed = savedTasks.filter(t => t.isDone).length;

    document.getElementById("totalTasks").innerText = total;
    document.getElementById("completedTasks").innerText = completed;
    document.getElementById("pendingTasks").innerText = total - completed;

    let standardProductivity = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById("productivity").innerText = standardProductivity + "%";

    // Feature 1: Progress Bar Update Logic
    document.getElementById("progressBar").style.width = standardProductivity + "%";
}

function renderTasks() {
    taskList.innerHTML = "";
    
    savedTasks.forEach((taskObj, index) => {
        let li = document.createElement("li");
        if(taskObj.isDone) li.classList.add("done");

        li.innerHTML = `
            <div class="task-info">
                <h3>${taskObj.text}</h3>
                <p>📚 ${taskObj.subject}</p>
                <p>🚨 ${taskObj.priority}</p>
                <p>📅 ${taskObj.date}</p>
            </div>
            <div class="buttons">
                <button class="complete" onclick="toggleComplete(${index})">✅</button>
                <button class="edit" onclick="editTask(${index})">✏️</button>
                <button class="delete" onclick="deleteTask(${index})">🗑️</button>
            </div>
        `;
        taskList.appendChild(li);
    });

    localStorage.setItem("studyFlowTasks", JSON.stringify(savedTasks));
    updateDashboard();
}

addTaskBtn.addEventListener("click", function () {
    let taskText = taskInput.value.trim();
    let subject = document.getElementById("subject").value;
    let priority = document.getElementById("priority").value;
    let dueDate = document.getElementById("dueDate").value;

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    let newTask = {
        text: taskText,
        subject: subject,
        priority: priority,
        date: dueDate || "No Date",
        isDone: false
    };

    savedTasks.push(newTask);
    renderTasks();
    checkDueDates(); // Naya task aane par check alert update karo
    taskInput.value = "";
});

function toggleComplete(index) {
    savedTasks[index].isDone = !savedTasks[index].isDone;
    renderTasks();
}

function deleteTask(index) {
    savedTasks.splice(index, 1);
    renderTasks();
    checkDueDates();
}

function editTask(index) {
    let newTaskText = prompt("Edit Task", savedTasks[index].text);
    if (newTaskText && newTaskText.trim() !== "") {
        savedTasks[index].text = newTaskText;
        renderTasks();
    }
}


// ==================== FEATURE 3: POMODORO TIMER LOGIC ====================
let timer;
let minutes = 25;
let seconds = 0;
let isRunning = false;

const timerDisplay = document.getElementById("timerDisplay");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

function updateTimerDisplay() {
    let minStr = minutes < 10 ? "0" + minutes : minutes;
    let secStr = seconds < 10 ? "0" + seconds : seconds;
    timerDisplay.innerText = `${minStr}:${secStr}`;
}

startTimerBtn.addEventListener("click", () => {
    if (!isRunning) {
        isRunning = true;
        startTimerBtn.style.display = "none";
        pauseTimerBtn.style.display = "inline-block";
        
        timer = setInterval(() => {
            if (seconds === 0) {
                if (minutes === 0) {
                    clearInterval(timer);
                    alert("🔔 Pomodoro Session Complete! Take a short break.");
                    resetTimer();
                    return;
                }
                minutes--;
                seconds = 59;
            } else {
                seconds--;
            }
            updateTimerDisplay();
        }, 1000);
    }
});

pauseTimerBtn.addEventListener("click", () => {
    clearInterval(timer);
    isRunning = false;
    startTimerBtn.style.display = "inline-block";
    pauseTimerBtn.style.display = "none";
});

function resetTimer() {
    clearInterval(timer);
    isRunning = false;
    minutes = 25;
    seconds = 0;
    startTimerBtn.style.display = "inline-block";
    pauseTimerBtn.style.display = "none";
    updateTimerDisplay();
}
resetTimerBtn.addEventListener("click", resetTimer);


// ==================== FEATURE 4: DUE DATE NOTIFICATION ALERT ====================
function checkDueDates() {
    let todayDateStr = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    
    // Sirf wahi tasks count karo jo pending hain aur jinki date aaj ki hai
    let dueTodayTasks = savedTasks.filter(t => !t.isDone && t.date === todayDateStr);
    let alertStrip = document.getElementById("dueAlertStrip");

    if (dueTodayTasks.length > 0) {
        alertStrip.innerHTML = `⚠️ <strong>Attention Nilesh:</strong> You have <b>${dueTodayTasks.length}</b> task(s) due today! Complete them to keep your streak hot 🔥`;
        alertStrip.style.display = "block";
    } else {
        alertStrip.style.display = "none";
    }
}


// Initial Run Configurations
renderTasks();
let today = new Date();
document.getElementById("date").innerHTML = today.toDateString();

checkDueDates();

// FIXED DARK MODE LOGIC
let darkModeBtn = document.getElementById("darkModeBtn");
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    darkModeBtn.innerHTML = "☀️ Light Mode";
}

darkModeBtn.onclick = function () {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
        darkModeBtn.innerHTML = "☀️ Light Mode";
    } else {
        localStorage.setItem("theme", "light");
        darkModeBtn.innerHTML = "🌙 Dark Mode";
    }
};
const questionBank = {
    python: [
        "What is Python?",
        "Who developed Python?",
        "When was Python first released?",
        "Why is Python called an interpreted language?",
        "What are the features of Python?",
        "What are Python keywords?",
        "What are identifiers in Python?",

        // Coding Questions
        "Write a Python program to print 'Hello World'.",
        "Write a Python program to take input from the user and print it.",
        "Write a Python program to add two numbers.",
        "Write a Python program to subtract two numbers.",
        "Write a Python program to multiply two numbers.",
        "Write a Python program to divide two numbers.",
        "Write a Python program to find the square of a number.",
        "Write a Python program to swap two numbers.",
        "Write a Python program to check whether a number is even or odd.",
        "Write a Python program to check whether a number is positive, negative, or zero.",
        "Write a Python program to find the largest of two numbers.",
        "Write a Python program to find the largest of three numbers.",
        "Write a Python program to check whether a year is a leap year.",
        "Write a Python program to print numbers from 1 to 10 using a for loop.",
        "Write a Python program to print numbers from 10 to 1 using a while loop.",
        "Write a Python program to print the multiplication table of a given number.",
        "Write a Python program to find the sum of first N natural numbers.",
        "Write a Python program to find the factorial of a number.",
        "Write a Python program to generate the Fibonacci series.",
        "Write a Python program to check whether a number is prime.",
        "Write a Python program to reverse a number.",
        "Write a Python program to count the digits of a number.",
        "Write a Python program to check whether a number is a palindrome.",
        "Write a Python program to find the sum of digits of a number.",
        "Write a Python program to find the greatest common divisor (GCD) of two numbers.",
        "Write a Python program to find the least common multiple (LCM) of two numbers."
    ],

    dbms: [
    "What is DBMS?",
    "What are the advantages of DBMS?",
    "What is the difference between DBMS and File System?",
    "What is a database?",
    "What are the components of DBMS?",
    "What are the characteristics of DBMS?",
    "What is data redundancy?",
    "What is data independence?",
    "What is schema in DBMS?",
    "What is an instance in DBMS?",
    "What are the different types of DBMS?",
    "What is a relational database?",
    "What is RDBMS?",
    "What is a table?",
    "What is a row (tuple)?",
    "What is a column (attribute)?",
    "What is a primary key?",
    "What is a foreign key?",
    "What is a candidate key?",
    "What is an alternate key?",
    "What is a super key?",
    "What is a composite key?",
    "What is normalization?",
    "What are the normal forms?",
    "What is denormalization?",
    "What is an ER Diagram?",
    "What is an entity?",
    "What is an attribute?",
    "What is a relationship?",
    "What is SQL?",

    // SQL / Practical Questions

    "Write an SQL query to create a Student table.",
    "Write an SQL query to insert records into the Student table.",
    "Write an SQL query to display all records from the Student table.",
    "Write an SQL query to display only student names.",
    "Write an SQL query to update a student's marks.",
    "Write an SQL query to delete a student record.",
    "Write an SQL query to find students with marks greater than 80.",
    "Write an SQL query to sort students by name.",
    "Write an SQL query to sort students by marks in descending order.",
    "Write an SQL query using the WHERE clause.",
    "Write an SQL query using BETWEEN.",
    "Write an SQL query using IN.",
    "Write an SQL query using LIKE.",
    "Write an SQL query using ORDER BY.",
    "Write an SQL query using GROUP BY.",
    "Write an SQL query using HAVING.",
    "Write an SQL query using COUNT().",
    "Write an SQL query using SUM().",
    "Write an SQL query using AVG().",
    "Write an SQL query using MAX() and MIN().",
    "Write an SQL query to perform INNER JOIN.",
    "Write an SQL query to perform LEFT JOIN.",
    "Write an SQL query to perform RIGHT JOIN.",
    "Write an SQL query to perform FULL OUTER JOIN.",
    "Write an SQL query to create a VIEW.",
    "Write an SQL query to create an INDEX.",
    "Write an SQL query to create a TRIGGER.",
    "Write an SQL query to create a STORED PROCEDURE.",
    "Write an SQL query to create a DATABASE.",
    "Write an SQL query to DROP a table."
],

    oops: [
        "What is OOP?",
        "What is Inheritance?",
        "What is Polymorphism?",
	"What is inheritance?",
    "What is polymorphism?",
    "What is method overloading?",
    "What is method overriding?",
    "What is a constructor?",
    "What is a destructor?",
    "What is the difference between class and object?",
    "What is the difference between abstraction and encapsulation?",
    "What is the difference between overloading and overriding?",
    "What is multiple inheritance?",
    "What is multilevel inheritance?",
    "What is hierarchical inheritance?",
    "What is hybrid inheritance?",
    "What is single inheritance?",
    "What is an access specifier?",
    "What is public inheritance?",
    "What is private inheritance?",
    "What is protected inheritance?",
    "What is a friend function?",
    "What is a virtual function?",
    ],

    maths: [
        "What is Matrix?",
        "What is Probability?",
        "What is Integration?",
	"Find the determinant of a 3×3 matrix.",
    "Solve a system of linear equations using matrices.",
    "Find the transpose of a matrix.",
    "Find the inverse of a matrix.",
    "Find the rank of a matrix.",
    "Differentiate x² + 5x + 6.",
    "Differentiate sin(x).",
    "Differentiate cos(x).",
    "Integrate x².",
    "Integrate sin(x).",
    "Integrate cos(x).",
    "Solve a first-order differential equation.",
    "Find the probability of getting an even number on a dice.",
    "Find 5! (Factorial).",
    "Find 5P2.",
    "Find 5C2.",
    "Find the mean of given data.",
    "Find the median of given data.",
    "Find the standard deviation of given data.",
    "Solve a quadratic equation using the quadratic formula."
	
    ]
};

function showSubject(subject) {

    const container = document.getElementById("questionContainer");

    let html = "<h2>" + subject.toUpperCase() + " Questions</h2>";

    questionBank[subject].forEach(function(question, index) {
        html += `
            <div class="question">
                <p><b>Q${index + 1}.</b> ${question}</p>
            </div>
        `;
    });

    container.innerHTML = html;
}
function generateAI() {

    let input = document.getElementById("aiPrompt").value.toLowerCase();
    let result = document.getElementById("aiResult");

    if (input == "") {
        alert("Please enter your study goal.");
        return;
    }

    if (input.includes("python")) {
        result.innerHTML = `
<h3>🤖 AI Recommendation</h3>

📅 Day 1
• Variables
• Data Types

📅 Day 2
• Loops
• Functions

📅 Day 3
• OOP
• File Handling

📅 Day 4
• Practice Programs

📅 Day 5
• Revision & Mock Test
`;
    }

    else if (input.includes("dbms")) {

        result.innerHTML = `
<h3>🤖 AI Recommendation</h3>

📅 Day 1
• ER Diagram
• Keys

📅 Day 2
• Normalization
• SQL

📅 Day 3
• Joins
• Transactions

📅 Day 4
• Practice SQL Queries

📅 Day 5
• Revision & PYQs
`;

    }

    else if (input.includes("oops")) {

        result.innerHTML = `
<h3>🤖 AI Recommendation</h3>

📅 Day 1
• Class & Object

📅 Day 2
• Inheritance

📅 Day 3
• Polymorphism

📅 Day 4
• Encapsulation & Abstraction

📅 Day 5
• Coding Practice
`;

    }

    else if (input.includes("math")) {

        result.innerHTML = `
<h3>🤖 AI Recommendation</h3>

📅 Day 1
• Matrix

📅 Day 2
• Probability

📅 Day 3
• Differentiation

📅 Day 4
• Integration

📅 Day 5
• Practice Questions
`;

    }

    else {

        result.innerHTML = `
<h3>🤖 AI Suggestion</h3>

✔ Study for 2-3 hours daily.

✔ Revise previous topics.

✔ Solve practice questions.

✔ Attempt one mock test.

✔ Revise weak topics before the exam.
`;

    }

}