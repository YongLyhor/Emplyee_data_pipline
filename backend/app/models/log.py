from sqlalchemy import Column, Integer, String, DateTime, func
from app.database import Base

class EmployeeLog(Base):
    """
    Employee log model representing the employee_logs table
    """
    __tablename__ = "employee_logs"
    
    log_id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    total_records = Column(Integer, nullable=False)
    status = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=func.current_timestamp())
    
    def __repr__(self):
        return f"<EmployeeLog(id={self.log_id}, records={self.total_records}, status='{self.status}')>"