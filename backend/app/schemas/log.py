from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class LogBase(BaseModel):
    """Base log schema"""
    total_records: int = Field(..., ge=0, description="Total number of records processed")
    status: str = Field(..., min_length=1, max_length=50, description="Processing status")

class LogCreate(LogBase):
    """Schema for creating a new log entry"""
    pass

class LogResponse(LogBase):
    """Schema for log response"""
    log_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class LogListResponse(BaseModel):
    """Schema for log list response"""
    logs: list[LogResponse]
    total: int

class LogStats(BaseModel):
    """Schema for log statistics"""
    total_logs: int
    successful_runs: int
    failed_runs: int
    last_run: Optional[datetime]
    average_records_per_run: float