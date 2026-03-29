from pydantic import BaseModel, validator, Field
from typing import Optional
from datetime import datetime

class EmployeeBase(BaseModel):
    """Base employee schema"""
    name: str = Field(..., min_length=1, max_length=100, description="Employee full name")
    department: str = Field(..., min_length=1, max_length=50, description="Department name")
    salary: float = Field(..., gt=0, description="Base salary (must be positive)")
    bonus_percentage: Optional[float] = Field(default=0.0, ge=0, le=100, description="Bonus percentage (0-100)")
    image: Optional[str] = Field(default=None, max_length=255, description="Employee image URL")

class EmployeeCreate(EmployeeBase):
    """Schema for creating a new employee"""
    employee_id: int = Field(..., gt=0, description="Unique employee ID")
    
    @validator('name')
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('Name cannot be empty')
        return v.strip().title()
    
    @validator('department')
    def validate_department(cls, v):
        if not v.strip():
            raise ValueError('Department cannot be empty')
        return v.strip().title()

class EmployeeUpdate(BaseModel):
    """Schema for updating an employee"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    department: Optional[str] = Field(None, min_length=1, max_length=50)
    salary: Optional[float] = Field(None, gt=0)
    bonus_percentage: Optional[float] = Field(None, ge=0, le=100)
    image: Optional[str] = Field(None, max_length=255)
    
    @validator('name')
    def validate_name(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Name cannot be empty')
        return v.strip().title() if v else v
    
    @validator('department')
    def validate_department(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Department cannot be empty')
        return v.strip().title() if v else v

class EmployeeResponse(EmployeeBase):
    """Schema for employee response"""
    employee_id: int
    final_salary: Optional[float]
    created_at: datetime
    
    class Config:
        from_attributes = True

class EmployeeListResponse(BaseModel):
    """Schema for employee list response"""
    employees: list[EmployeeResponse]
    total: int
    page: int
    per_page: int
    
class EmployeeStats(BaseModel):
    """Schema for employee statistics"""
    total_employees: int
    total_departments: int
    average_salary: float
    highest_salary: float
    lowest_salary: float