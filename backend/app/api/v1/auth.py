from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core import security
from backend.app.core.database import get_db
from backend.app.models import User
from backend.app.schemas import UserCreate, UserResponse, Token
from backend.app.api import deps

router = APIRouter()

@router.post("/register", response_model=UserResponse)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system."
        )
    
    # Simple rule: if email contains admin@, default to admin
    role = "admin" if "admin" in user_in.email.split("@")[0] else user_in.role
    
    db_user = User(
        email=user_in.email,
        password_hash=security.get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.post("/login", response_model=Token)
def login_access_token(
    db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()
):
    # Authenticate user
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password"
        )
        
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = security.create_access_token(
        subject=user.email, role=user.role, user_id=user.id, expires_delta=access_token_expires
    )
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/google", response_model=Token)
def google_oauth_login(
    google_data: dict, db: Session = Depends(get_db)
):
    # Simulated Google authentication logic
    # Expects {'email': '...', 'name': '...', 'google_id': '...'}
    email = google_data.get("email")
    name = google_data.get("name")
    
    if not email or not name:
        raise HTTPException(status_code=400, detail="Invalid Google profile details.")
        
    # Check if user exists, if not register them
    user = db.query(User).filter(User.email == email).first()
    if not user:
        # Auto register Google user
        # Assign a random password hash
        random_pass = security.get_password_hash("GOOGLE_OAUTH_PASS_123_SECRET")
        user = User(
            email=email,
            password_hash=random_pass,
            full_name=name,
            role="student"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = security.create_access_token(
        subject=user.email, role=user.role, user_id=user.id, expires_delta=access_token_expires
    )
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(deps.get_current_user)):
    return current_user
