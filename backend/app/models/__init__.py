# Models package
from app.database import Base

# Import model classes
from .employee import Employee
from .log import EmployeeLog

__all__ = ["Base", "Employee", "EmployeeLog"]