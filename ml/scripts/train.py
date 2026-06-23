import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, accuracy_score, f1_score, precision_score, recall_score
from xgboost import XGBRegressor, XGBClassifier

# Try to import mlflow
try:
    import mlflow
    import mlflow.xgboost
    MLFLOW_AVAILABLE = True
except ImportError:
    MLFLOW_AVAILABLE = False

try:
    from generate_data import generate_student_dataset
except ImportError:
    from ml.scripts.generate_data import generate_student_dataset

def train_pipeline(data_path="ml/data/student_data.csv", models_dir="ml/models"):
    os.makedirs(models_dir, exist_ok=True)
    
    # 1. Load data
    if not os.path.exists(data_path):
        print(f"Data not found at {data_path}. Generating synthetic data...")
        generate_student_dataset(output_path=data_path)
        
    df = pd.read_csv(data_path)
    
    # Define features and targets
    features = [
        "attendance", "study_hours", "sleep_hours", "participation", 
        "previous_gpa", "internal_marks", "assignment_marks", "project_score"
    ]
    
    X = df[features]
    y_gpa = df["semester_gpa"]
    y_pass = df["pass_fail"]
    y_risk = df["risk_score"]
    
    # Train-test split
    # Since we have multiple targets, we'll split based on indexes to keep the rows aligned
    X_train, X_test, indices_train, indices_test = train_test_split(
        X, df.index, test_size=0.2, random_state=42
    )
    
    y_train_gpa, y_test_gpa = y_gpa.iloc[indices_train], y_gpa.iloc[indices_test]
    y_train_pass, y_test_pass = y_pass.iloc[indices_train], y_pass.iloc[indices_test]
    y_train_risk, y_test_risk = y_risk.iloc[indices_train], y_risk.iloc[indices_test]
    
    # 2. Setup MLflow
    if MLFLOW_AVAILABLE:
        mlflow.set_tracking_uri("sqlite:///mlflow.db")
        mlflow.set_experiment("EduPilot_Student_Performance")
        mlflow.start_run()
        print("MLflow experiment started.")
        
    print("Training GPA Regressor...")
    gpa_model = XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42)
    gpa_model.fit(X_train, y_train_gpa)
    
    print("Training Pass/Fail Classifier...")
    pass_model = XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.1, random_state=42, eval_metric="logloss")
    pass_model.fit(X_train, y_train_pass)
    
    print("Training Risk Score Regressor...")
    risk_model = XGBRegressor(n_estimators=100, max_depth=4, learning_rate=0.1, random_state=42)
    risk_model.fit(X_train, y_train_risk)
    
    # 3. Evaluate GPA Model
    pred_gpa = gpa_model.predict(X_test)
    mae_gpa = mean_absolute_error(y_test_gpa, pred_gpa)
    rmse_gpa = np.sqrt(mean_squared_error(y_test_gpa, pred_gpa))
    r2_gpa = r2_score(y_test_gpa, pred_gpa)
    
    print(f"GPA Model - MAE: {mae_gpa:.4f}, RMSE: {rmse_gpa:.4f}, R2: {r2_gpa:.4f}")
    
    # 4. Evaluate Pass Model
    pred_pass = pass_model.predict(X_test)
    acc_pass = accuracy_score(y_test_pass, pred_pass)
    f1_pass = f1_score(y_test_pass, pred_pass)
    prec_pass = precision_score(y_test_pass, pred_pass)
    rec_pass = recall_score(y_test_pass, pred_pass)
    
    print(f"Pass/Fail Model - Accuracy: {acc_pass:.4f}, F1-Score: {f1_pass:.4f}")
    
    # 5. Evaluate Risk Model
    pred_risk = risk_model.predict(X_test)
    mae_risk = mean_absolute_error(y_test_risk, pred_risk)
    rmse_risk = np.sqrt(mean_squared_error(y_test_risk, pred_risk))
    
    print(f"Risk Model - MAE: {mae_risk:.4f}, RMSE: {rmse_risk:.4f}")
    
    # 6. Save SHAP Background Reference
    # Store a representational sample of train data for SHAP Explainer
    shap_background = X_train.sample(n=100, random_state=42)
    
    # 7. Log to MLflow
    if MLFLOW_AVAILABLE:
        mlflow.log_params({
            "gpa_n_estimators": 100,
            "gpa_max_depth": 5,
            "gpa_learning_rate": 0.1,
            "pass_n_estimators": 100,
            "pass_max_depth": 4,
            "risk_n_estimators": 100
        })
        
        mlflow.log_metrics({
            "gpa_mae": mae_gpa,
            "gpa_rmse": rmse_gpa,
            "gpa_r2": r2_gpa,
            "pass_accuracy": acc_pass,
            "pass_f1": f1_pass,
            "risk_mae": mae_risk
        })
        
        mlflow.xgboost.log_model(gpa_model, "gpa_model")
        mlflow.xgboost.log_model(pass_model, "pass_model")
        mlflow.xgboost.log_model(risk_model, "risk_model")
        
        mlflow.end_run()
        print("Logged model metrics and parameters to MLflow.")
        
    # 8. Save models locally
    joblib.dump(gpa_model, os.path.join(models_dir, "gpa_model.pkl"))
    joblib.dump(pass_model, os.path.join(models_dir, "pass_model.pkl"))
    joblib.dump(risk_model, os.path.join(models_dir, "risk_model.pkl"))
    joblib.dump(shap_background, os.path.join(models_dir, "shap_background.pkl"))
    joblib.dump(features, os.path.join(models_dir, "features.pkl"))
    
    print(f"Successfully trained and saved all models to: {models_dir}")
    
    return {
        "gpa_mae": float(mae_gpa),
        "gpa_rmse": float(rmse_gpa),
        "gpa_r2": float(r2_gpa),
        "pass_accuracy": float(acc_pass),
        "pass_f1": float(f1_pass),
        "risk_mae": float(mae_risk)
    }

if __name__ == "__main__":
    train_pipeline()
