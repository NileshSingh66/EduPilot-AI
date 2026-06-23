from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.app.models import User, Student, Prediction, StudyPlan, ChatHistory
from backend.app.schemas import StudyPlanRequest, StudyPlanResponse, ChatRequest, ChatResponse
from backend.app.api import deps
from backend.app.services.llm import LLMService

router = APIRouter()

@router.post("/study-plan", response_model=StudyPlanResponse)
def create_study_plan(
    plan_in: StudyPlanRequest,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(
            status_code=400,
            detail="Student profile not found. Please create a profile before generating study plans."
        )
        
    student_data = {
        "previous_gpa": student.previous_gpa,
        "study_hours": student.study_hours,
        "attendance": student.attendance,
        "assignment_marks": student.assignment_marks,
        "project_score": student.project_score,
        "participation": student.participation
    }
    
    # Generate plan
    schedule_json = LLMService.generate_study_plan(
        student_data=student_data,
        target_gpa=plan_in.target_gpa,
        weak_subjects=plan_in.weak_subjects,
        hours_available=plan_in.hours_available
    )
    
    # Save plan
    db_plan = StudyPlan(
        student_id=student.id,
        target_gpa=plan_in.target_gpa,
        weak_subjects=plan_in.weak_subjects,
        hours_available=plan_in.hours_available,
        schedule=schedule_json
    )
    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    
    return db_plan

@router.get("/study-plan/latest", response_model=StudyPlanResponse)
def get_latest_study_plan(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=400, detail="Student profile not found.")
        
    plan = (
        db.query(StudyPlan)
        .filter(StudyPlan.student_id == student.id)
        .order_by(StudyPlan.created_at.desc())
        .first()
    )
    if not plan:
        raise HTTPException(status_code=404, detail="No study plan generated yet.")
    return plan

@router.post("/chat", response_model=ChatResponse)
def chat_with_tutor(
    chat_in: ChatRequest,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    
    # Defaults in case profile is missing
    student_data = {}
    prediction_history = []
    
    if student:
        student_data = {
            "previous_gpa": student.previous_gpa,
            "study_hours": student.study_hours,
            "attendance": student.attendance,
            "assignment_marks": student.assignment_marks,
            "project_score": student.project_score,
            "participation": student.participation,
            "internal_marks": student.internal_marks
        }
        # Get latest predictions
        predictions = (
            db.query(Prediction)
            .filter(Prediction.student_id == student.id)
            .order_by(Prediction.created_at.desc())
            .limit(3)
            .all()
        )
        prediction_history = [
            {"predicted_gpa": p.predicted_gpa, "risk_score": p.risk_score}
            for p in predictions
        ]
        
    # Get recent chat histories for context
    db_histories = (
        db.query(ChatHistory)
        .filter(ChatHistory.user_id == current_user.id)
        .order_by(ChatHistory.created_at.desc())
        .limit(10)
        .all()
    )
    # Reverse to keep chronological order
    chat_context = []
    for h in reversed(db_histories):
        chat_context.append({"role": "user", "content": h.message})
        chat_context.append({"role": "assistant", "content": h.response})
        
    # Get Tutor Response
    tutor_reply = LLMService.chat_tutor(
        user_message=chat_in.message,
        student_data=student_data,
        prediction_history=prediction_history,
        chat_context=chat_context
    )
    
    # Save chat record
    db_chat = ChatHistory(
        user_id=current_user.id,
        message=chat_in.message,
        response=tutor_reply
    )
    db.add(db_chat)
    db.commit()
    db.refresh(db_chat)
    
    return db_chat

@router.get("/chat/history", response_model=List[ChatResponse])
def get_chat_history(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    chats = (
        db.query(ChatHistory)
        .filter(ChatHistory.user_id == current_user.id)
        .order_by(ChatHistory.created_at.asc())
        .limit(50)
        .all()
    )
    return chats
