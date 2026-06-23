from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.app.models import User, Student, Prediction
from backend.app.schemas import PredictionResponse
from backend.app.api import deps
# Import our ML pipeline
from ml.pipeline import EduPilotPipeline

router = APIRouter()
pipeline = EduPilotPipeline()

@router.post("/run", response_model=PredictionResponse)
def run_prediction(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    # Fetch student profile
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(
            status_code=400,
            detail="Academic profile not found. Please create a student profile before predicting."
        )
        
    # Convert student profile fields to features dict
    features = {
        "attendance": student.attendance,
        "study_hours": student.study_hours,
        "sleep_hours": student.sleep_hours,
        "participation": student.participation,
        "previous_gpa": student.previous_gpa,
        "internal_marks": student.internal_marks,
        "assignment_marks": student.assignment_marks,
        "project_score": student.project_score
    }
    
    try:
        # Run ML Pipeline
        prediction_results = pipeline.predict(features)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error executing machine learning pipeline: {str(e)}"
        )
        
    # Save prediction to DB
    db_prediction = Prediction(
        student_id=student.id,
        predicted_gpa=prediction_results["predicted_gpa"],
        pass_probability=prediction_results["pass_probability"],
        risk_score=prediction_results["risk_score"],
        confidence_score=prediction_results["confidence_score"],
        shap_explanation=prediction_results["shap_explanation"],
        model_version="xgboost-v1.0"
    )
    
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)
    
    return db_prediction

@router.get("/history", response_model=List[PredictionResponse])
def get_prediction_history(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        return []
        
    predictions = (
        db.query(Prediction)
        .filter(Prediction.student_id == student.id)
        .order_by(Prediction.created_at.desc())
        .limit(10)
        .all()
    )
    return predictions
