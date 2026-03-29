// Main Dashboard Application
class EmployeeDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.employees = [];
        this.logs = [];
        this.isInitialized = false;
        
        this.initialize();
    }

    // Initialize the dashboard
    async initialize() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initialize());
                return;
            }

            showLoading();

            // Check API health
            const isHealthy = await api.healthCheck();
            if (!isHealthy) {
                showNotification('Backend service is not available', 'warning');
            }

            // Initialize components
            await this.initializeNavigation();
            await this.initializeModals();
            await this.initializeTooltips();
            
            // Load initial data
            await this.loadDashboardData();
            
            // Initialize charts
            await chartManager.initializeCharts();

            // Show dashboard
            this.showSection('dashboard');

            this.isInitialized = true;
            hideLoading();

        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            showNotification('Failed to initialize dashboard', 'error');
            hideLoading();
        }
    }

    // Initialize navigation
    initializeNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                if (section) {
                    this.showSection(section);
                }
            });
        });

        // Initialize sidebar toggle
        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', this.toggleSidebar);
        }

        // Initialize mobile menu
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', this.toggleMobileMenu);
        }
    }

    // Initialize Bootstrap modals
    initializeModals() {
        // Employee modal
        const employeeModal = document.getElementById('employeeModal');
        if (employeeModal) {
            this.employeeModal = new bootstrap.Modal(employeeModal);
            
            // Handle form submission
            const employeeForm = document.getElementById('employee-form');
            if (employeeForm) {
                employeeForm.addEventListener('submit', this.handleEmployeeSubmit.bind(this));
            }
        }

        // Confirmation modal
        const confirmModal = document.getElementById('confirmModal');
        if (confirmModal) {
            this.confirmModal = new bootstrap.Modal(confirmModal);
        }
    }

    // Initialize tooltips
    initializeTooltips() {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
    }

    // Show specific section
    async showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`)?.classList.add('active');

        // Hide all sections
        document.querySelectorAll('.main-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show requested section
        const section = document.getElementById(sectionName);
        if (section) {
            section.classList.add('active');
            this.currentSection = sectionName;

            // Load section-specific data
            await this.loadSectionData(sectionName);
        }
    }

    // Load section-specific data
    async loadSectionData(sectionName) {
        try {
            switch (sectionName) {
                case 'dashboard':
                    await this.loadDashboardData();
                    break;
                case 'employees':
                    await filters.loadEmployees();
                    break;
                case 'logs':
                    await this.loadLogs();
                    break;
            }
        } catch (error) {
            console.error(`Failed to load ${sectionName} data:`, error);
            showNotification(`Failed to load ${sectionName} data`, 'warning');
        }
    }

    // Load dashboard overview data
    async loadDashboardData() {
        try {
            const [employeeStats, logStats] = await Promise.all([
                api.getEmployeeStats(),
                api.getLogStats()
            ]);

            this.updateDashboardStats(employeeStats, logStats);
            await this.loadRecentActivity();

        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            this.displayDashboardError();
        }
    }

    // Update dashboard statistics
    updateDashboardStats(employeeStats, logStats) {
        // Employee statistics
        this.updateStatCard('total-employees', employeeStats.total_employees || 0);
        this.updateStatCard('total-departments', employeeStats.total_departments || 0);
        this.updateStatCard('avg-salary', formatCurrency(employeeStats.avg_salary || 0));
        this.updateStatCard('total-payroll', formatCurrency(employeeStats.total_payroll || 0));

        // Log statistics
        this.updateStatCard('total-logs', logStats.total_logs || 0);
        this.updateStatCard('recent-activity', logStats.recent_activity || 0);
    }

    // Update individual stat card
    updateStatCard(cardId, value) {
        const element = document.getElementById(cardId);
        if (element) {
            element.textContent = value;
            element.classList.add('stat-updated');
            setTimeout(() => {
                element.classList.remove('stat-updated');
            }, 1000);
        }
    }

    // Load recent activity
    async loadRecentActivity() {
        try {
            const response = await api.getLogs({ limit: 10, sort_order: 'desc' });
            this.displayRecentActivity(response.logs || []);
        } catch (error) {
            console.error('Failed to load recent activity:', error);
        }
    }

    // Display recent activity
    displayRecentActivity(logs) {
        const container = document.getElementById('recent-activity-list');
        if (!container) return;

        if (logs.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4 text-muted">
                    <i class="fas fa-clock fa-2x mb-2"></i>
                    <p>No recent activity</p>
                </div>
            `;
            return;
        }

        container.innerHTML = logs.map(log => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas ${this.getActivityIcon(log.action)} text-${this.getActivityColor(log.action)}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${this.formatLogAction(log.action)}</div>
                    <div class="activity-details">
                        ${log.employee_name ? `Employee: ${log.employee_name}` : ''}
                        ${log.details ? ` - ${log.details}` : ''}
                    </div>
                    <div class="activity-time">${formatRelativeTime(log.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }

    // Get activity icon based on action
    getActivityIcon(action) {
        const icons = {
            'CREATE': 'fa-plus-circle',
            'UPDATE': 'fa-edit',
            'DELETE': 'fa-trash',
            'LOGIN': 'fa-sign-in-alt',
            'LOGOUT': 'fa-sign-out-alt',
            'ERROR': 'fa-exclamation-triangle'
        };
        return icons[action] || 'fa-info-circle';
    }

    // Get activity color based on action
    getActivityColor(action) {
        const colors = {
            'CREATE': 'success',
            'UPDATE': 'info',
            'DELETE': 'danger',
            'LOGIN': 'primary',
            'LOGOUT': 'secondary',
            'ERROR': 'warning'
        };
        return colors[action] || 'muted';
    }

    // Format log action for display
    formatLogAction(action) {
        const actions = {
            'CREATE': 'Employee Created',
            'UPDATE': 'Employee Updated',
            'DELETE': 'Employee Deleted',
            'LOGIN': 'User Login',
            'LOGOUT': 'User Logout',
            'ERROR': 'System Error'
        };
        return actions[action] || action;
    }

    // Load logs
    async loadLogs() {
        try {
            const response = await api.getLogs({ limit: 50, sort_order: 'desc' });
            this.displayLogs(response.logs || []);
        } catch (error) {
            console.error('Failed to load logs:', error);
            this.displayLogsError();
        }
    }

    // Display logs
    displayLogs(logs) {
        const container = document.getElementById('logs-table-body');
        if (!container) return;

        if (logs.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4">
                        <div class="empty-state">
                            <i class="fas fa-list fa-3x mb-3 text-muted"></i>
                            <h5>No logs found</h5>
                            <p class="text-muted">No activity logs available</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        container.innerHTML = logs.map(log => `
            <tr>
                <td>
                    <i class="fas ${this.getActivityIcon(log.action)} text-${this.getActivityColor(log.action)}"></i>
                </td>
                <td>${log.log_id}</td>
                <td>${log.employee_id || '-'}</td>
                <td>${log.employee_name || '-'}</td>
                <td>
                    <span class="badge bg-${this.getActivityColor(log.action)}">${this.formatLogAction(log.action)}</span>
                </td>
                <td>${log.details || '-'}</td>
                <td>${formatDate(log.timestamp)}</td>
            </tr>
        `).join('');
    }

    // Handle employee form submission
    async handleEmployeeSubmit(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const employeeData = Object.fromEntries(formData.entries());
        
        // Convert numeric fields
        employeeData.employee_id = parseInt(employeeData.employee_id);
        employeeData.salary = parseFloat(employeeData.salary);
        employeeData.bonus_percentage = parseFloat(employeeData.bonus_percentage) || 0;

        // Validate data
        const errors = validateEmployeeData(employeeData);
        if (errors.length > 0) {
            showNotification('Validation errors: ' + errors.join(', '), 'error');
            return;
        }

        try {
            const isEdit = document.getElementById('employee-id').value;
            
            if (isEdit) {
                await api.updateEmployee(employeeData.employee_id, employeeData);
                showNotification('Employee updated successfully', 'success');
            } else {
                await api.createEmployee(employeeData);
                showNotification('Employee created successfully', 'success');
            }

            this.employeeModal.hide();
            
            // Refresh current section
            await this.loadSectionData(this.currentSection);
            
            // Update charts if on dashboard
            if (this.currentSection === 'dashboard') {
                await chartManager.updateCharts();
            }

        } catch (error) {
            console.error('Failed to save employee:', error);
            showNotification('Failed to save employee', 'error');
        }
    }

    // Toggle sidebar
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('main-content');
        
        if (sidebar && mainContent) {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        }
    }

    // Toggle mobile menu
    toggleMobileMenu() {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.toggle('mobile-open');
        }
    }

    // Display dashboard error
    displayDashboardError() {
        const statsContainer = document.querySelector('.dashboard-stats');
        if (statsContainer) {
            statsContainer.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning text-center">
                        <i class="fas fa-exclamation-triangle fa-2x mb-3"></i>
                        <h5>Unable to Load Dashboard Data</h5>
                        <p>Please check your connection and try again.</p>
                        <button class="btn btn-primary" onclick="dashboard.loadDashboardData()">
                            <i class="fas fa-refresh me-1"></i>Retry
                        </button>
                    </div>
                </div>
            `;
        }
    }

    // Display logs error
    displayLogsError() {
        const container = document.getElementById('logs-table-body');
        if (!container) return;

        container.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    <div class="empty-state">
                        <i class="fas fa-exclamation-circle fa-3x mb-3 text-danger"></i>
                        <h5 class="text-danger">Error Loading Logs</h5>
                        <p class="text-muted">Unable to load activity logs</p>
                        <button class="btn btn-outline-primary" onclick="dashboard.loadLogs()">
                            <i class="fas fa-refresh me-1"></i>Try Again
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Refresh current section
    async refresh() {
        await this.loadSectionData(this.currentSection);
        
        if (this.currentSection === 'dashboard') {
            await chartManager.updateCharts();
        }
        
        showNotification('Data refreshed', 'success');
    }
}

// Global functions for modal operations
window.openAddModal = function() {
    const form = document.getElementById('employee-form');
    const modal = document.getElementById('employeeModal');
    const title = document.getElementById('employeeModalLabel');
    
    if (form && modal && title) {
        form.reset();
        document.getElementById('employee-id').value = '';
        title.textContent = 'Add New Employee';
        dashboard.employeeModal.show();
    }
};

window.openEditModal = async function(employeeId) {
    try {
        const employee = await api.getEmployee(employeeId);
        const form = document.getElementById('employee-form');
        const modal = document.getElementById('employeeModal');
        const title = document.getElementById('employeeModalLabel');
        
        if (form && modal && title && employee) {
            // Populate form
            document.getElementById('employee-id').value = employee.employee_id;
            document.getElementById('employee-name').value = employee.name;
            document.getElementById('employee-department').value = employee.department;
            document.getElementById('employee-salary').value = employee.salary;
            document.getElementById('employee-bonus').value = employee.bonus_percentage || 0;
            document.getElementById('employee-image').value = employee.image || '';
            
            title.textContent = 'Edit Employee';
            dashboard.employeeModal.show();
        }
    } catch (error) {
        console.error('Failed to load employee for editing:', error);
        showNotification('Failed to load employee data', 'error');
    }
};

window.viewEmployee = async function(employeeId) {
    try {
        const employee = await api.getEmployee(employeeId);
        // You could implement a view-only modal here
        console.log('View employee:', employee);
        showNotification(`Viewing employee: ${employee.name}`, 'info');
    } catch (error) {
        console.error('Failed to load employee:', error);
        showNotification('Failed to load employee data', 'error');
    }
};

window.deleteEmployee = function(employeeId) {
    const confirmButton = document.getElementById('confirm-delete-btn');
    const confirmModal = document.getElementById('confirmModal');
    const confirmMessage = document.getElementById('confirm-message');
    
    if (confirmButton && confirmModal && confirmMessage) {
        confirmMessage.textContent = `Are you sure you want to delete employee ID ${employeeId}? This action cannot be undone.`;
        
        confirmButton.onclick = async () => {
            try {
                await api.deleteEmployee(employeeId);
                dashboard.confirmModal.hide();
                showNotification('Employee deleted successfully', 'success');
                
                // Refresh current section
                await dashboard.loadSectionData(dashboard.currentSection);
                
                // Update charts if on dashboard
                if (dashboard.currentSection === 'dashboard') {
                    await chartManager.updateCharts();
                }
                
            } catch (error) {
                console.error('Failed to delete employee:', error);
                showNotification('Failed to delete employee', 'error');
            }
        };
        
        dashboard.confirmModal.show();
    }
};

// Initialize dashboard when DOM is ready
const dashboard = new EmployeeDashboard();

// Export for global use
window.dashboard = dashboard;