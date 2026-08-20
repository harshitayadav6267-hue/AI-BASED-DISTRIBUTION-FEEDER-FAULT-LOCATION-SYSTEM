# To-Do List Application - Features & Usage Guide

## Core Features

### 1. Task Management
- **Add Tasks**: Enter task description with priority level and optional due date
- **Edit Tasks**: Click the edit icon (✏️) to modify task details
- **Delete Tasks**: Click the trash icon (🗑️) to remove tasks
- **Toggle Completion**: Check/uncheck the checkbox to mark tasks complete

### 2. Priority Levels
- **High Priority**: Red indicator for urgent tasks
- **Medium Priority**: Yellow indicator for normal tasks
- **Low Priority**: Blue indicator for less urgent tasks

### 3. Due Dates
- Set optional due dates for tasks
- Smart date formatting:
  - "Today" for tasks due today
  - "Tomorrow" for tasks due tomorrow
  - "Mon, Aug 20" for future dates
- Overdue tasks are highlighted (if not completed)

### 4. Search & Filter

#### Filter Options:
- **All**: Show all tasks
- **Active**: Show only uncompleted tasks
- **Completed**: Show only completed tasks
- **High Priority**: Show only high-priority tasks

#### Search:
- Real-time search across all task titles
- Case-insensitive matching

### 5. Statistics Dashboard
- **Total**: Total number of tasks
- **Completed**: Number of completed tasks
- **Active**: Number of active tasks

### 6. Data Persistence
- **Local Storage**: All tasks are automatically saved to browser's local storage
- **No Server Required**: Works completely offline
- **Automatic Sync**: Changes are saved instantly

### 7. Clear Completed
- One-click removal of all completed tasks
- Confirmation dialog to prevent accidental deletion

### 8. Keyboard Shortcuts
- **Enter**: Add task when focused on input field
- **Click Focus**: Click input field to start typing

## User Interface Components

### Header
- Application title and description
- Gradient background for visual appeal

### Input Section
- Task description input field
- Priority selector dropdown
- Due date picker
- Add button

### Statistics Section
- Real-time task counters
- Visual display of task status

### Search & Filter
- Search bar for finding tasks
- Filter buttons for quick filtering
- Clear completed button

### Task List
- Compact task cards with all details
- Color-coded priority indicators
- Quick action buttons
- Empty state message when no tasks

### Edit Modal
- Popup form for editing task details
- All fields from add form
- Save and cancel buttons

## Data Storage

### LocalStorage Schema
```json
{
  "taskId": {
    "id": 1234567890,
    "text": "Task description",
    "priority": "high|medium|low",
    "dueDate": "YYYY-MM-DD" or null,
    "completed": true|false,
    "createdAt": "ISO 8601 timestamp",
    "updatedAt": "ISO 8601 timestamp"
  }
}
```

## Advanced Features

### StorageManager API
The `storage.js` module provides:
- `getAllTasks()` - Retrieve all tasks
- `addTask(task)` - Add new task
- `updateTask(taskId, updates)` - Update existing task
- `deleteTask(taskId)` - Delete task
- `toggleTask(taskId)` - Toggle completion status
- `clearCompleted()` - Remove all completed tasks
- `exportData()` - Export as JSON
- `importData(jsonData)` - Import from JSON
- `getStatistics()` - Get task statistics

### Export/Import (Developer Feature)
```javascript
// Export data
const jsonData = StorageManager.exportData();
console.log(jsonData);

// Import data
StorageManager.importData(jsonData);
```

## Browser Compatibility
- Chrome/Chromium 60+
- Firefox 55+
- Safari 11+
- Edge 79+
- Opera 47+

## Storage Limits
- LocalStorage typically allows 5-10MB per domain
- The app can handle thousands of tasks
- Check storage usage: `StorageManager.getStorageSize()`

## Tips & Tricks

1. **Keyboard Navigation**: Use Tab to navigate between input fields
2. **Quick Add**: Press Enter after typing to quickly add tasks
3. **Bulk Clear**: Use "Clear Completed" to remove done tasks in bulk
4. **Priority Workflow**: Use High Priority filter to focus on urgent tasks
5. **Search & Filter**: Combine search and filters for powerful task discovery
6. **Date Planning**: Use due dates to organize by timeline

## Future Enhancement Ideas

- [ ] Task categories/tags
- [ ] Recurring tasks
- [ ] Task notes and descriptions
- [ ] Multiple lists/projects
- [ ] Cloud sync (Firebase, etc.)
- [ ] Mobile app (React Native/Flutter)
- [ ] Drag-and-drop reordering
- [ ] Time tracking
- [ ] Notifications
- [ ] Dark mode toggle
