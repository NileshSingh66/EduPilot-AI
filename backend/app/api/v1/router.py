from fastapi import APIRouter
from backend.app.api.v1 import auth, student, predict, llm, admin

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(student.router, prefix="/student", tags=["Student Profile"])
api_router.include_router(predict.router, prefix="/predict", tags=["Student GPA Prediction"])
api_router.include_router(llm.router, prefix="/llm", tags=["LLM Coach & Tutor"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Dashboard"])
