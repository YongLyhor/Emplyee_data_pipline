// Employee Filters and Search Module
class EmployeeFilters {
    constructor() {
        this.currentFilters = {
            search: '',
            department: '',
            sortBy: 'employee_id',
            sortOrder: 'asc',
            page: 1,
            limit: 20
        };
        
        this.searchDebounced = debounce(this.performSearch.bind(this), 500);
        this.initializeFilters();
    }

    // Initialize filter controls
    initializeFilters() {
        this.initializeSearchInput();
        this.initializeDepartmentFilter();
        this.initializeSortControls();
        this.initializeFilterButton();
        this.loadDepartmentOptions();
    }

    // Initialize search input
    initializeSearchInput() {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilters.search = e.target.value.trim();
                this.currentFilters.page = 1; // Reset to first page
                this.searchDebounced();
            });

            // Add search icon and clear button
            this.enhanceSearchInput(searchInput);
        }
    }

    // Initialize department filter
    initializeDepartmentFilter() {
        const departmentFilter = document.getElementById('department-filter');
        if (departmentFilter) {
            departmentFilter.addEventListener('change', (e) => {
                this.currentFilters.department = e.target.value;
                this.currentFilters.page = 1;
                this.applyFilters();
            });
        }
    }

    // Initialize sort controls
    initializeSortControls() {
        const sortBy = document.getElementById('sort-by');
        const sortOrder = document.getElementById('sort-order');

        if (sortBy) {
            sortBy.addEventListener('change', (e) => {
                this.currentFilters.sortBy = e.target.value;
                this.currentFilters.page = 1;
                this.applyFilters();
            });
        }

        if (sortOrder) {
            sortOrder.addEventListener('change', (e) => {
                this.currentFilters.sortOrder = e.target.value;
                this.currentFilters.page = 1;
                this.applyFilters();
            });
        }
    }

    // Initialize filter apply button
    initializeFilterButton() {
        const applyButton = document.getElementById('apply-filters');
        if (applyButton) {
            applyButton.addEventListener('click', () => {
                this.applyFilters();
            });
        }
    }

    // Load department options
    async loadDepartmentOptions() {
        try {
            const response = await api.getDepartments();
            const departmentFilter = document.getElementById('department-filter');
            
            if (departmentFilter && response.departments) {
                // Clear existing options (except "All Departments")
                while (departmentFilter.children.length > 1) {
                    departmentFilter.removeChild(departmentFilter.lastChild);
                }

                // Add department options
                response.departments.forEach(department => {
                    const option = document.createElement('option');
                    option.value = department;
                    option.textContent = department;
                    departmentFilter.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Failed to load departments:', error);
        }
    }

    // Enhance search input with icons and functionality
    enhanceSearchInput(searchInput) {
        const wrapper = document.createElement('div');
        wrapper.className = 'position-relative';
        
        searchInput.parentNode.insertBefore(wrapper, searchInput);
        wrapper.appendChild(searchInput);

        // Add search icon
        const searchIcon = document.createElement('i');
        searchIcon.className = 'fas fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted';
        searchIcon.style.pointerEvents = 'none';
        wrapper.appendChild(searchIcon);

        // Add padding to input for icon
        searchInput.style.paddingLeft = '2.5rem';

        // Add clear button
        const clearButton = document.createElement('button');
        clearButton.className = 'btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2';
        clearButton.type = 'button';
        clearButton.innerHTML = '<i class="fas fa-times"></i>';
        clearButton.style.display = 'none';
        clearButton.addEventListener('click', () => {
            searchInput.value = '';
            this.currentFilters.search = '';
            this.currentFilters.page = 1;
            clearButton.style.display = 'none';
            this.performSearch();
        });
        wrapper.appendChild(clearButton);

        // Show/hide clear button
        searchInput.addEventListener('input', (e) => {
            clearButton.style.display = e.target.value ? 'block' : 'none';
        });
    }

    // Perform search
    async performSearch() {
        const employeeSection = document.getElementById('employees');
        if (employeeSection && employeeSection.classList.contains('active')) {
            await this.loadEmployees();
        }
    }

    // Apply all filters
    async applyFilters() {
        const employeeSection = document.getElementById('employees');
        if (employeeSection && employeeSection.classList.contains('active')) {
            await this.loadEmployees();
        }
    }

    // Load employees with current filters
    async loadEmployees() {
        try {
            const response = await api.getEmployees({
                skip: (this.currentFilters.page - 1) * this.currentFilters.limit,
                limit: this.currentFilters.limit,
                search: this.currentFilters.search,
                department: this.currentFilters.department,
                sort_by: this.currentFilters.sortBy,
                sort_order: this.currentFilters.sortOrder
            });

            this.displayEmployees(response.employees);
            this.updatePagination(response.total, response.page, response.per_page);
            this.updateFilterSummary(response.total);

        } catch (error) {
            console.error('Failed to load employees:', error);
            this.displayError('Failed to load employee data');
        }
    }

    // Display employees in table
    displayEmployees(employees) {
        const tableBody = document.getElementById('employee-table-body');
        if (!tableBody) return;

        if (employees.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="empty-state">
                            <i class="fas fa-users fa-3x mb-3 text-muted"></i>
                            <h5>No employees found</h5>
                            <p class="text-muted">Try adjusting your search or filters</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = employees.map(employee => `
            <tr data-employee-id="${employee.employee_id}">
                <td>
                    <img src="${getImageUrl(employee.image, employee.name)}" 
                         alt="${employee.name}" 
                         class="employee-photo"
                         onerror="this.src='https://api.dicebear.com/7.x/personas/svg?seed=default'">
                </td>
                <td><strong>${employee.employee_id}</strong></td>
                <td>
                    <div class="fw-bold">${employee.name}</div>
                </td>
                <td>
                    <span class="badge bg-primary">${employee.department}</span>
                </td>
                <td>${formatCurrency(employee.salary)}</td>
                <td>${formatPercentage(employee.bonus_percentage || 0)}</td>
                <td>
                    <strong class="text-success">${formatCurrency(employee.final_salary)}</strong>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" onclick="openEditModal(${employee.employee_id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-info" onclick="viewEmployee(${employee.employee_id})" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteEmployee(${employee.employee_id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Add hover effects
        this.addTableHoverEffects();
    }

    // Add table hover effects
    addTableHoverEffects() {
        const rows = document.querySelectorAll('#employee-table-body tr');
        rows.forEach(row => {
            row.addEventListener('mouseenter', () => {
                row.style.backgroundColor = 'rgba(13, 110, 253, 0.05)';
            });
            row.addEventListener('mouseleave', () => {
                row.style.backgroundColor = '';
            });
        });
    }

    // Update pagination
    updatePagination(total, currentPage, perPage) {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;

        const totalPages = Math.ceil(total / perPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';

        // Previous button
        if (currentPage > 1) {
            paginationHTML += `
                <li class="page-item">
                    <button class="page-link" onclick="filters.goToPage(${currentPage - 1})">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                </li>
            `;
        }

        // Page numbers
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);

        if (startPage > 1) {
            paginationHTML += `
                <li class="page-item">
                    <button class="page-link" onclick="filters.goToPage(1)">1</button>
                </li>
            `;
            if (startPage > 2) {
                paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }

        for (let page = startPage; page <= endPage; page++) {
            paginationHTML += `
                <li class="page-item ${page === currentPage ? 'active' : ''}">
                    <button class="page-link" onclick="filters.goToPage(${page})">${page}</button>
                </li>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
            paginationHTML += `
                <li class="page-item">
                    <button class="page-link" onclick="filters.goToPage(${totalPages})">${totalPages}</button>
                </li>
            `;
        }

        // Next button
        if (currentPage < totalPages) {
            paginationHTML += `
                <li class="page-item">
                    <button class="page-link" onclick="filters.goToPage(${currentPage + 1})">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </li>
            `;
        }

        pagination.innerHTML = paginationHTML;
    }

    // Go to specific page
    async goToPage(page) {
        this.currentFilters.page = page;
        await this.loadEmployees();
    }

    // Update filter summary
    updateFilterSummary(total) {
        let summary = `Showing ${total} employee${total !== 1 ? 's' : ''}`;
        
        if (this.currentFilters.search) {
            summary += ` matching "${this.currentFilters.search}"`;
        }
        
        if (this.currentFilters.department) {
            summary += ` in ${this.currentFilters.department}`;
        }

        // You could display this summary somewhere in the UI
        console.log(summary);
    }

    // Display error message
    displayError(message) {
        const tableBody = document.getElementById('employee-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <div class="empty-state">
                        <i class="fas fa-exclamation-circle fa-3x mb-3 text-danger"></i>
                        <h5 class="text-danger">Error Loading Data</h5>
                        <p class="text-muted">${message}</p>
                        <button class="btn btn-outline-primary" onclick="filters.loadEmployees()">
                            <i class="fas fa-refresh me-1"></i>Try Again
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Reset filters
    resetFilters() {
        this.currentFilters = {
            search: '',
            department: '',
            sortBy: 'employee_id',
            sortOrder: 'asc',
            page: 1,
            limit: 20
        };

        // Reset form controls
        const searchInput = document.getElementById('search-input');
        const departmentFilter = document.getElementById('department-filter');
        const sortBy = document.getElementById('sort-by');
        const sortOrder = document.getElementById('sort-order');

        if (searchInput) searchInput.value = '';
        if (departmentFilter) departmentFilter.value = '';
        if (sortBy) sortBy.value = 'employee_id';
        if (sortOrder) sortOrder.value = 'asc';

        // Hide clear button
        const clearButton = searchInput?.parentNode.querySelector('button');
        if (clearButton) clearButton.style.display = 'none';

        this.loadEmployees();
    }
}

// Initialize filters
const filters = new EmployeeFilters();

// Export for global use
window.filters = filters;