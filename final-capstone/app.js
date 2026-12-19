
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const authMessage = document.getElementById('auth-message');
const logoutBtn = document.getElementById('logout-btn');

const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskCategory = document.getElementById('task-category');
const taskStatus = document.getElementById('task-status');
const searchTask = document.getElementById('search-task');
const taskList = document.getElementById('task-list');

let tasks = JSON.parse(localStorage.getItem('taskflowTasks')) || [];
let editingTaskId = null;

function saveTasks() {
    localStorage.setItem('taskflowTasks', JSON.stringify(tasks));
}

function showDashboard() {
    authSection.hidden = true;
    dashboard.hidden = false;
    renderTasks();
}

function showLogin() {
    authSection.hidden = false;
    dashboard.hidden = true;
}

loginForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        authMessage.textContent = 'Please enter email and password.';
        return;
    }

    localStorage.setItem('taskflowUser', email);
    authMessage.textContent = '';
    showDashboard();
});

logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('taskflowUser');
    showLogin();
});

taskForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) return;

    if (editingTaskId !== null) {
        tasks = tasks.map(task =>
            task.id === editingTaskId
                ? {
                    ...task,
                    title,
                    category: taskCategory.value,
                    status: taskStatus.value
                }
                : task
        );

        editingTaskId = null;
        taskForm.querySelector('button[type="submit"]').textContent = 'Add Task';

    } else {
        tasks.push({
            id: Date.now(),
            title,
            category: taskCategory.value,
            status: taskStatus.value
        });
    }

    saveTasks();
    taskForm.reset();
    renderTasks();
});

function renderTasks() {
    taskList.replaceChildren();

    const query = searchTask.value.trim().toLowerCase();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.category.toLowerCase().includes(query) ||
        task.status.toLowerCase().includes(query)
    );

    if (filteredTasks.length === 0) {
        taskList.textContent = 'No tasks found.';
        return;
    }

    filteredTasks.forEach(task => {
        const card = document.createElement('article');
        card.className = 'task-card';

        const heading = document.createElement('h3');
        heading.textContent = task.title;

        const category = document.createElement('p');
        category.textContent = `Category: ${task.category}`;

        const status = document.createElement('p');
        status.textContent = `Status: ${task.status}`;

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.className = 'edit-btn';
        editButton.type = 'button';

        editButton.addEventListener('click', () => {
            taskTitle.value = task.title;
            taskCategory.value = task.category;
            taskStatus.value = task.status;
            editingTaskId = task.id;

            taskForm.querySelector('button[type="submit"]').textContent = 'Update Task';
            taskTitle.focus();
        });

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';
        deleteButton.type = 'button';

        deleteButton.addEventListener('click', () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            renderTasks();
        });

        card.append(heading, category, status, editButton, deleteButton);
        taskList.appendChild(card);
    });
}

searchTask.addEventListener('input', renderTasks);

if (localStorage.getItem('taskflowUser')) {
    showDashboard();
} else {
    showLogin();
}

