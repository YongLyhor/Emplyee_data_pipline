from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
from app.core.config import settings

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain password against its hash
    """
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """
    Hash a plain password
    """
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Create a JWT access token
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """
    Verify and decode a JWT token
    """
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        return payload
    except JWTError:
        return None

class SecurityUtils:
    """
    Security utility functions
    """
    
    @staticmethod
    def sanitize_input(user_input: str) -> str:
        """
        Sanitize user input to prevent SQL injection
        """
        # Remove potentially dangerous characters
        dangerous_chars = ["'", '"', ";", "--", "/*", "*/", "xp_", "sp_"]
        sanitized = user_input
        
        for char in dangerous_chars:
            sanitized = sanitized.replace(char, "")
        
        return sanitized.strip()
    
    @staticmethod
    def validate_employee_id(employee_id: int) -> bool:
        """
        Validate employee ID format
        """
        return isinstance(employee_id, int) and employee_id > 0
    
    @staticmethod
    def validate_salary(salary: float) -> bool:
        """
        Validate salary amount
        """
        return isinstance(salary, (int, float)) and salary > 0
    
    @staticmethod
    def validate_bonus_percentage(bonus: float) -> bool:
        """
        Validate bonus percentage
        """
        return isinstance(bonus, (int, float)) and 0 <= bonus <= 100