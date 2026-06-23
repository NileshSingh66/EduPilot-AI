import os
import pandas as pd
import numpy as np

def generate_student_dataset(n_samples=1000, output_path="ml/data/student_data.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    np.random.seed(42)
    
    # Generate independent features
    attendance = np.random.uniform(50, 100, n_samples)
    study_hours = np.random.uniform(2, 35, n_samples)
    sleep_hours = np.random.uniform(4, 9, n_samples)
    participation = np.random.uniform(40, 100, n_samples)
    previous_gpa = np.random.uniform(4.0, 10.0, n_samples)
    internal_marks = np.random.uniform(40, 100, n_samples)
    assignment_marks = np.random.uniform(40, 100, n_samples)
    project_score = np.random.uniform(40, 100, n_samples)
    
    # Compute Semester GPA with high realistic correlation
    # GPA range 0.0 - 10.0
    # Normalized weights
    gpa_raw = (
        0.25 * (attendance / 10) +
        0.20 * (study_hours / 3.5) +
        0.20 * previous_gpa +
        0.15 * (internal_marks / 10) +
        0.10 * (assignment_marks / 10) +
        0.10 * (project_score / 10)
    )
    
    # Add sleep and participation effects (+/- 0.5)
    gpa_raw += 0.05 * (sleep_hours - 7) + 0.05 * ((participation - 70) / 10)
    
    # Add random noise
    gpa_raw += np.random.normal(0, 0.25, n_samples)
    
    # Clip GPA between 0.0 and 10.0
    semester_gpa = np.clip(gpa_raw, 0.0, 10.0)
    
    # Determine Pass/Fail (Pass is GPA >= 5.0)
    pass_fail = (semester_gpa >= 5.0).astype(int)
    
    # Risk Score (0-100) - Higher score means more at-risk
    # Influenced by low attendance, low gpa, low internal marks
    risk_raw = 100 - (
        0.4 * attendance + 
        0.3 * internal_marks + 
        0.3 * (previous_gpa * 10)
    )
    # Add noise and scale
    risk_raw += np.random.normal(0, 5, n_samples)
    risk_score = np.clip(risk_raw, 0, 100)
    
    # Create DataFrame
    df = pd.DataFrame({
        "attendance": np.round(attendance, 1),
        "study_hours": np.round(study_hours, 1),
        "sleep_hours": np.round(sleep_hours, 1),
        "participation": np.round(participation, 1),
        "previous_gpa": np.round(previous_gpa, 2),
        "internal_marks": np.round(internal_marks, 1),
        "assignment_marks": np.round(assignment_marks, 1),
        "project_score": np.round(project_score, 1),
        "semester_gpa": np.round(semester_gpa, 2),
        "pass_fail": pass_fail,
        "risk_score": np.round(risk_score, 1)
    })
    
    df.to_csv(output_path, index=False)
    print(f"Generated {n_samples} synthetic student records at: {output_path}")

if __name__ == "__main__":
    generate_student_dataset()
