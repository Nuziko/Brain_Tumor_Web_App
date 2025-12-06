# Brain Tumor Detection Web Application

A comprehensive FastAPI-based web application designed for brain tumor detection and management. The application provides role-based access for patients and doctors, enabling secure submission and analysis of medical imaging data.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Project Architecture](#project-architecture)

## ✨ Features

- **User Authentication**: Secure login and registration system using JWT and bcrypt
- **Role-Based Access Control**: Separate interfaces for patients, doctors, and administrators
- **Patient Management**: Track patient information and medical history
- **Doctor Dashboard**: Monitor and analyze patient cases
- **Medical Imaging Upload**: Support for radiological image uploads and analysis
- **Symptom Tracking**: Recording of general and specific symptoms
- **Responsive UI**: HTML/CSS/JavaScript frontend with Jinja2 templating
- **API-First Design**: RESTful API for all operations
- **Database Integration**: SQLModel with SQLAlchemy for data persistence

## 📁 Project Structure

```
Projet3Dev/
├── App/
│   ├── main.py                 # FastAPI application entry point
│   ├── settings.py             # Configuration settings
│   ├── db/                     # Database configuration
│   ├── models/                 # SQLModel database models
│   │   ├── UserModel.py
│   │   ├── DoctorModel.py
│   │   ├── PatientModel.py
│   │   ├── RadioImageModel.py
│   │   └── SymptomModels.py
│   ├── schemas/                # Pydantic request/response schemas
│   ├── routes/                 # API route handlers
│   │   ├── authRoute.py
│   │   ├── dashbordRoute.py
│   │   ├── doctorRoute.py
│   │   └── patientRoute.py
│   ├── services/               # Business logic layer
│   ├── dependancies/           # Dependency injection
│   └── test/                   # Unit and integration tests
├── static/                     # Static files (CSS, JavaScript)
├── templates/                  # HTML templates
├── requirements.txt            # Python dependencies
├── Dockerfile                  # Docker configuration
└── README.md

```

## 🔧 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- PostgreSQL (recommended) or other SQLAlchemy-compatible database

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd Projet3Dev
   ```

2. **Create a virtual environment** (recommended)

   ```bash
   python -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**

   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**

   - Create a `.env` file in the project root with required settings
   - Update database connection string in `App/settings.py`

## 🚀 Running the Application

### Development Mode (with auto-reload)

```bash
uvicorn App.main:app --reload
```

### Production Mode

```bash
uvicorn App.main:app --host 0.0.0.0 --port 8000
```

### Using Docker

```bash
docker build -t brain-tumor-app .
docker run -p 8000:8000 brain-tumor-app
```

The application will be available at `http://localhost:8000`

## 📚 API Documentation

Once the application is running, access the interactive API documentation:

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

### Technology Stack

- **Framework**: FastAPI (Python web framework)
- **Database**: PostgreSQL with SQLModel/SQLAlchemy ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Frontend**: Jinja2 templates with HTML/CSS/JavaScript
- **Testing**: pytest
- **Async Support**: asyncpg for non-blocking database operations

### Key Components

1. **Models** (`App/models/`): Database schema definitions using SQLModel
2. **Schemas** (`App/schemas/`): Request/response validation using Pydantic
3. **Routes** (`App/routes/`): API endpoint definitions
4. **Services** (`App/services/`): Business logic implementation
5. **Dependencies** (`App/dependancies/`): Shared utilities and dependency injection
6. **Database** (`App/db/`): Database connection and configuration

## 🧪 Testing

Run the test suite:

```bash
pytest App/test/ -v
```

## 📝 Dependencies

Key Python packages (see `requirements.txt` for full list):

- fastapi: Web framework
- sqlmodel: ORM for database
- bcrypt: Password hashing
- python-jose: JWT token handling
- jinja2: Template engine
- uvicorn: ASGI server
- pytest: Testing framework

## 🐳 Docker Deployment

The project includes a `Dockerfile` for containerization. Build and run:

```bash
docker build -t brain-tumor-app .
docker run -p 8000:8000 brain-tumor-app
```
