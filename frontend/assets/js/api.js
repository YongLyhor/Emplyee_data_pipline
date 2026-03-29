// API Communication Module
class EmployeeAPI {
    constructor() {
        this.baseURL = '/api/v1';
        this.headers = {
            'Content-Type': 'application/json',
        };
    }

    // Generic request handler
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.headers,
            ...options
        };

        try {
            showLoading();
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || `API Error: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Request failed:', error);
            showNotification('API Error: ' + error.message, 'error');
            throw error;
        } finally {
            hideLoading();
        }
    }

    // Employee endpoints
    async getEmployees(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `/employees/${queryString ? `?${queryString}` : ''}`;
        return this.request(endpoint);
    }

    async getEmployee(employeeId) {
        return this.request(`/employees/${employeeId}`);
    }

    async createEmployee(employeeData) {
        return this.request('/employees/', {
            method: 'POST',
            body: JSON.stringify(employeeData)
        });
    }

    async updateEmployee(employeeId, employeeData) {
        return this.request(`/employees/${employeeId}`, {
            method: 'PUT',
            body: JSON.stringify(employeeData)
        });
    }

    async deleteEmployee(employeeId) {
        return this.request(`/employees/${employeeId}`, {
            method: 'DELETE'
        });
    }

    async getEmployeeStats() {
        return this.request('/employees/stats/summary');
    }

    async getDepartments() {
        return this.request('/employees/departments/list');
    }

    // Log endpoints
    async getLogs(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `/logs/${queryString ? `?${queryString}` : ''}`;
        return this.request(endpoint);
    }

    async createLog(logData) {
        return this.request('/logs/', {
            method: 'POST',
            body: JSON.stringify(logData)
        });
    }

    async getLogStats() {
        return this.request('/logs/stats/summary');
    }

    // Health check
    async healthCheck() {
        try {
            const response = await fetch('/health');
            return response.ok;
        } catch {
            return false;
        }
    }
}

// Utility functions for loading states and notifications
function showLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.style.display = 'block';
    }
}

function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.style.display = 'none';
    }
}

function showNotification(message, type = 'info') {
    const toast = document.getElementById('notification-toast');
    const toastMessage = document.getElementById('toast-message');
    
    if (toast && toastMessage) {
        // Remove existing type classes
        toast.classList.remove('toast-success', 'toast-error', 'toast-warning', 'toast-info');
        
        // Add new type class
        toast.classList.add(`toast-${type}`);
        toastMessage.textContent = message;
        
        // Show toast
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Format percentage
function formatPercentage(value) {
    return `${value}%`;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) {
        return 'Just now';
    } else if (diffInMinutes < 60) {
        return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
        return `${diffInHours}h ago`;
    } else if (diffInDays === 1) {
        return 'Yesterday';
    } else if (diffInDays < 7) {
        return `${diffInDays}d ago`;
    } else {
        return date.toLocaleDateString();
    }
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Validate employee data
function validateEmployeeData(data) {
    const errors = [];

    if (!data.employee_id || data.employee_id <= 0) {
        errors.push('Employee ID must be a positive number');
    }

    if (!data.name || data.name.trim().length < 2) {
        errors.push('Name must be at least 2 characters long');
    }

    if (!data.department || data.department.trim().length === 0) {
        errors.push('Department is required');
    }

    if (!data.salary || data.salary <= 0) {
        errors.push('Salary must be a positive number');
    }

    if (data.bonus_percentage !== undefined && data.bonus_percentage !== null) {
        if (data.bonus_percentage < 0 || data.bonus_percentage > 100) {
            errors.push('Bonus percentage must be between 0 and 100');
        }
    }

    if (data.image && !isValidUrl(data.image)) {
        errors.push('Image must be a valid URL');
    }

    return errors;
}

// Validate URL
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Get image URL with fallback
function getImageUrl(imageUrl, name) {
    if (imageUrl && isValidUrl(imageUrl)) {
        return imageUrl;
    }
    
    // Generate avatar based on name
    const seed = encodeURIComponent(name || 'default');
    return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}`;
}

// Export API instance
const api = new EmployeeAPI();

// Export utility functions for global use
window.api = api;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.showNotification = showNotification;
window.formatCurrency = formatCurrency;
window.formatPercentage = formatPercentage;
window.formatDate = formatDate;
window.formatRelativeTime = formatRelativeTime;
window.debounce = debounce;
window.validateEmployeeData = validateEmployeeData;
window.getImageUrl = getImageUrl;