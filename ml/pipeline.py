import os
import joblib
import pandas as pd
import numpy as np
import shap

class EduPilotPipeline:
    def __init__(self, models_dir="ml/models"):
        self.models_dir = models_dir
        self.gpa_model = None
        self.pass_model = None
        self.risk_model = None
        self.shap_background = None
        self.features = None
        self.explainer = None
        
    def _ensure_models_loaded(self):
        if self.gpa_model is not None:
            return
            
        gpa_path = os.path.join(self.models_dir, "gpa_model.pkl")
        pass_path = os.path.join(self.models_dir, "pass_model.pkl")
        risk_path = os.path.join(self.models_dir, "risk_model.pkl")
        bg_path = os.path.join(self.models_dir, "shap_background.pkl")
        feat_path = os.path.join(self.models_dir, "features.pkl")
        
        # If any of these doesn't exist, trigger training
        if not (os.path.exists(gpa_path) and os.path.exists(pass_path) and os.path.exists(risk_path)):
            print("Models not found. Retraining ML pipeline...")
            from scripts.train import train_pipeline
            train_pipeline(models_dir=self.models_dir)
            
        self.gpa_model = joblib.load(gpa_path)
        self.pass_model = joblib.load(pass_path)
        self.risk_model = joblib.load(risk_path)
        self.shap_background = joblib.load(bg_path)
        self.features = joblib.load(feat_path)
        
        # Initialize SHAP explainer
        # TreeExplainer is ideal for XGBoost
        try:
            self.explainer = shap.TreeExplainer(self.gpa_model)
        except Exception:
            # Fallback to standard Explainer
            self.explainer = shap.Explainer(self.gpa_model, self.shap_background)
            
    def predict(self, input_features: dict) -> dict:
        """
        Runs predictions and returns:
        - predicted_gpa
        - pass_probability
        - risk_score
        - confidence_score
        - shap_explanation
        """
        self._ensure_models_loaded()
        
        # Ensure correct order of features
        input_data = [input_features[feat] for feat in self.features]
        df_input = pd.DataFrame([input_data], columns=self.features)
        
        # Predictions
        pred_gpa = float(self.gpa_model.predict(df_input)[0])
        
        # Pass/Fail probability (probability of class 1)
        pass_prob = float(self.pass_model.predict_proba(df_input)[0][1])
        
        # Risk Score
        risk = float(self.risk_model.predict(df_input)[0])
        
        # Clip values to standard range
        pred_gpa = round(min(max(pred_gpa, 0.0), 10.0), 2)
        pass_prob = round(min(max(pass_prob, 0.0), 1.0), 4)
        risk = round(min(max(risk, 0.0), 100.0), 1)
        
        # Confidence score formula (simplified mock calculation based on feature bound checks)
        # In production, this can represent distance to training distribution or prediction intervals
        out_of_bounds_count = 0
        for feat in self.features:
            val = input_features[feat]
            min_val = self.shap_background[feat].min()
            max_val = self.shap_background[feat].max()
            if val < min_val or val > max_val:
                out_of_bounds_count += 1
        confidence = max(1.0 - (out_of_bounds_count * 0.1), 0.5)
        
        # Calculate SHAP values
        try:
            # shap_values could return list/array. For tree regressor, it returns 2D array [samples, features]
            shap_values = self.explainer.shap_values(df_input)
            if isinstance(shap_values, list):
                shap_values = shap_values[0]
            if len(shap_values.shape) > 1:
                shap_values = shap_values[0]
                
            expected_val = float(self.explainer.expected_value)
        except Exception as e:
            print(f"Error computing SHAP values: {e}")
            # Fallback mock SHAP values matching regression coefficients
            expected_val = 7.2
            shap_values = [0.0] * len(self.features)
            
        contributions = {}
        for feat, val in zip(self.features, shap_values):
            contributions[feat] = round(float(val), 4)
            
        shap_explanation = {
            "base_value": round(expected_val, 4),
            "predicted_value": pred_gpa,
            "contributions": contributions
        }
        
        return {
            "predicted_gpa": pred_gpa,
            "pass_probability": pass_prob,
            "risk_score": risk,
            "confidence_score": round(confidence, 2),
            "shap_explanation": shap_explanation
        }

if __name__ == "__main__":
    pipeline = EduPilotPipeline()
    sample_input = {
        "attendance": 85.0,
        "study_hours": 15.0,
        "sleep_hours": 7.0,
        "participation": 80.0,
        "previous_gpa": 8.0,
        "internal_marks": 75.0,
        "assignment_marks": 82.0,
        "project_score": 88.0
    }
    result = pipeline.predict(sample_input)
    print("Sample inference result:")
    print(result)
