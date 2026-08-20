/**
 * Main Application Logic
 * Handles UI interactions and task management
 */

let currentFilter = 'all';
let currentSearch = '';
let editingTaskId = null;

// DOM Elements
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDateInput');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clearBtn');
const editModal = document.getElementById('editModal');
const closeModal = document.querySelector('.close');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editTaskInput = document.getElementById('editTaskInput');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const editDueDateInput = document.getElementById('editDueDateInput');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const activeTasksEl = document.getElementById('activeTasks');

// Event Listeners
addBtn.addEventListener('click', handleAddTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleAddTask();
    }
});

searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.toLowerCase();
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    });
});

clearBtn.addEventListener('click', handleClearCompleted);
closeModal.addEventListener('click', closeEditModal);
saveEditBtn.addEventListener('click', handleSaveEdit);
cancelEditBtn.addEventListener('click', closeEditModal);

// Modal backdrop click
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

/**
 * Add a new task
 */
function handleAddTask() {
    const text = taskInput.value.trim();
    const priority = prioritySelect.value;
    const dueDate = dueDateInput.value;

    if (!text) {
        showNotification('Please enter a task', 'error');
        taskInput.focus();
        return;
    }

    if (text.length > 500) {
        showNotification('Task is too long (max 500 characters)', 'error');
        return;
    }

    const task = {
        text,
        priority,
        dueDate: dueDate || null
    };

    StorageManager.addTask(task);
    taskInput.value = '';
    prioritySelect.value = 'medium';
    dueDateInput.value = '';
    taskInput.focus();
    renderTasks();
    updateStats();
    showNotification('Task added successfully! ✅', 'success');
}

/**
 * Delete a task
 */
function handleDeleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        StorageManager.deleteTask(taskId);
        renderTasks();
        updateStats();
        showNotification('Task deleted', 'info');
    }
}

/**
 * Toggle task completion
 */
function handleToggleTask(taskId) {
    StorageManager.toggleTask(taskId);
    renderTasks();
    updateStats();
}

/**
 * Open edit modal
 */
function handleEditTask(taskId) {
    editingTaskId = taskId;
    const task = StorageManager.getTaskById(taskId);

    if (!task) return;

    editTaskInput.value = task.text;
    editPrioritySelect.value = task.priority;
    editDueDateInput.value = task.dueDate || '';
    editModal.classList.add('active');
    editTaskInput.focus();
}

/**
 * Save edited task
 */
function handleSaveEdit() {
    const text = editTaskInput.value.trim();
    const priority = editPrioritySelect.value;
    const dueDate = editDueDateInput.value;

    if (!text) {
        showNotification('Task cannot be empty', 'error');
        return;
    }

    StorageManager.updateTask(editingTaskId, {
        text,
        priority,
        dueDate: dueDate || null
    });

    closeEditModal();
    renderTasks();
    updateStats();
    showNotification('Task updated successfully! ✏️', 'success');
}

/**
 * Close edit modal
 */
function closeEditModal() {
    editModal.classList.remove('active');
    editingTaskId = null;
    editTaskInput.value = '';
    editPrioritySelect.value = 'medium';
    editDueDateInput.value = '';
}

/**
 * Clear all completed tasks
 */
function handleClearCompleted() {
    const tasks = StorageManager.getAllTasks();
    const completedCount = tasks.filter(t => t.completed).length;

    if (completedCount === 0) {
        showNotification('No completed tasks to clear', 'info');
        return;
    }

    if (confirm(`Clear ${completedCount} completed task(s)?`)) {
        StorageManager.clearCompleted();
        renderTasks();
        updateStats();
        showNotification('Completed tasks cleared! 🗑️', 'success');
    }
}

/**
 * Filter tasks based on current filter and search
 */
function getFilteredTasks() {
    let tasks = StorageManager.getAllTasks();

    // Apply filter
    switch (currentFilter) {
        case 'active':
            tasks = tasks.filter(t => !t.completed);
            break;
        case 'completed':
            tasks = tasks.filter(t => t.completed);
            break;
        case 'high':
            tasks = tasks.filter(t => t.priority === 'high');
            break;
        default:
            break;
    }

    // Apply search
    if (currentSearch) {
        tasks = tasks.filter(t => t.text.toLowerCase().includes(currentSearch));
    }

    return tasks;
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

/**
 * Check if date is overdue
 */
function isOverdue(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString + 'T00:00:00');
    return date < new Date() && date.toDateString() !== new Date().toDateString();
}

/**
 * Render all tasks
 */
function renderTasks() {
    const tasks = getFilteredTasks();

    if (tasks.length === 0) {
        tasksList.innerHTML = '<li class="empty-state"><p>No tasks found. Add one to get started! 🚀</p></li>';
        return;
    }

    tasksList.innerHTML = tasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''} ${task.priority}-priority">
            <input
                type="checkbox"
                class="task-checkbox"
                ${task.completed ? 'checked' : ''}
                onchange="handleToggleTask(${task.id})"
            >
            <div class="task-content">
                <span class="task-text">${escapeHtml(task.text)}</span>
                <div class="task-meta">
                    <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    ${task.dueDate ? `<span class="task-date ${isOverdue(task.dueDate) && !task.completed ? 'overdue' : ''}">📅 ${formatDate(task.dueDate)}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn" onclick="handleEditTask(${task.id})" title="Edit">✏️</button>
                <button class="action-btn delete" onclick="handleDeleteTask(${task.id})" title="Delete">🗑️</button>
            </div>
        </li>
    `).join('');
}

/**
 * Update statistics display
 */
function updateStats() {
    const stats = StorageManager.getStatistics();
    totalTasksEl.textContent = stats.total;
    completedTasksEl.textContent = stats.completed;
    activeTasksEl.textContent = stats.active;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 2000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
        max-width: 300px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Add animation
    const style = document.createElement('style');
    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            @keyframes slideInRight {
                from { opacity: 0; transform: translateX(30px); }
                to { opacity: 1; transform: translateX(0); }
            }
            @keyframes slideOutRight {
                from { opacity: 1; transform: translateX(0); }
                to { opacity: 0; transform: translateX(30px); }
            }
        `;
        document.head.appendChild(style);
    }

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * Set minimum date to today
 */
function setMinimumDate() {
    const today = new Date().toISOString().split('T')[0];
    dueDateInput.min = today;
    editDueDateInput.min = today;
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    setMinimumDate();
    renderTasks();
    updateStats();
    showNotification('Welcome to your To-Do List! 👋', 'success');
});
