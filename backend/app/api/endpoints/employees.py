from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc
from typing import List, Optional
import logging

from app.database import get_db
from app.models.employee import Employee
from app.schemas.employee import (
    EmployeeCreate, 
    EmployeeUpdate, 
    EmployeeResponse, 
    EmployeeListResponse,
    EmployeeStats
)

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/", response_model=EmployeeListResponse)
def get_employees(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Number of records to return"),
    search: Optional[str] = Query(None, description="Search by name or department"),
    department: Optional[str] = Query(None, description="Filter by department"),
    sort_by: Optional[str] = Query("employee_id", description="Sort by field"),
    sort_order: Optional[str] = Query("asc", description="Sort order (asc/desc)"),
    db: Session = Depends(get_db)
):
    """
    Retrieve employees with filtering, searching, and pagination
    """
    try:
        query = db.query(Employee)
        
        # Apply search filter
        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                (Employee.name.like(search_term)) |
                (Employee.department.like(search_term))
            )
        
        # Apply department filter
        if department:
            query = query.filter(Employee.department == department.strip())
        
        # Apply sorting
        if hasattr(Employee, sort_by):
            sort_column = getattr(Employee, sort_by)
            if sort_order.lower() == "desc":
                query = query.order_by(desc(sort_column))
            else:
                query = query.order_by(asc(sort_column))
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        employees = query.offset(skip).limit(limit).all()
        
        # Calculate final salary for each employee
        for employee in employees:
            if not employee.final_salary:
                employee.calculate_final_salary()
        
        return EmployeeListResponse(
            employees=employees,
            total=total,
            page=(skip // limit) + 1,
            per_page=limit
        )
    except Exception as e:
        logger.error(f"Error retrieving employees: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve employees")

@router.post("/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    """
    Create a new employee record
    """
    try:
        # Check if employee ID already exists
        existing = db.query(Employee).filter(Employee.employee_id == employee.employee_id).first()
        if existing:
            raise HTTPException(
                status_code=400, 
                detail=f"Employee with ID {employee.employee_id} already exists"
            )
        
        # Create new employee
        db_employee = Employee(**employee.dict())
        db_employee.calculate_final_salary()
        
        db.add(db_employee)
        db.commit()
        db.refresh(db_employee)
        
        logger.info(f"Created employee: {db_employee.name} (ID: {db_employee.employee_id})")
        return db_employee
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating employee: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create employee")

@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: int, db: Session = Depends(get_db)):
    """
    Retrieve a specific employee by ID
    """
    employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Ensure final salary is calculated
    if not employee.final_salary:
        employee.calculate_final_salary()
    
    return employee

@router.put("/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int, 
    employee_update: EmployeeUpdate, 
    db: Session = Depends(get_db)
):
    """
    Update an existing employee record
    """
    try:
        db_employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
        if not db_employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        # Update fields
        update_data = employee_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_employee, field, value)
        
        # Recalculate final salary
        db_employee.calculate_final_salary()
        
        db.commit()
        db.refresh(db_employee)
        
        logger.info(f"Updated employee: {db_employee.name} (ID: {employee_id})")
        return db_employee
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating employee {employee_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update employee")

@router.delete("/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    """
    Delete an employee record
    """
    try:
        db_employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
        if not db_employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        employee_name = db_employee.name
        db.delete(db_employee)
        db.commit()
        
        logger.info(f"Deleted employee: {employee_name} (ID: {employee_id})")
        return {"message": f"Employee {employee_name} deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting employee {employee_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete employee")

@router.get("/stats/summary", response_model=EmployeeStats)
def get_employee_stats(db: Session = Depends(get_db)):
    """
    Get employee statistics and summary information
    """
    try:
        stats = db.query(
            func.count(Employee.employee_id).label('total_employees'),
            func.count(func.distinct(Employee.department)).label('total_departments'),
            func.avg(Employee.final_salary).label('average_salary'),
            func.max(Employee.final_salary).label('highest_salary'),
            func.min(Employee.final_salary).label('lowest_salary')
        ).first()
        
        return EmployeeStats(
            total_employees=stats.total_employees or 0,
            total_departments=stats.total_departments or 0,
            average_salary=round(float(stats.average_salary or 0), 2),
            highest_salary=float(stats.highest_salary or 0),
            lowest_salary=float(stats.lowest_salary or 0)
        )
    except Exception as e:
        logger.error(f"Error retrieving employee stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve statistics")

@router.get("/departments/list")
def get_departments(db: Session = Depends(get_db)):
    """
    Get list of all unique departments
    """
    try:
        departments = db.query(Employee.department).distinct().all()
        return {"departments": [dept[0] for dept in departments]}
    except Exception as e:
        logger.error(f"Error retrieving departments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve departments")