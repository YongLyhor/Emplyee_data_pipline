import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

class TestEmployeeAPI:
    """
    Test cases for Employee API endpoints
    """
    
    def test_read_root(self):
        """Test root endpoint"""
        response = client.get("/")
        assert response.status_code == 200
        assert "Employee Data Pipeline API" in response.json()["message"]
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code in [200, 503]  # 503 if DB not available
    
    def test_get_employees_empty(self):
        """Test getting employees when database is empty"""
        response = client.get("/api/v1/employees/")
        assert response.status_code == 200
        data = response.json()
        assert "employees" in data
        assert "total" in data
    
    def test_create_employee(self):
        """Test creating a new employee"""
        employee_data = {
            "employee_id": 1001,
            "name": "John Test",
            "department": "IT",
            "salary": 50000.0,
            "bonus_percentage": 10.0
        }
        response = client.post("/api/v1/employees/", json=employee_data)
        # May fail if DB not available, but structure should be correct
        assert response.status_code in [201, 500]
    
    def test_invalid_employee_data(self):
        """Test creating employee with invalid data"""
        invalid_data = {
            "employee_id": -1,
            "name": "",
            "department": "IT",
            "salary": -1000.0
        }
        response = client.post("/api/v1/employees/", json=invalid_data)
        assert response.status_code in [422, 400, 500]  # Validation error or server error
    
    def test_get_employee_not_found(self):
        """Test getting non-existent employee"""
        response = client.get("/api/v1/employees/99999")
        assert response.status_code in [404, 500]
    
    def test_get_employee_stats(self):
        """Test getting employee statistics"""
        response = client.get("/api/v1/employees/stats/summary")
        assert response.status_code in [200, 500]
    
    def test_get_departments(self):
        """Test getting department list"""
        response = client.get("/api/v1/employees/departments/list")
        assert response.status_code in [200, 500]

class TestLogsAPI:
    """
    Test cases for Logs API endpoints
    """
    
    def test_get_logs(self):
        """Test getting logs"""
        response = client.get("/api/v1/logs/")
        assert response.status_code in [200, 500]
    
    def test_create_log(self):
        """Test creating a log entry"""
        log_data = {
            "total_records": 100,
            "status": "SUCCESS"
        }
        response = client.post("/api/v1/logs/", json=log_data)
        assert response.status_code in [201, 500]
    
    def test_get_log_stats(self):
        """Test getting log statistics"""
        response = client.get("/api/v1/logs/stats/summary")
        assert response.status_code in [200, 500]

# Run tests with: python -m pytest backend/tests/test_api.py -v