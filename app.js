/**
 * TaskFlow - Premium Task Management Application
 * Core JavaScript Logic (Vanilla JS - OOP State Architecture)
 */

class TaskFlowApp {
  constructor() {
    // 1. Initialize State
    this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    this.activeFilter = 'all';
    this.categoryFilter = 'all';
    this.priorityFilter = 'all';
    this.searchQuery = '';
    
    // Theme selection: fallback to dark if not set
    this.theme = localStorage.getItem('theme') || 'dark';

    // 2. Initialize DOM Elements Caching & Event Binding
    this.initDOM();
    this.initEvents();
    
    // 3. Setup Initial View State
    this.renderCurrentDate();
    this.applyTheme();
    this.render();
  }

  /**
   * Cache all necessary DOM elements for faster access
   */
  initDOM() {
    // Header Elements
    this.currentDateEl = document.getElementById('current-date');
    this.themeToggleBtn = document.getElementById('theme-toggle');
    
    // Stats Elements
    this.statsSummaryEl = document.getElementById('stats-summary');
    this.statsPercentEl = document.getElementById('stats-percent');
    this.progressBarFill = document.getElementById('progress-bar-fill');
    this.motivationQuoteEl = document.getElementById('motivation-quote');
    
    // Form Elements
    this.taskForm = document.getElementById('task-form');
    this.taskInput = document.getElementById('task-input');
    this.taskCategorySelect = document.getElementById('task-category');
    
    // Filter Elements
    this.searchInput = document.getElementById('search-input');
    this.filterTabsContainer = document.getElementById('filter-tabs');
    this.categoryFilterSelect = document.getElementById('category-filter');
    this.priorityFilterSelect = document.getElementById('priority-filter');
    
    // List & Action Elements
    this.taskList = document.getElementById('task-list');
    this.clearCompletedBtn = document.getElementById('clear-completed');
    this.emptyStateEl = document.getElementById('empty-state');
  }

  /**
   * Bind event listeners to UI components
   */
  initEvents() {
    // Form submission listener
    this.taskForm.addEventListener('submit', (e) => this.handleTaskSubmit(e));
    
    // Real-time Search listener
    this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
    
    // Filter Tabs click delegation
    this.filterTabsContainer.addEventListener('click', (e) => this.handleTabClick(e));
    
    // Advanced dropdown filters
    this.categoryFilterSelect.addEventListener('change', (e) => this.handleCategoryFilter(e));
    this.priorityFilterSelect.addEventListener('change', (e) => this.handlePriorityFilter(e));
    
    // Clear completed tasks button
    this.clearCompletedBtn.addEventListener('click', () => this.clearCompletedTasks());
    
    // Theme toggle button
    this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());

    // Task delegation (Toggling, Deleting) inside the <ul> task list container
    this.taskList.addEventListener('click', (e) => this.handleTaskListClick(e));
  }

  /**
   * Render human-readable current date in the header
   */
  renderCurrentDate() {
    const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
    const today = new Date();
    this.currentDateEl.textContent = today.toLocaleDateString('en-US', options);
  }

  /**
   * Apply selected theme globally by setting data-theme attribute on <html>
   */
  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('theme', this.theme);
  }

  /**
   * Toggle between Dark and Light mode
   */
  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme();
  }

  /**
   * Add new task into internal state and local storage
   */
  handleTaskSubmit(e) {
    e.preventDefault();
    
    const title = this.taskInput.value.trim();
    if (!title) return;

    const category = this.taskCategorySelect.value;
    // Get checked priority from the radio buttons
    const checkedPriorityRadio = document.querySelector('input[name="task-priority"]:checked');
    const priority = checkedPriorityRadio ? checkedPriorityRadio.value : 'low';

    // Create the task object structure
    const newTask = {
      id: Date.now().toString(),
      title: title,
      category: category,
      priority: priority,
      completed: false,
      createdAt: new Date().toISOString()
    };

    // Add to state and save
    this.tasks.unshift(newTask);
    this.saveTasks();

    // Reset input field and retain default selections
    this.taskInput.value = '';
    this.taskInput.focus();
    
    // Redraw interface
    this.render();
  }

  /**
   * Handle real-time task title searches
   */
  handleSearch(e) {
    this.searchQuery = e.target.value.toLowerCase().trim();
    this.render();
  }

  /**
   * Handle Filter Tabs (All, Active, Completed) click triggers
   */
  handleTabClick(e) {
    const clickedTab = e.target.closest('.tab-btn');
    if (!clickedTab) return;

    // Toggle active visual class in layout
    this.filterTabsContainer.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    clickedTab.classList.add('active');

    // Update state filter and redraw
    this.activeFilter = clickedTab.dataset.filter;
    this.render();
  }

  /**
   * Handle Category Dropdown filter change
   */
  handleCategoryFilter(e) {
    this.categoryFilter = e.target.value;
    this.render();
  }

  /**
   * Handle Priority Dropdown filter change
   */
  handlePriorityFilter(e) {
    this.priorityFilter = e.target.value;
    this.render();
  }

  /**
   * Save the local tasks state array to Browser's LocalStorage
   */
  saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  /**
   * Handle clicks inside the Task list container (using Event Delegation)
   */
  handleTaskListClick(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    // A. Check if the click target is the delete button or its inner SVG/path
    if (e.target.closest('.delete-btn')) {
      this.animateAndDeleteTask(taskId, taskItem);
      return;
    }

    // B. Check if the click target is the custom checkbox input
    const checkboxInput = e.target.closest('.checkbox-container input');
    if (checkboxInput) {
      this.toggleTaskCompletion(taskId);
      return;
    }

    // C. Click on task body toggles completion as well
    if (e.target.closest('.task-body') || e.target.classList.contains('task-title')) {
      this.toggleTaskCompletion(taskId);
    }
  }

  /**
   * Toggle task completed status
   */
  toggleTaskCompletion(id) {
    this.tasks = this.tasks.map(task => {
      if (task.id === id) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    this.saveTasks();
    this.render();
  }

  /**
   * Perform deletion with custom slide out CSS transition animations
   */
  animateAndDeleteTask(id, taskElement) {
    // 1. Add exit animation CSS class to trigger slideOut
    taskElement.classList.add('exit');
    
    // 2. Wait for the transition to finish before removing from DOM & State
    taskElement.addEventListener('animationend', () => {
      this.tasks = this.tasks.filter(task => task.id !== id);
      this.saveTasks();
      this.render();
    }, { once: true });
    
    // Fallback timer in case animation event fails to fire
    setTimeout(() => {
      if (this.tasks.some(task => task.id === id)) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.render();
      }
    }, 450);
  }

  /**
   * Remove all completed tasks from state list
   */
  clearCompletedTasks() {
    // Select all completed list item elements in the DOM to trigger exit animations
    const completedItems = this.taskList.querySelectorAll('.task-item.completed');
    
    if (completedItems.length === 0) return;

    // Trigger animations for each completed element
    completedItems.forEach(el => el.classList.add('exit'));

    // Wait for animation to finish then clear state
    setTimeout(() => {
      this.tasks = this.tasks.filter(task => !task.completed);
      this.saveTasks();
      this.render();
    }, 400);
  }

  /**
   * Helper function to formulate clean human relative date labels
   */
  formatDate(dateString) {
    const taskDate = new Date(dateString);
    const today = new Date();
    
    const isToday = taskDate.getDate() === today.getDate() &&
                    taskDate.getMonth() === today.getMonth() &&
                    taskDate.getFullYear() === today.getFullYear();
                    
    if (isToday) {
      return 'Today ' + taskDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    return taskDate.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' +
           taskDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Get dynamic motivation quotes based on completion statistics
   */
  getMotivationQuote(percent, total) {
    if (total === 0) {
      return "Ready to start your day? Let's add some tasks!";
    }
    if (percent === 0) {
      return "A journey of a thousand miles begins with a single step. Let's do it!";
    }
    if (percent > 0 && percent < 40) {
      return "Great start! Keep going, you are making progress!";
    }
    if (percent >= 40 && percent < 75) {
      return "More than halfway! Your focus is paying off!";
    }
    if (percent >= 75 && percent < 100) {
      return "Almost finished! Push through the last stretch!";
    }
    if (percent === 100) {
      return "Outstanding! You've accomplished all goals today. Enjoy your break! 🎉";
    }
    return "Stay focused and stay productive.";
  }

  /**
   * Comprehensive Render Module - Synchronizes tasks state, filtering, search, stats, and DOM list markup
   */
  render() {
    // 1. Filter Tasks based on current selected configuration filters
    let filteredTasks = this.tasks.filter(task => {
      // Status filter
      const matchesStatus = 
        this.activeFilter === 'all' || 
        (this.activeFilter === 'active' && !task.completed) ||
        (this.activeFilter === 'completed' && task.completed);
        
      // Real-time title Search query filter
      const matchesSearch = task.title.toLowerCase().includes(this.searchQuery);
      
      // Category filter selection
      const matchesCategory = this.categoryFilter === 'all' || task.category === this.categoryFilter;
      
      // Priority filter selection
      const matchesPriority = this.priorityFilter === 'all' || task.priority === this.priorityFilter;

      return matchesStatus && matchesSearch && matchesCategory && matchesPriority;
    });

    // 2. Clear out current rendered HTML list
    this.taskList.innerHTML = '';

    // 3. Render Tasks List items
    if (filteredTasks.length > 0) {
      this.emptyStateEl.style.display = 'none';
      this.taskList.style.display = 'flex';
      
      filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;
        li.dataset.priority = task.priority;

        // Custom task HTML template containing custom checkbox, content metadata, tags, and action buttons
        li.innerHTML = `
          <label class="checkbox-container">
            <input type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Toggle Complete">
            <span class="checkbox-custom">
              <i data-lucide="check"></i>
            </span>
          </label>
          
          <div class="task-body">
            <span class="task-title">${this.escapeHTML(task.title)}</span>
            <div class="task-details">
              <span class="tag-badge priority">
                ${task.priority}
              </span>
              <span class="tag-badge category">
                <i data-lucide="${this.getCategoryIcon(task.category)}" style="width:10px; height:10px; margin-right:2px;"></i>
                ${task.category}
              </span>
              <span class="task-date">
                <i data-lucide="clock"></i>
                ${this.formatDate(task.createdAt)}
              </span>
            </div>
          </div>
          
          <div class="task-actions">
            <button class="delete-btn" title="Delete Task" aria-label="Delete Task">
              <i data-lucide="trash-2" class="delete-icon"></i>
            </button>
          </div>
        `;

        this.taskList.appendChild(li);
      });
    } else {
      // Toggle empty states container based on empty reasons
      this.taskList.style.display = 'none';
      this.emptyStateEl.style.display = 'flex';
      
      if (this.tasks.length > 0) {
        // Filter result empty
        this.emptyStateEl.querySelector('h4').textContent = 'No matching tasks';
        this.emptyStateEl.querySelector('p').textContent = 'Try adjusting your filters or search input to find what you are looking for.';
      } else {
        // Absolute total empty state
        this.emptyStateEl.querySelector('h4').textContent = 'All Clear!';
        this.emptyStateEl.querySelector('p').textContent = "No tasks found. Go ahead and add some new tasks to get organized today!";
      }
    }

    // 4. Update Statistics Summary Metrics
    const totalCount = this.tasks.length;
    const completedCount = this.tasks.filter(t => t.completed).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    this.statsPercentEl.textContent = `${percent}%`;
    this.progressBarFill.style.width = `${percent}%`;
    
    // Stats Summary Text
    if (totalCount === 0) {
      this.statsSummaryEl.textContent = 'No tasks created yet';
    } else {
      this.statsSummaryEl.textContent = `${completedCount} of ${totalCount} tasks completed`;
    }

    // Update Motivation Quote
    this.motivationQuoteEl.textContent = this.getMotivationQuote(percent, totalCount);

    // Toggle Clear Completed Task Button view
    if (completedCount > 0) {
      this.clearCompletedBtn.classList.remove('hide');
    } else {
      this.clearCompletedBtn.classList.add('hide');
    }

    // 5. Initialize Lucide SVGs since we appended new custom dynamic tags
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Helper function to escape HTML character strings to secure against XSS
   */
  escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Map specific category strings to relevant Lucide Icon tags
   */
  getCategoryIcon(category) {
    const icons = {
      personal: 'user',
      work: 'briefcase',
      shopping: 'shopping-bag',
      health: 'heart-pulse',
      other: 'layers'
    };
    return icons[category] || 'layers';
  }
}

// Instantiate the Application once the content is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  window.appInstance = new TaskFlowApp();
});
