import csv
import io
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any

from backend.app.models import User, Student, Prediction, ModelVersion, Experiment
from backend.app.schemas import ModelVersionResponse, ExperimentResponse, DashboardAnalytics
from backend.app.api import deps
from backend.app.core.security import get_password_hash
from ml.scripts.train import train_pipeline

router = APIRouter()

@router.post("/upload-csv")
def upload_student_csv(
    file: UploadFile = File(...),
    current_admin: User = Depends(deps.get_current_admin),
    db: Session = Depends(deps.get_db)
):
    """
    Accepts CSV file with columns:
    email, full_name, attendance, study_hours, sleep_hours, participation, previous_gpa, internal_marks, assignment_marks, project_score
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
        
    try:
        contents = file.file.read().decode("utf-8")
        csv_reader = csv.DictReader(io.StringIO(contents))
        
        added_count = 0
        for row in csv_reader:
            # Clean and validate row
            email = row.get("email")
            full_name = row.get("full_name")
            if not email or not full_name:
                continue
                
            # Create user if not exists
            user = db.query(User).filter(User.email == email).first()
            if not user:
                user = User(
                    email=email,
                    full_name=full_name,
                    password_hash=get_password_hash("student123"), # Default password
                    role="student"
                )
                db.add(user)
                db.flush() # Populate user.id
                
            # Create/update student features
            student = db.query(Student).filter(Student.user_id == user.id).first()
            student_data = {
                "attendance": float(row.get("attendance", 80.0)),
                "study_hours": float(row.get("study_hours", 10.0)),
                "sleep_hours": float(row.get("sleep_hours", 7.0)),
                "participation": float(row.get("participation", 75.0)),
                "previous_gpa": float(row.get("previous_gpa", 7.0)),
                "internal_marks": float(row.get("internal_marks", 70.0)),
                "assignment_marks": float(row.get("assignment_marks", 75.0)),
                "project_score": float(row.get("project_score", 75.0))
            }
            
            if student:
                for k, v in student_data.items():
                    setattr(student, k, v)
            else:
                student = Student(user_id=user.id, **student_data)
                db.add(student)
                
            added_count += 1
            
        db.commit()
        return {"status": "success", "message": f"Successfully processed {added_count} student records."}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to process CSV file: {str(e)}")

@router.post("/retrain", response_model=ModelVersionResponse)
def retrain_model(
    current_admin: User = Depends(deps.get_current_admin),
    db: Session = Depends(deps.get_db)
):
    try:
        # Run ML training
        metrics = train_pipeline()
        
        # Save model version to DB
        version_num = f"xgboost-v{db.query(ModelVersion).count() + 1}.0"
        
        # Deactivate previous active versions
        db.query(ModelVersion).filter(ModelVersion.status == "active").update({"status": "deprecated"})
        
        db_version = ModelVersion(
            version=version_num,
            rmse=metrics["gpa_rmse"],
            mae=metrics["gpa_mae"],
            r2=metrics["gpa_r2"],
            metrics=metrics,
            file_path="ml/models/",
            status="active"
        )
        db.add(db_version)
        
        # Save run details in experiments table
        db_experiment = Experiment(
            name=f"XGBoost Retraining {version_num}",
            run_id=f"run_{int(func.now().label('t').compile().bind.dialect.type_compiler.process(func.now()))}", # basic local run_id
            metrics=metrics,
            params={
                "n_estimators": 100,
                "max_depth": 5,
                "learning_rate": 0.1
            }
        )
        db.add(db_experiment)
        
        db.commit()
        db.refresh(db_version)
        return db_version
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to retrain models: {str(e)}")

@router.get("/analytics", response_model=DashboardAnalytics)
def get_admin_analytics(
    current_admin: User = Depends(deps.get_current_admin),
    db: Session = Depends(deps.get_db)
):
    # Total students
    total_students = db.query(Student).count()
    if total_students == 0:
        return {
            "total_students": 0,
            "average_gpa": 0.0,
            "pass_rate": 0.0,
            "at_risk_count": 0,
            "gpa_distribution": [],
            "risk_distribution": [],
            "performance_trend": []
        }
        
    # Query latest prediction for each student
    # For SQLite compatibility, query predictions and group in python
    subquery = db.query(
        Prediction.student_id, 
        func.max(Prediction.created_at).label("max_date")
    ).group_by(Prediction.student_id).subquery()
    
    latest_preds = db.query(Prediction).join(
        subquery, 
        (Prediction.student_id == subquery.c.student_id) & (Prediction.created_at == subquery.c.max_date)
    ).all()
    
    pred_count = len(latest_preds)
    avg_gpa = sum(p.predicted_gpa for p in latest_preds) / pred_count if pred_count > 0 else 7.0
    
    # Pass rate: pass probability >= 0.5
    pass_count = sum(1 for p in latest_preds if p.pass_probability >= 0.5)
    pass_rate = pass_count / pred_count if pred_count > 0 else 0.8
    
    # At risk count: risk_score >= 50
    at_risk_count = sum(1 for p in latest_preds if p.risk_score >= 50.0)
    
    # GPA Distribution bins
    bins = {"<5.0": 0, "5.0-6.5": 0, "6.5-8.0": 0, "8.0-9.0": 0, "9.0-10.0": 0}
    for p in latest_preds:
        val = p.predicted_gpa
        if val < 5.0:
            bins["<5.0"] += 1
        elif val < 6.5:
            bins["5.0-6.5"] += 1
        elif val < 8.0:
            bins["6.5-8.0"] += 1
        elif val < 9.0:
            bins["8.0-9.0"] += 1
        else:
            bins["9.0-10.0"] += 1
            
    gpa_dist = [{"range": k, "count": v} for k, v in bins.items()]
    
    # Risk Distribution
    risk_bins = {"Low Risk (<30)": 0, "Medium Risk (30-60)": 0, "High Risk (>60)": 0}
    for p in latest_preds:
        val = p.risk_score
        if val < 30.0:
            risk_bins["Low Risk (<30)"] += 1
        elif val < 60.0:
            risk_bins["Medium Risk (30-60)"] += 1
        else:
            risk_bins["High Risk (>60)"] += 1
            
    risk_dist = [{"risk_level": k, "count": v} for k, v in risk_bins.items()]
    
    # Performance Trend (mocked historical weekly average target or based on prediction times)
    performance_trend = [
        {"week": "Week 1", "avg_gpa": round(avg_gpa - 0.2, 2)},
        {"week": "Week 2", "avg_gpa": round(avg_gpa - 0.1, 2)},
        {"week": "Week 3", "avg_gpa": round(avg_gpa, 2)}
    ]
    
    return {
        "total_students": total_students,
        "average_gpa": round(avg_gpa, 2),
        "pass_rate": round(pass_rate, 4),
        "at_risk_count": at_risk_count,
        "gpa_distribution": gpa_dist,
        "risk_distribution": risk_dist,
        "performance_trend": performance_trend
    }

@router.get("/experiments", response_model=List[ExperimentResponse])
def get_ml_experiments(
    current_admin: User = Depends(deps.get_current_admin),
    db: Session = Depends(deps.get_db)
):
    experiments = db.query(Experiment).order_by(Experiment.created_at.desc()).limit(20).all()
    return experiments
