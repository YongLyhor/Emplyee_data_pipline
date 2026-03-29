// Main Application Entry Point
(function() {
    'use strict';

    // Application configuration
    const AppConfig = {
        version: '1.0.0',
        debug: true,
        apiUrl: '/api/v1',
        refreshInterval: 30000, // 30 seconds
        theme: 'light'
    };

    // Application state
    const AppState = {
        isInitialized: false,
        currentUser: null,
        theme: localStorage.getItem('theme') || 'light',
        sidebarCollapsed: localStorage.getItem('sidebarCollapsed') === 'true'
    };

    // Main application class
    class EmployeeApp {
        constructor() {
            this.config = AppConfig;
            this.state = AppState;
            this.refreshTimer = null;
            
            this.init();
        }

        async init() {
            try {
                console.log(`🚀 Initializing Employee Dashboard v${this.config.version}`);
                
                // Wait for DOM
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', () => this.init());
                    return;
                }

                // Initialize theme
                this.initTheme();
                
                // Initialize error handlers
                this.initErrorHandlers();
                
                // Check API connectivity
                await this.checkAPIConnectivity();
                
                // Initialize components in order
                await this.initializeComponents();
                
                // Setup auto-refresh
                this.setupAutoRefresh();
                
                // Setup keyboard shortcuts
                this.setupKeyboardShortcuts();
                
                // Setup responsive handlers
                this.setupResponsiveHandlers();
                
                this.state.isInitialized = true;
                console.log('✅ Application initialized successfully');
                
                // Show welcome message
                this.showWelcomeMessage();
                
            } catch (error) {
                console.error('❌ Failed to initialize application:', error);
                this.showCriticalError(error);
            }
        }

        // Initialize theme
        initTheme() {
            document.documentElement.setAttribute('data-theme', this.state.theme);
            
            const themeToggle = document.getElementById('theme-toggle');
            if (themeToggle) {
                themeToggle.addEventListener('click', this.toggleTheme.bind(this));
                this.updateThemeIcon();
            }

            // Apply sidebar state
            if (this.state.sidebarCollapsed) {
                const sidebar = document.getElementById('sidebar');
                const mainContent = document.getElementById('main-content');
                if (sidebar && mainContent) {
                    sidebar.classList.add('collapsed');
                    mainContent.classList.add('expanded');
                }
            }
        }

        // Toggle theme
        toggleTheme() {
            this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
            localStorage.setItem('theme', this.state.theme);
            document.documentElement.setAttribute('data-theme', this.state.theme);
            this.updateThemeIcon();
            
            showNotification(`Switched to ${this.state.theme} theme`, 'info');
        }

        // Update theme icon
        updateThemeIcon() {
            const icon = document.querySelector('#theme-toggle i');
            if (icon) {
                icon.className = this.state.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
            }
        }

        // Initialize error handlers
        initErrorHandlers() {
            // Global error handler
            window.addEventListener('error', (event) => {
                console.error('Global error:', event.error);
                if (this.config.debug) {
                    showNotification(`Error: ${event.error.message}`, 'error');
                }
            });

            // Promise rejection handler
            window.addEventListener('unhandledrejection', (event) => {
                console.error('Unhandled promise rejection:', event.reason);
                if (this.config.debug) {
                    showNotification(`Promise rejected: ${event.reason}`, 'error');
                }
            });

            // Network error handler
            window.addEventListener('online', () => {
                showNotification('Connection restored', 'success');
                dashboard.refresh();
            });

            window.addEventListener('offline', () => {
                showNotification('Connection lost', 'warning');
            });
        }

        // Check API connectivity
        async checkAPIConnectivity() {
            const maxRetries = 3;
            let retries = 0;

            while (retries < maxRetries) {
                try {
                    const isHealthy = await api.healthCheck();
                    if (isHealthy) {
                        console.log('✅ API connectivity confirmed');
                        return;
                    }
                    throw new Error('API health check failed');
                } catch (error) {
                    retries++;
                    console.warn(`⚠️ API connectivity check failed (attempt ${retries}/${maxRetries}):`, error);
                    
                    if (retries === maxRetries) {
                        showNotification('Unable to connect to backend service', 'warning');
                    } else {
                        await this.delay(1000 * retries); // Exponential backoff
                    }
                }
            }
        }

        // Initialize components
        async initializeComponents() {
            const components = [
                { name: 'Dashboard', init: () => dashboard.initialize() },
                { name: 'Filters', init: () => filters.loadEmployees() },
                { name: 'Charts', init: () => chartManager.initializeCharts() }
            ];

            for (const component of components) {
                try {
                    console.log(`Initializing ${component.name}...`);
                    await component.init();
                    console.log(`✅ ${component.name} initialized`);
                } catch (error) {
                    console.error(`❌ Failed to initialize ${component.name}:`, error);
                    showNotification(`Failed to initialize ${component.name}`, 'warning');
                }
            }
        }

        // Setup auto-refresh
        setupAutoRefresh() {
            if (this.refreshTimer) {
                clearInterval(this.refreshTimer);
            }

            this.refreshTimer = setInterval(async () => {
                if (document.visibilityState === 'visible' && this.state.isInitialized) {
                    try {
                        await this.performAutoRefresh();
                    } catch (error) {
                        console.error('Auto-refresh failed:', error);
                    }
                }
            }, this.config.refreshInterval);

            console.log(`⏱️ Auto-refresh enabled (${this.config.refreshInterval / 1000}s interval)`);
        }

        // Perform auto-refresh
        async performAutoRefresh() {
            if (dashboard.currentSection === 'dashboard') {
                await dashboard.loadDashboardData();
            } else if (dashboard.currentSection === 'employees') {
                await filters.loadEmployees();
            } else if (dashboard.currentSection === 'logs') {
                await dashboard.loadLogs();
            }
        }

        // Setup keyboard shortcuts
        setupKeyboardShortcuts() {
            document.addEventListener('keydown', (event) => {
                // Ctrl/Cmd + R: Refresh
                if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
                    event.preventDefault();
                    dashboard.refresh();
                }

                // Ctrl/Cmd + N: New employee
                if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
                    event.preventDefault();
                    openAddModal();
                }

                // Escape: Close modals
                if (event.key === 'Escape') {
                    const modals = document.querySelectorAll('.modal.show');
                    modals.forEach(modal => {
                        const bsModal = bootstrap.Modal.getInstance(modal);
                        if (bsModal) bsModal.hide();
                    });
                }

                // Alt + 1,2,3: Switch sections
                if (event.altKey && event.key >= '1' && event.key <= '3') {
                    event.preventDefault();
                    const sections = ['dashboard', 'employees', 'logs'];
                    const index = parseInt(event.key) - 1;
                    if (sections[index]) {
                        dashboard.showSection(sections[index]);
                    }
                }

                // Ctrl/Cmd + F: Focus search
                if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
                    const searchInput = document.getElementById('search-input');
                    if (searchInput && dashboard.currentSection === 'employees') {
                        event.preventDefault();
                        searchInput.focus();
                    }
                }
            });

            console.log('⌨️ Keyboard shortcuts enabled');
        }

        // Setup responsive handlers
        setupResponsiveHandlers() {
            const mediaQuery = window.matchMedia('(max-width: 768px)');
            
            const handleResponsive = (e) => {
                const sidebar = document.getElementById('sidebar');
                const mainContent = document.getElementById('main-content');
                
                if (e.matches) {
                    // Mobile view
                    if (sidebar && mainContent) {
                        sidebar.classList.add('mobile');
                        mainContent.classList.add('mobile');
                    }
                } else {
                    // Desktop view
                    if (sidebar && mainContent) {
                        sidebar.classList.remove('mobile', 'mobile-open');
                        mainContent.classList.remove('mobile');
                    }
                }
            };

            mediaQuery.addEventListener('change', handleResponsive);
            handleResponsive(mediaQuery);

            console.log('📱 Responsive handlers enabled');
        }

        // Show welcome message
        showWelcomeMessage() {
            setTimeout(() => {
                showNotification('Welcome to Employee Dashboard', 'success');
            }, 1000);
        }

        // Show critical error
        showCriticalError(error) {
            const errorHTML = `
                <div class="critical-error">
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6">
                                <div class="alert alert-danger text-center">
                                    <i class="fas fa-exclamation-triangle fa-3x mb-3"></i>
                                    <h4>Application Error</h4>
                                    <p>The application failed to initialize properly.</p>
                                    <p class="small">${error.message}</p>
                                    <button class="btn btn-danger" onclick="location.reload()">
                                        <i class="fas fa-refresh me-1"></i>Reload Application
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.innerHTML = errorHTML;
        }

        // Utility: Delay function
        delay(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        // Cleanup
        destroy() {
            if (this.refreshTimer) {
                clearInterval(this.refreshTimer);
            }
            
            if (window.chartManager) {
                window.chartManager.destroyAllCharts();
            }
            
            this.state.isInitialized = false;
            console.log('🧹 Application cleaned up');
        }
    }

    // Initialize application
    const app = new EmployeeApp();

    // Export for debugging
    window.app = app;

    // Handle page unload
    window.addEventListener('beforeunload', () => {
        app.destroy();
    });

    // Console styling
    if (AppConfig.debug) {
        console.log(
            '%c🏢 Employee Dashboard %cv' + AppConfig.version,
            'color: #0d6efd; font-weight: bold; font-size: 16px;',
            'color: #6c757d; font-size: 12px;'
        );
        console.log('%cDebug mode enabled', 'color: #ffc107; font-weight: bold;');
    }

})();