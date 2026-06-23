from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- AUTH SCHEMAS ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "student"  # "student" or "admin"

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None

# --- STUDENT SCHEMAS ---
class StudentBase(BaseModel):
    attendance: float = Field(..., ge=0.0, le=100.0)
    study_hours: float = Field(..., ge=0.0, le=168.0)
    sleep_hours: float = Field(..., ge=0.0, le=24.0)
    participation: float = Field(..., ge=0.0, le=100.0)
    previous_gpa: float = Field(..., ge=0.0, le=10.0)
    internal_marks: float = Field(..., ge=0.0, le=100.0)
    assignment_marks: float = Field(..., ge=0.0, le=100.0)
    project_score: float = Field(..., ge=0.0, le=100.0)

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: int
    user_id: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- PREDICTION SCHEMAS ---
class ShapExplanation(BaseModel):
    base_value: float
    predicted_value: float
    contributions: Dict[str, float]

class PredictionResponse(BaseModel):
    id: int
    student_id: int
    predicted_gpa: float
    pass_probability: float
    risk_score: float
    confidence_score: float
    shap_explanation: Optional[ShapExplanation] = None
    model_version: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- LLM PLANNER SCHEMAS ---
class StudyPlanRequest(BaseModel):
    target_gpa: float = Field(..., ge=0.0, le=10.0)
    weak_subjects: str
    hours_available: float = Field(..., ge=1.0, le=168.0)

class StudyPlanResponse(BaseModel):
    id: int
    student_id: int
    target_gpa: float
    weak_subjects: str
    hours_available: float
    schedule: Dict[str, Any]  # Store daily, weekly, monthly details
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- CHAT SCHEMAS ---
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    message: str
    response: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- ADMIN / MLOPS SCHEMAS ---
class ModelVersionResponse(BaseModel):
    id: int
    version: str
    rmse: float
    mae: float
    r2: float
    metrics: Dict[str, Any]
    file_path: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ExperimentResponse(BaseModel):
    id: int
    name: str
    run_id: str
    metrics: Dict[str, Any]
    params: Dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DashboardAnalytics(BaseModel):
    total_students: int
    average_gpa: float
    pass_rate: float
    at_risk_count: int
    gpa_distribution: List[Dict[str, Any]]
    risk_distribution: List[Dict[str, Any]]
    performance_trend: List[Dict[str, Any]]
