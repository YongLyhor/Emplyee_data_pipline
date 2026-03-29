// Chart Management Module
class ChartManager {
    constructor() {
        this.charts = {};
        this.chartColors = {
            primary: '#0d6efd',
            secondary: '#6c757d',
            success: '#198754',
            danger: '#dc3545',
            warning: '#ffc107',
            info: '#0dcaf0',
            light: '#f8f9fa',
            dark: '#212529'
        };
        
        this.colorPalette = [
            '#0d6efd', '#198754', '#dc3545', '#ffc107', 
            '#0dcaf0', '#6f42c1', '#fd7e14', '#20c997'
        ];
    }

    // Initialize all charts
    async initializeCharts() {
        try {
            // Load data for charts
            const [employeeStats, logStats, employees] = await Promise.all([
                api.getEmployeeStats(),
                api.getLogStats(),
                api.getEmployees({ limit: 1000 })
            ]);

            // Initialize different types of charts
            this.initializeDepartmentChart(employees.employees);
            this.initializeSalaryDistributionChart(employees.employees);
            this.initializeSalaryTrendsChart(employees.employees);
            this.initializeDepartmentComparisonChart(employees.employees);

        } catch (error) {
            console.error('Failed to initialize charts:', error);
            showNotification('Failed to load chart data', 'warning');
        }
    }

    // Department salary overview chart
    initializeDepartmentChart(employees) {
        const ctx = document.getElementById('departmentChart');
        if (!ctx) return;

        // Process data by department
        const departmentData = this.processDepartmentData(employees);

        // Destroy existing chart if it exists
        if (this.charts.department) {
            this.charts.department.destroy();
        }

        this.charts.department = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: departmentData.labels,
                datasets: [
                    {
                        label: 'Average Salary',
                        data: departmentData.avgSalaries,
                        backgroundColor: this.chartColors.primary + '80',
                        borderColor: this.chartColors.primary,
                        borderWidth: 2,
                        borderRadius: 4,
                        borderSkipped: false,
                    },
                    {
                        label: 'Total Employees',
                        data: departmentData.employeeCounts,
                        type: 'line',
                        yAxisID: 'y1',
                        backgroundColor: this.chartColors.success + '20',
                        borderColor: this.chartColors.success,
                        borderWidth: 3,
                        tension: 0.4,
                        pointBackgroundColor: this.chartColors.success,
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Department Overview',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                if (context.dataset.label === 'Average Salary') {
                                    return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
                                }
                                return `${context.dataset.label}: ${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                weight: '500'
                            }
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Average Salary ($)'
                        },
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Number of Employees'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // Salary distribution pie chart
    initializeSalaryDistributionChart(employees) {
        const ctx = document.getElementById('salaryChart');
        if (!ctx) return;

        // Process salary range data
        const salaryRanges = this.processSalaryRanges(employees);

        // Destroy existing chart if it exists
        if (this.charts.salaryDistribution) {
            this.charts.salaryDistribution.destroy();
        }

        this.charts.salaryDistribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: salaryRanges.labels,
                datasets: [{
                    data: salaryRanges.counts,
                    backgroundColor: this.colorPalette.slice(0, salaryRanges.labels.length),
                    borderColor: '#fff',
                    borderWidth: 3,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Salary Distribution',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} employees (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // Salary trends line chart
    initializeSalaryTrendsChart(employees) {
        const ctx = document.getElementById('salaryTrendsChart');
        if (!ctx) return;

        // Process trend data (simulated for demo)
        const trendData = this.processTrendData(employees);

        // Destroy existing chart if it exists
        if (this.charts.salaryTrends) {
            this.charts.salaryTrends.destroy();
        }

        this.charts.salaryTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trendData.labels,
                datasets: [{
                    label: 'Average Salary Trend',
                    data: trendData.values,
                    borderColor: this.chartColors.primary,
                    backgroundColor: this.chartColors.primary + '20',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: this.chartColors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Salary Trends (Last 6 Months)',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Average: ${formatCurrency(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Salary ($)'
                        },
                        ticks: {
                            callback: function(value) {
                                return formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }

    // Department comparison radar chart
    initializeDepartmentComparisonChart(employees) {
        const ctx = document.getElementById('departmentComparisonChart');
        if (!ctx) return;

        // Process comparison data
        const comparisonData = this.processComparisonData(employees);

        // Destroy existing chart if it exists
        if (this.charts.departmentComparison) {
            this.charts.departmentComparison.destroy();
        }

        this.charts.departmentComparison = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Avg Salary', 'Team Size', 'Bonus Rate', 'Experience', 'Satisfaction'],
                datasets: comparisonData.datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Department Comparison',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            stepSize: 20
                        },
                        pointLabels: {
                            font: {
                                size: 12,
                                weight: '500'
                            }
                        }
                    }
                }
            }
        });
    }

    // Process department data
    processDepartmentData(employees) {
        const departments = {};
        
        employees.forEach(emp => {
            if (!departments[emp.department]) {
                departments[emp.department] = {
                    totalSalary: 0,
                    count: 0
                };
            }
            departments[emp.department].totalSalary += emp.final_salary || emp.salary || 0;
            departments[emp.department].count += 1;
        });

        const labels = Object.keys(departments);
        const avgSalaries = labels.map(dept => 
            departments[dept].totalSalary / departments[dept].count
        );
        const employeeCounts = labels.map(dept => departments[dept].count);

        return { labels, avgSalaries, employeeCounts };
    }

    // Process salary ranges
    processSalaryRanges(employees) {
        const ranges = {
            'Under $50K': 0,
            '$50K - $75K': 0,
            '$75K - $100K': 0,
            '$100K - $125K': 0,
            'Over $125K': 0
        };

        employees.forEach(emp => {
            const salary = emp.final_salary || emp.salary || 0;
            if (salary < 50000) ranges['Under $50K']++;
            else if (salary < 75000) ranges['$50K - $75K']++;
            else if (salary < 100000) ranges['$75K - $100K']++;
            else if (salary < 125000) ranges['$100K - $125K']++;
            else ranges['Over $125K']++;
        });

        return {
            labels: Object.keys(ranges),
            counts: Object.values(ranges)
        };
    }

    // Process trend data (simulated)
    processTrendData(employees) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const avgSalary = employees.reduce((sum, emp) => sum + (emp.final_salary || emp.salary || 0), 0) / employees.length;
        
        // Simulate trend with small variations
        const values = months.map((_, index) => {
            const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
            return avgSalary * (1 + variation);
        });

        return { labels: months, values };
    }

    // Process comparison data (simulated)
    processComparisonData(employees) {
        const departments = this.processDepartmentData(employees);
        const maxSalary = Math.max(...departments.avgSalaries);
        const maxCount = Math.max(...departments.employeeCounts);

        const datasets = departments.labels.slice(0, 4).map((dept, index) => {
            const deptIndex = departments.labels.indexOf(dept);
            const normalizedSalary = (departments.avgSalaries[deptIndex] / maxSalary) * 100;
            const normalizedSize = (departments.employeeCounts[deptIndex] / maxCount) * 100;
            
            return {
                label: dept,
                data: [
                    normalizedSalary,
                    normalizedSize,
                    Math.random() * 100, // Simulated bonus rate
                    Math.random() * 100, // Simulated experience
                    Math.random() * 100  // Simulated satisfaction
                ],
                backgroundColor: this.colorPalette[index] + '20',
                borderColor: this.colorPalette[index],
                borderWidth: 2,
                pointBackgroundColor: this.colorPalette[index],
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            };
        });

        return { datasets };
    }

    // Update charts when data changes
    async updateCharts() {
        await this.initializeCharts();
    }

    // Destroy all charts
    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Initialize chart manager
const chartManager = new ChartManager();

// Export for global use
window.chartManager = chartManager;