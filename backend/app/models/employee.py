from sqlalchemy import Column, Integer, String, Float, DateTime, func
from sqlalchemy.ext.declarative import declarative_base
from app.database import Base

class Employee(Base):
    """
    Employee model representing the employees table
    """
    __tablename__ = "employees"
    
    employee_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    department = Column(String(50), nullable=False, index=True)
    salary = Column(Float, nullable=False)
    bonus_percentage = Column(Float, default=0.0)
    final_salary = Column(Float)
    image = Column(String(255))
    created_at = Column(DateTime, default=func.current_timestamp())
    
    def __repr__(self):
        return f"<Employee(id={self.employee_id}, name='{self.name}', department='{self.department}')>"
    
    def calculate_final_salary(self):
        """
        Calculate final salary including bonus
        """
        if self.salary and self.bonus_percentage is not None:
            self.final_salary = self.salary + (self.salary * self.bonus_percentage / 100)
        else:
            self.final_salary = self.salary or 0.0
        return self.final_salary