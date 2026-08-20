/**
 * LocalStorage Management Module
 * Handles all data persistence for the to-do list application
 */

const STORAGE_KEY = 'todoListApp_tasks';
const CONFIG_KEY = 'todoListApp_config';

const StorageManager = {
    /**
     * Initialize storage with default config
     */
    init() {
        if (!localStorage.getItem(STORAGE_KEY)) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(CONFIG_KEY)) {
            localStorage.setItem(CONFIG_KEY, JSON.stringify({
                lastUpdated: new Date().toISOString(),
                version: '1.0'
            }));
        }
    },

    /**
     * Get all tasks from storage
     * @returns {Array} Array of task objects
     */
    getAllTasks() {
        try {
            const tasks = localStorage.getItem(STORAGE_KEY);
            return tasks ? JSON.parse(tasks) : [];
        } catch (error) {
            console.error('Error retrieving tasks from storage:', error);
            return [];
        }
    },

    /**
     * Save all tasks to storage
     * @param {Array} tasks - Array of task objects
     */
    saveTasks(tasks) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
            this.updateConfig();
            return true;
        } catch (error) {
            console.error('Error saving tasks to storage:', error);
            return false;
        }
    },

    /**
     * Add a new task
     * @param {Object} task - Task object
     * @returns {Array} Updated tasks array
     */
    addTask(task) {
        const tasks = this.getAllTasks();
        const newTask = {
            id: Date.now(),
            ...task,
            createdAt: new Date().toISOString(),
            completed: false
        };
        tasks.push(newTask);
        this.saveTasks(tasks);
        return tasks;
    },

    /**
     * Update an existing task
     * @param {number} taskId - Task ID
     * @param {Object} updates - Fields to update
     * @returns {Array} Updated tasks array
     */
    updateTask(taskId, updates) {
        let tasks = this.getAllTasks();
        tasks = tasks.map(task =>
            task.id === taskId ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
        );
        this.saveTasks(tasks);
        return tasks;
    },

    /**
     * Delete a task
     * @param {number} taskId - Task ID
     * @returns {Array} Updated tasks array
     */
    deleteTask(taskId) {
        let tasks = this.getAllTasks();
        tasks = tasks.filter(task => task.id !== taskId);
        this.saveTasks(tasks);
        return tasks;
    },

    /**
     * Toggle task completion status
     * @param {number} taskId - Task ID
     * @returns {Array} Updated tasks array
     */
    toggleTask(taskId) {
        let tasks = this.getAllTasks();
        tasks = tasks.map(task =>
            task.id === taskId
                ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
                : task
        );
        this.saveTasks(tasks);
        return tasks;
    },

    /**
     * Clear all completed tasks
     * @returns {Array} Updated tasks array
     */
    clearCompleted() {
        let tasks = this.getAllTasks();
        tasks = tasks.filter(task => !task.completed);
        this.saveTasks(tasks);
        return tasks;
    },

    /**
     * Get task by ID
     * @param {number} taskId - Task ID
     * @returns {Object|null} Task object or null
     */
    getTaskById(taskId) {
        const tasks = this.getAllTasks();
        return tasks.find(task => task.id === taskId) || null;
    },

    /**
     * Get statistics about tasks
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const tasks = this.getAllTasks();
        return {
            total: tasks.length,
            completed: tasks.filter(t => t.completed).length,
            active: tasks.filter(t => !t.completed).length,
            highPriority: tasks.filter(t => t.priority === 'high').length
        };
    },

    /**
     * Export all tasks as JSON
     * @returns {string} JSON string of all tasks
     */
    exportData() {
        const tasks = this.getAllTasks();
        return JSON.stringify(tasks, null, 2);
    },

    /**
     * Import tasks from JSON
     * @param {string} jsonData - JSON string of tasks
     * @returns {boolean} Success status
     */
    importData(jsonData) {
        try {
            const tasks = JSON.parse(jsonData);
            if (Array.isArray(tasks)) {
                this.saveTasks(tasks);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    },

    /**
     * Clear all data from storage
     */
    clearAll() {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(CONFIG_KEY);
        this.init();
    },

    /**
     * Update config metadata
     */
    updateConfig() {
        try {
            const config = JSON.parse(localStorage.getItem(CONFIG_KEY));
            config.lastUpdated = new Date().toISOString();
            localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
        } catch (error) {
            console.error('Error updating config:', error);
        }
    },

    /**
     * Get storage size in bytes
     * @returns {number} Total storage size used
     */
    getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (key.startsWith('todoListApp_')) {
                total += localStorage[key].length;
            }
        }
        return total;
    }
};

// Initialize storage on load
StorageManager.init();
