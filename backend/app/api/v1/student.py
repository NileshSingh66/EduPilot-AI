from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.models import Student, User
from backend.app.schemas import StudentCreate, StudentResponse
from backend.app.api import deps

router = APIRouter()

@router.get("/profile", response_model=StudentResponse)
def get_student_profile(
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student profile not found. Please create one."
        )
    return student

@router.post("/profile", response_model=StudentResponse)
def create_or_update_student_profile(
    student_in: StudentCreate,
    current_user: User = Depends(deps.get_current_user),
    db: Session = Depends(deps.get_db)
):
    student = db.query(Student).filter(Student.user_id == current_user.id).first()
    
    if student:
        # Update existing profile
        for field, value in student_in.model_dump().items():
            setattr(student, field, value)
    else:
        # Create new profile
        student = Student(
            user_id=current_user.id,
            **student_in.model_dump()
        )
        db.add(student)
        
    db.commit()
    db.refresh(student)
    return student
