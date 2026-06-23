import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.core.database import Base, get_db
from backend.app.main import app

# 1. Setup in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    # Create tables
    Base.metadata.create_all(bind=engine)
    yield
    # Drop tables
    Base.metadata.drop_all(bind=engine)

# Dependency override
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

# 2. Authentication Tests
def test_auth_register_student():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "student@edupilot.ai",
            "full_name": "Test Student",
            "password": "password123",
            "role": "student"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "student@edupilot.ai"
    assert data["role"] == "student"
    assert "id" in data

def test_auth_register_admin():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "admin@edupilot.ai",
            "full_name": "Test Admin",
            "password": "password123",
            "role": "admin"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["role"] == "admin"

def test_auth_login():
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "student@edupilot.ai", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "student@edupilot.ai"

# 3. Student Profile & Prediction Tests
@pytest.fixture
def student_token():
    # Login and get token
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "student@edupilot.ai", "password": "password123"}
    )
    return response.json()["access_token"]

@pytest.fixture
def admin_token():
    # Login and get token
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "admin@edupilot.ai", "password": "password123"}
    )
    return response.json()["access_token"]

def test_student_profile_flow(student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    
    # Get profile (initially empty or 404 since none exists yet)
    response = client.get("/api/v1/student/profile", headers=headers)
    assert response.status_code == 404
    
    # Create profile
    student_payload = {
        "attendance": 85.0,
        "study_hours": 15.0,
        "sleep_hours": 7.0,
        "participation": 80.0,
        "previous_gpa": 8.0,
        "internal_marks": 75.0,
        "assignment_marks": 82.0,
        "project_score": 88.0
    }
    response = client.post("/api/v1/student/profile", json=student_payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["attendance"] == 85.0
    assert data["study_hours"] == 15.0
    
    # Get profile again (should succeed)
    response = client.get("/api/v1/student/profile", headers=headers)
    assert response.status_code == 200
    assert response.json()["previous_gpa"] == 8.0

def test_prediction_inference_flow(student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    
    # Run prediction
    response = client.post("/api/v1/predict/run", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "predicted_gpa" in data
    assert "pass_probability" in data
    assert "risk_score" in data
    assert "shap_explanation" in data
    assert data["predicted_gpa"] > 0.0
    
    # Get prediction history
    response = client.get("/api/v1/predict/history", headers=headers)
    assert response.status_code == 200
    history = response.json()
    assert len(history) >= 1
    assert history[0]["predicted_gpa"] == data["predicted_gpa"]

# 4. LLM Endpoints Tests
def test_llm_planner_flow(student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    
    plan_payload = {
        "target_gpa": 9.0,
        "weak_subjects": "DSA, Database Management",
        "hours_available": 25.0
    }
    response = client.post("/api/v1/llm/study-plan", json=plan_payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["target_gpa"] == 9.0
    assert "daily_routine" in data["schedule"]
    assert "weekly_plan" in data["schedule"]

def test_llm_chat_tutor_flow(student_token):
    headers = {"Authorization": f"Bearer {student_token}"}
    
    chat_payload = {"message": "How can I improve my DSA score?"}
    response = client.post("/api/v1/llm/chat", json=chat_payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    assert len(data["response"]) > 0

# 5. Admin Endpoints Tests
def test_admin_analytics_flow(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    
    response = client.get("/api/v1/admin/analytics", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_students"] >= 1
    assert data["average_gpa"] > 0
    assert len(data["gpa_distribution"]) > 0
