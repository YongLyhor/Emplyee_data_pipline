from typing import Dict, Any, List, Optional
import logging
import json
from datetime import datetime
import pandas as pd

logger = logging.getLogger(__name__)

class DataProcessor:
    """
    Helper class for data processing operations
    """
    
    @staticmethod
    def calculate_final_salary(salary: float, bonus_percentage: float) -> float:
        """
        Calculate final salary including bonus
        """
        if not salary or bonus_percentage is None:
            return salary or 0.0
        return salary + (salary * bonus_percentage / 100)
    
    @staticmethod
    def validate_employee_data(data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate and clean employee data
        """
        errors = []
        cleaned_data = data.copy()
        
        # Validate required fields
        required_fields = ['employee_id', 'name', 'department', 'salary']
        for field in required_fields:
            if field not in data or not data[field]:
                errors.append(f"Missing required field: {field}")
        
        # Validate employee_id
        if 'employee_id' in data:
            try:
                cleaned_data['employee_id'] = int(data['employee_id'])
                if cleaned_data['employee_id'] <= 0:
                    errors.append("Employee ID must be positive")
            except (ValueError, TypeError):
                errors.append("Employee ID must be a valid integer")
        
        # Validate salary
        if 'salary' in data:
            try:
                cleaned_data['salary'] = float(data['salary'])
                if cleaned_data['salary'] <= 0:
                    errors.append("Salary must be positive")
            except (ValueError, TypeError):
                errors.append("Salary must be a valid number")
        
        # Validate bonus percentage
        if 'bonus_percentage' in data and data['bonus_percentage'] is not None:
            try:
                cleaned_data['bonus_percentage'] = float(data['bonus_percentage'])
                if not (0 <= cleaned_data['bonus_percentage'] <= 100):
                    errors.append("Bonus percentage must be between 0 and 100")
            except (ValueError, TypeError):
                errors.append("Bonus percentage must be a valid number")
        
        # Clean string fields
        for field in ['name', 'department']:
            if field in cleaned_data and cleaned_data[field]:
                cleaned_data[field] = str(cleaned_data[field]).strip().title()
        
        if errors:
            raise ValueError(f"Data validation errors: {', '.join(errors)}")
        
        return cleaned_data

class ResponseFormatter:
    """
    Helper class for formatting API responses
    """
    
    @staticmethod
    def success_response(data: Any, message: str = "Success") -> Dict[str, Any]:
        """
        Format successful response
        """
        return {
            "success": True,
            "message": message,
            "data": data,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def error_response(message: str, details: Optional[str] = None) -> Dict[str, Any]:
        """
        Format error response
        """
        response = {
            "success": False,
            "message": message,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        if details:
            response["details"] = details
        
        return response
    
    @staticmethod
    def paginated_response(
        data: List[Any], 
        total: int, 
        page: int, 
        per_page: int
    ) -> Dict[str, Any]:
        """
        Format paginated response
        """
        return {
            "success": True,
            "data": data,
            "pagination": {
                "total": total,
                "page": page,
                "per_page": per_page,
                "pages": (total + per_page - 1) // per_page,
                "has_next": page * per_page < total,
                "has_prev": page > 1
            },
            "timestamp": datetime.utcnow().isoformat()
        }

class FileProcessor:
    """
    Helper class for file processing operations
    """
    
    @staticmethod
    def read_csv_file(file_path: str) -> pd.DataFrame:
        """
        Read CSV file with error handling
        """
        try:
            df = pd.read_csv(file_path)
            logger.info(f"Successfully read {len(df)} records from {file_path}")
            return df
        except Exception as e:
            logger.error(f"Error reading CSV file {file_path}: {str(e)}")
            raise
    
    @staticmethod
    def validate_csv_columns(df: pd.DataFrame, required_columns: List[str]) -> bool:
        """
        Validate CSV file has required columns
        """
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise ValueError(f"Missing required columns: {', '.join(missing_columns)}")
        return True
    
    @staticmethod
    def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
        """
        Clean DataFrame by removing nulls and duplicates
        """
        # Remove rows with null values in critical fields
        critical_fields = ['employee_id', 'name', 'department', 'salary']
        df_clean = df.dropna(subset=[col for col in critical_fields if col in df.columns])
        
        # Remove duplicate employee IDs
        if 'employee_id' in df.columns:
            df_clean = df_clean.drop_duplicates(subset=['employee_id'], keep='first')
        
        # Fill null bonus_percentage with 0
        if 'bonus_percentage' in df.columns:
            df_clean['bonus_percentage'] = df_clean['bonus_percentage'].fillna(0)
        
        logger.info(f"Cleaned DataFrame: {len(df)} -> {len(df_clean)} records")
        return df_clean

class LoggingHelper:
    """
    Helper class for logging operations
    """
    
    @staticmethod
    def log_api_call(endpoint: str, method: str, user_id: Optional[str] = None):
        """
        Log API call information
        """
        logger.info(f"API Call: {method} {endpoint} - User: {user_id or 'Anonymous'}")
    
    @staticmethod
    def log_database_operation(operation: str, table: str, record_id: Optional[int] = None):
        """
        Log database operation
        """
        logger.info(f"DB Operation: {operation} on {table} - ID: {record_id or 'N/A'}")
    
    @staticmethod
    def log_error(error: Exception, context: str):
        """
        Log error with context
        """
        logger.error(f"Error in {context}: {str(error)}", exc_info=True)