// MDS Student Task Portal
// JavaScript concepts used: DOM selection, event handling,
// Regex validation, DOM manipulation, localStorage and filtering.

// ---------- DOM Selection ----------
const registrationPage = document.getElementById("registrationPage");
const dashboardPage = document.getElementById("dashboardPage");
const registrationForm = document.getElementById("registrationForm");

const nameInput = document.getElementById("name");
const studentIdInput = document.getElementById("studentId");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const departmentInput = document.getElementById("department");
const yearInput = document.getElementById("year");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const taskError = document.getElementById("taskError");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

let tasks = JSON.parse(localStorage.getItem("mdsTasks")) || [];
let currentFilter = "all";

// ---------- Regex Patterns ----------
const nameRegex = /^[A-Za-z ]{3,40}$/;
const studentIdRegex = /^MDS\d{4,8}$/i;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneRegex = /^[6-9]\d{9}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

// ---------- Validation Helpers ----------
function setFieldState(input, errorId, isValid, message = "") {
  const error = document.getElementById(errorId);
  input.classList.toggle("valid", isValid);
  input.classList.toggle("invalid", !isValid);
  error.textContent = isValid ? "" : message;
}

function validateForm() {
  let valid = true;

  const nameOK = nameRegex.test(nameInput.value.trim());
  setFieldState(nameInput, "nameError", nameOK, "Enter a valid name (letters only).");
  valid = nameOK && valid;

  const idOK = studentIdRegex.test(studentIdInput.value.trim());
  setFieldState(studentIdInput, "studentIdError", idOK, "Example: MDS2026");
  valid = idOK && valid;

  const emailOK = emailRegex.test(emailInput.value.trim());
  setFieldState(emailInput, "emailError", emailOK, "Enter a valid email address.");
  valid = emailOK && valid;

  const phoneOK = phoneRegex.test(phoneInput.value.trim());
  setFieldState(phoneInput, "phoneError", phoneOK, "Enter a valid 10-digit mobile number.");
  valid = phoneOK && valid;

  const departmentOK = departmentInput.value !== "";
  setFieldState(departmentInput, "departmentError", departmentOK, "Select a department.");
  valid = departmentOK && valid;

  const yearOK = yearInput.value !== "";
  setFieldState(yearInput, "yearError", yearOK, "Select your year.");
  valid = yearOK && valid;

  const passwordOK = passwordRegex.test(passwordInput.value);
  setFieldState(
    passwordInput,
    "passwordError",
    passwordOK,
    "Use 8+ chars with uppercase, lowercase, number & special character."
  );
  valid = passwordOK && valid;

  const confirmOK =
    confirmPasswordInput.value !== "" &&
    confirmPasswordInput.value === passwordInput.value;
  setFieldState(
    confirmPasswordInput,
    "confirmPasswordError",
    confirmOK,
    "Passwords do not match."
  );
  valid = confirmOK && valid;

  return valid;
}

// ---------- Live Validation ----------
[
  nameInput,
  studentIdInput,
  emailInput,
  phoneInput,
  departmentInput,
  yearInput,
  passwordInput,
  confirmPasswordInput
].forEach((input) => {
  input.addEventListener("input", () => {
    if (input === passwordInput) updatePasswordStrength();
    validateForm();
  });
  input.addEventListener("change", validateForm);
});

// ---------- Password Strength ----------
function updatePasswordStrength() {
  const password = passwordInput.value;
  const bar = document.getElementById("strengthBar");
  const text = document.getElementById("strengthText");

  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@$!%*?&]/.test(password)) score++;

  const width = [0, 20, 40, 60, 80, 100][score];
  bar.style.width = width + "%";

  if (!password) {
    text.textContent = "";
  } else if (score <= 2) {
    text.textContent = "Weak password";
  } else if (score <= 4) {
    text.textContent = "Medium password";
  } else {
    text.textContent = "Strong password";
  }
}

// ---------- Registration ----------
registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  const student = {
    name: nameInput.value.trim(),
    studentId: studentIdInput.value.trim().toUpperCase(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    department: departmentInput.value,
    year: yearInput.value
  };

  localStorage.setItem("mdsStudent", JSON.stringify(student));

  registrationPage.classList.remove("active");
  dashboardPage.classList.add("active");

  loadStudent();
  renderTasks();

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- Dashboard ----------
function loadStudent() {
  const student = JSON.parse(localStorage.getItem("mdsStudent"));

  if (!student) return;

  document.getElementById("welcomeName").textContent = student.name;
  document.getElementById("studentMeta").textContent =
    `${student.studentId} • ${student.department} • ${student.year}`;
  document.getElementById("profileInitial").textContent =
    student.name.charAt(0).toUpperCase();
}

document.getElementById("closeSuccess").addEventListener("click", () => {
  document.getElementById("successMessage").remove();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  dashboardPage.classList.remove("active");
  registrationPage.classList.add("active");
  registrationForm.reset();

  document.querySelectorAll(".field input, .field select").forEach((el) => {
    el.classList.remove("valid", "invalid");
  });

  document.querySelectorAll(".field small").forEach((el) => {
    el.textContent = "";
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- To-Do List ----------
function addTask() {
  const title = taskInput.value.trim();

  if (!title) {
    taskError.textContent = "Please enter a task before adding.";
    taskInput.focus();
    return;
  }

  taskError.textContent = "";

  const newTask = {
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  taskInput.value = "";
  renderTasks();
  taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTask();
});

function saveTasks() {
  localStorage.setItem("mdsTasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";

  const searchTerm = searchInput.value.toLowerCase().trim();

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm);

    const matchesFilter =
      currentFilter === "all" ||
      (currentFilter === "completed" && task.completed) ||
      (currentFilter === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";
    li.classList.toggle("completed", task.completed);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority.toLowerCase()}`;
    priority.textContent = task.priority + " Priority";

    const status = document.createElement("span");
    status.textContent = task.completed ? "Completed" : "Pending";

    meta.appendChild(priority);
    meta.appendChild(status);

    content.appendChild(title);
    content.appendChild(meta);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    li.appendChild(checkbox);
    li.appendChild(content);
    li.appendChild(deleteBtn);

    taskList.appendChild(li);
  });

  emptyState.style.display = filteredTasks.length ? "none" : "block";
  updateStats();
}

function updateStats() {
  const completed = tasks.filter((task) => task.completed).length;
  totalTasks.textContent = tasks.length;
  completedTasks.textContent = completed;
  pendingTasks.textContent = tasks.length - completed;
}

searchInput.addEventListener("input", renderTasks);

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((btn) => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

// ---------- Restore Existing Session ----------
window.addEventListener("DOMContentLoaded", () => {
  const savedStudent = localStorage.getItem("mdsStudent");

  if (savedStudent) {
    registrationPage.classList.remove("active");
    dashboardPage.classList.add("active");
    loadStudent();
    renderTasks();
  }
});
