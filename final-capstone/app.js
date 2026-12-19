
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authDescription = document.getElementById('auth-description');
const authSubmit = document.getElementById('auth-submit');
const authMessage = document.getElementById('auth-message');
const toggleAuth = document.getElementById('toggle-auth');
const logoutBtn = document.getElementById('logout-btn');

const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskCategory = document.getElementById('task-category');
const taskStatus = document.getElementById('task-status');
const taskList = document.getElementById('task-list');
const searchTask = document.getElementById('search-task');
const filterStatus = document.getElementById('filter-status');

const saveTaskBtn = document.getElementById('save-task-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

let isSignup = false;
let editingTaskId = null;
let tasks = [];

const USERS_KEY = 'taskflowUsers';
const SESSION_KEY = 'taskflowCurrentUser';

function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(USERS_KEY));
        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}

function getUserTasks() {
    const email = localStorage.getItem(SESSION_KEY);

    try {
        const stored = JSON.parse(
            localStorage.getItem(`taskflowTasks_${email}`)
        );
        return Array.isArray(stored) ? stored : [];
    } catch {
        return [];
    }
}

function saveTasks() {
    const email = localStorage.getItem(SESSION_KEY);
    localStorage.setItem(`taskflowTasks_${email}`, JSON.stringify(tasks));
}

function showMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.style.color = success ? '#16a34a' : '#dc2626';
}

function updateAuthMode() {
    isSignup = !isSignup;

    authTitle.textContent = isSignup ? 'Create Account' : 'Welcome to TaskFlow';
    authDescription.textContent = isSignup
        ? 'Register to start managing your tasks.'
        : 'Login to manage your daily tasks.';

    authSubmit.textContent = isSignup ? 'Sign Up' : 'Login';
    toggleAuth.textContent = isSignup
        ? 'Already have an account? Login'
        : 'Create an account';

    document.getElementById('password').autocomplete =
        isSignup ? 'new-password' : 'current-password';

    showMessage('');
}

toggleAuth.addEventListener('click', updateAuthMode);

authForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (password.length < 6) {
        showMessage('Password must contain at least 6 characters.');
        return;
    }

    const users = getUsers();
    const existingUser = users.find(user => user.email === email);

    if (isSignup) {
        if (existingUser) {
            showMessage('Account already exists. Please login.');
            return;
        }

        users.push({ email, password });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        showMessage('Account created successfully! Please login.', true);
        isSignup = false;
        authTitle.textContent = 'Welcome to TaskFlow';
        authDescription.textContent = 'Login to manage your daily tasks.';
        authSubmit.textContent = 'Login';
        toggleAuth.textContent = 'Create an account';
        authForm.reset();
        return;
    }

    if (!existingUser || existingUser.password !== password) {
        showMessage('Invalid email or password.');
        return;
    }

    localStorage.setItem(SESSION_KEY, email);
    authForm.reset();
    openDashboard();
});

function openDashboard() {
    const email = localStorage.getItem(SESSION_KEY);

    if (!email) return;

    authSection.hidden = true;
    dashboard.hidden = false;

    document.getElementById('welcome-message').textContent =
        `Welcome, ${email}`;

    tasks = getUserTasks();
    resetTaskForm();
    renderTasks();
    updateStats();
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    tasks = [];
    dashboard.hidden = true;
    authSection.hidden = false;
    authForm.reset();
    showMessage('');
}

logoutBtn.addEventListener('click', logout);

taskForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) return;

    if (editingTaskId !== null) {
        tasks = tasks.map(task => {
            if (task.id === editingTaskId) {
                return {
                    ...task,
                    title,
                    category: taskCategory.value,
                    status: taskStatus.value
                };
            }
            return task;
        });
    } else {
        tasks.push({
            id: Date.now(),
            title,
            category: taskCategory.value,
            status: taskStatus.value
        });
    }

    saveTasks();
    resetTaskForm();
    renderTasks();
    updateStats();
});

function resetTaskForm() {
    taskForm.reset();
    editingTaskId = null;
    saveTaskBtn.textContent = 'Add Task';
    cancelEditBtn.hidden = true;
    document.getElementById('form-heading').textContent = 'Add New Task';
}

cancelEditBtn.addEventListener('click', resetTaskForm);

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingTaskId = id;
    taskTitle.value = task.title;
    taskCategory.value = task.category;
    taskStatus.value = task.status;

    saveTaskBtn.textContent = 'Update Task';
    cancelEditBtn.hidden = false;
    document.getElementById('form-heading').textContent = 'Edit Task';

    taskTitle.focus();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        resetTaskForm();
    }

    saveTasks();
    renderTasks();
    updateStats();
}

function renderTasks() {
    taskList.replaceChildren();

    const query = searchTask.value.trim().toLowerCase();
    const selectedStatus = filterStatus.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(query) ||
            task.category.toLowerCase().includes(query);

        const matchesStatus =
            selectedStatus === 'All' || task.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    document.getElementById('empty-state').hidden =
        filteredTasks.length > 0;

    filteredTasks.forEach(task => {
        const card = document.createElement('article');
        card.className = 'task-card';

        const heading = document.createElement('h3');
        heading.textContent = task.title;

        const category = document.createElement('p');
        category.textContent = `Category: ${task.category}`;

        const status = document.createElement('span');
        status.className = 'status';
        status.textContent = task.status;

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.className = 'edit-btn';
        editButton.addEventListener('click', () => editTask(task.id));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';
        deleteButton.addEventListener('click', () => deleteTask(task.id));

        card.append(
            heading,
            category,
            status,
            document.createElement('br'),
            editButton,
            deleteButton
        );

        taskList.appendChild(card);
    });
}

function updateStats() {
    document.getElementById('total-count').textContent = tasks.length;

    document.getElementById('pending-count').textContent =
        tasks.filter(task => task.status === 'Pending').length;

    document.getElementById('progress-count').textContent =
        tasks.filter(task => task.status === 'In Progress').length;

    document.getElementById('completed-count').textContent =
        tasks.filter(task => task.status === 'Completed').length;
}

searchTask.addEventListener('input', renderTasks);
filterStatus.addEventListener('change', renderTasks);

if (localStorage.getItem(SESSION_KEY)) {
    openDashboard();
} else {
    authSection.hidden = false;
    dashboard.hidden = true;
}
