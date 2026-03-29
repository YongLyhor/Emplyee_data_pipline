# Employee Data Pipeline

A streamlined employee data management system with FastAPI backend and professional dashboard.

## 🚀 Features

- **FastAPI Backend**: RESTful API with SQLAlchemy ORM and Pydantic validation
- **MySQL Database**: Local MySQL database connection for data storage
- **Professional Dashboard**: Responsive web interface with Chart.js visualizations
- **Docker Deployment**: Simplified containerized solution for backend and frontend
- **Data Validation**: Comprehensive data quality checks and error handling

## 📋 Requirements

- Docker Desktop
- Docker Compose
- Local MySQL Server running on port 3306
- 4GB RAM (recommended)
- 2GB free disk space

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   FastAPI       │    │   Local MySQL   │
│   (Nginx)       │◄──►│   Backend       │◄──►│   Database      │
│   Port: 80      │    │   Port: 8000    │    │   Port: 3306    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### 1. Local MySQL Setup
Ensure MySQL is running on your local machine:
- Host: localhost
- Port: 3306 
- Username: root
- Password: 37937911
- Create database: `employee_data`

### 2. Clone and Navigate
```bash
cd "Employee Data Pipeline"
```

### 3. Start Services
MYSQL_PASSWORD=37937911

# FastAPI Configuration
DATABASE_URL=mysql+pymysql://employee_user:37937911@mysql:3306/employee_data

```bash
docker-compose up -d
```

### 4. Verify Deployment
Check service health:
```bash
docker-compose ps
```

Both services should show "Up" status.

## 🌐 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| **Dashboard** | http://localhost | Main employee management interface |
| **FastAPI Docs** | http://localhost:8000/docs | API documentation |

## 📊 Using the Dashboard

### Main Features
- **Dashboard**: Overview statistics and charts
- **Employees**: Full employee management with search and filters

### Employee Management
1. **Add Employee**: Click "Add Employee" button
2. **Edit Employee**: Click edit icon in employee row
3. **Delete Employee**: Click delete icon (with confirmation)
4. **Search**: Use search bar for name/department filtering
5. **Filter**: Use department dropdown and sorting options

### Data Visualization
- Department salary comparison
- Salary distribution charts
- Real-time data visualization
- Employee management interface

## 🗄️ Database Schema

```sql
-- Employees table
CREATE TABLE employees (
    employee_id INT PRIMARY KEY,
    name VARCHAR(100),
    department VARCHAR(50),
    salary FLOAT,
    bonus_percentage FLOAT,
    final_salary FLOAT,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Logs table
CREATE TABLE employee_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    total_records INT,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🚀 Services

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 80 | Dashboard UI |
| Backend API | 8000 | FastAPI Backend |
| Local MySQL | 3306 | Database |

## 📁 Project Structure

```
employee-data-pipeline/
├── backend/          # FastAPI application
├── frontend/         # Dashboard UI  
├── logs/            # Application logs
└── docker-compose.yml # Container orchestration
```

## 🛠️ Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development
```bash
cd frontend 
# Serve static files using any web server
```

## 📋 API Endpoints

- `GET /employees/` - List all employees
- `POST /employees/` - Create new employee
- `GET /employees/{id}` - Get employee by ID
- `PUT /employees/{id}` - Update employee
- `DELETE /employees/{id}` - Delete employee
- `GET /logs/` - Get processing logs

## 🎯 Data Processing

The system automatically:
1. Validates incoming data
2. Calculates final_salary = salary + (salary * bonus_percentage)
3. Logs all processing activities
4. Handles data quality issues
5. Stores data in local MySQL database

## 🔧 Configuration

Main configuration:
- Local MySQL database on port 3306
- Backend API on port 8000
- Frontend dashboard on port 80

## 📝 License

MIT License - Educational Project