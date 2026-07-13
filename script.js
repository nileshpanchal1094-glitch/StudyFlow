// ==================== 1. LOGIN & LOGOUT LOGIC ====================
const correctUsername = "Nilesh";
const correctPassword = "1234";

if (localStorage.getItem("isLoggedIn") === "true") {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    document.getElementById('userProfileName').innerText = localStorage.getItem("username");
    checkDueDates(); // App khulte hi due dates check karo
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
        checkDueDates(); // Login hote hi due dates check karo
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