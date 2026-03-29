from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
import logging

from app.database import get_db
from app.models.log import EmployeeLog
from app.schemas.log import LogCreate, LogResponse, LogListResponse, LogStats

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/", response_model=LogListResponse)
def get_logs(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Number of records to return"),
    status_filter: Optional[str] = Query(None, description="Filter by status"),
    db: Session = Depends(get_db)
):
    """
    Retrieve processing logs with filtering and pagination
    """
    try:
        query = db.query(EmployeeLog)
        
        # Apply status filter
        if status_filter:
            query = query.filter(EmployeeLog.status == status_filter.strip())
        
        # Order by most recent first
        query = query.order_by(desc(EmployeeLog.created_at))
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        logs = query.offset(skip).limit(limit).all()
        
        return LogListResponse(logs=logs, total=total)
        
    except Exception as e:
        logger.error(f"Error retrieving logs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve logs")

@router.post("/", response_model=LogResponse, status_code=status.HTTP_201_CREATED)
def create_log(log: LogCreate, db: Session = Depends(get_db)):
    """
    Create a new log entry
    """
    try:
        db_log = EmployeeLog(**log.dict())
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        
        logger.info(f"Created log entry: {db_log.status} - {db_log.total_records} records")
        return db_log
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating log: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create log")

@router.get("/{log_id}", response_model=LogResponse)
def get_log(log_id: int, db: Session = Depends(get_db)):
    """
    Retrieve a specific log entry by ID
    """
    log = db.query(EmployeeLog).filter(EmployeeLog.log_id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    return log

@router.get("/stats/summary", response_model=LogStats)
def get_log_stats(db: Session = Depends(get_db)):
    """
    Get log statistics and summary information
    """
    try:
        # Overall statistics
        total_logs = db.query(func.count(EmployeeLog.log_id)).scalar() or 0
        
        successful_runs = db.query(func.count(EmployeeLog.log_id)).filter(
            EmployeeLog.status.in_(["SUCCESS", "COMPLETED", "FINISHED"])
        ).scalar() or 0
        
        failed_runs = db.query(func.count(EmployeeLog.log_id)).filter(
            EmployeeLog.status.in_(["FAILED", "ERROR", "FAILED_VALIDATION"])
        ).scalar() or 0
        
        # Last run
        last_log = db.query(EmployeeLog).order_by(desc(EmployeeLog.created_at)).first()
        last_run = last_log.created_at if last_log else None
        
        # Average records per run
        avg_records = db.query(func.avg(EmployeeLog.total_records)).scalar() or 0
        
        return LogStats(
            total_logs=total_logs,
            successful_runs=successful_runs,
            failed_runs=failed_runs,
            last_run=last_run,
            average_records_per_run=round(float(avg_records), 2)
        )
    except Exception as e:
        logger.error(f"Error retrieving log stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve log statistics")

@router.delete("/{log_id}")
def delete_log(log_id: int, db: Session = Depends(get_db)):
    """
    Delete a log entry
    """
    try:
        db_log = db.query(EmployeeLog).filter(EmployeeLog.log_id == log_id).first()
        if not db_log:
            raise HTTPException(status_code=404, detail="Log not found")
        
        db.delete(db_log)
        db.commit()
        
        logger.info(f"Deleted log entry: {log_id}")
        return {"message": f"Log entry {log_id} deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting log {log_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete log")