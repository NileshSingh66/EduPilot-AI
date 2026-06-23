import os
import json
from typing import Dict, Any, List
from backend.app.core.config import settings

# Attempt to load Google Generative AI
GEMINI_CONFIGURED = False
if settings.GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        GEMINI_CONFIGURED = True
    except Exception as e:
        print(f"Failed to configure Gemini API: {e}")

class LLMService:
    @staticmethod
    def generate_study_plan(
        student_data: Dict[str, Any],
        target_gpa: float,
        weak_subjects: str,
        hours_available: float
    ) -> Dict[str, Any]:
        """
        Generates a customized daily, weekly, monthly study schedule.
        """
        prompt = f"""
        You are an expert AI Academic Coach. Generate a personalized, highly effective study roadmap for a student.
        
        Student Current Metrics:
        - Current/Previous GPA: {student_data.get('previous_gpa', 7.0)}
        - Target GPA: {target_gpa}
        - Current Weekly Study Hours: {student_data.get('study_hours', 10)}
        - Available Weekly Hours: {hours_available}
        - Weak Subjects: {weak_subjects}
        - Current Attendance: {student_data.get('attendance', 80)}%
        - Current Assignment Score: {student_data.get('assignment_marks', 75)}%
        - Project Score: {student_data.get('project_score', 75)}%

        Output format MUST be valid JSON (do not include markdown ticks, output raw JSON only) containing:
        1. "daily_routine": List of key daily slots (e.g., morning study, evening practice, reviews).
        2. "weekly_plan": A plan covering 4 weeks, with clear weekly milestones to improve in weak subjects.
        3. "monthly_milestones": 3-month high level checkpoints.
        4. "revision_strategy": Actionable revision rules (e.g., Active Recall, Spaced Repetition details).
        5. "interview_prep": Interview preparation guidance focused on {weak_subjects} and general DSA/CS fundamentals.
        """
        
        if GEMINI_CONFIGURED:
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                response = model.generate_content(prompt)
                # Clean markdown formatting if returned
                text = response.text.strip()
                if text.startswith("```json"):
                    text = text[7:]
                if text.endswith("```"):
                    text = text[:-3]
                return json.loads(text.strip())
            except Exception as e:
                print(f"Gemini API Study Plan failed ({e}). Falling back to local planner.")
                
        # High fidelity local scheduler
        subjects_list = [s.strip() for s in weak_subjects.split(",")]
        primary_subject = subjects_list[0] if subjects_list else "Core Subjects"
        
        # Structure fallback
        daily_routine = [
            {"time": "08:00 AM - 09:30 AM", "activity": f"Deep study on {primary_subject} concepts."},
            {"time": "02:00 PM - 03:30 PM", "activity": "Practice assignment questions and code execution."},
            {"time": "08:00 PM - 09:00 PM", "activity": "Active recall review of daily notes & quiz practice."}
        ]
        if hours_available > 20:
            daily_routine.append({"time": "09:00 PM - 10:00 PM", "activity": "Solve one interview coding challenge (LeetCode)."})
            
        weekly_plan = [
            {"week": "Week 1", "goal": f"Master foundation concepts of {weak_subjects}.", "actions": ["Re-watch lectures", "Create concept map notes", "Complete chapter-end quizzes"]},
            {"week": "Week 2", "goal": "Focus on high-weightage topics and assignment backlogs.", "actions": ["Solve past 3 years test questions", "Discuss doubts in forum/chat", "Practice writing core scripts"]},
            {"week": "Week 3", "goal": f"Mid-term target preparation & mock tests in {primary_subject}.", "actions": ["Simulated test under exam time constraint", "Analyze mistakes and focus review", "Build sample mini-project"]},
            {"week": "Week 4", "goal": "Consolidation & comprehensive peer review.", "actions": ["Present project to peer groups", "Double-check assignment formatting", "Spaced repetition of flashcards"]}
        ]
        
        monthly_milestones = [
            {"month": "Month 1", "milestone": f"Score 80%+ in internal assessments for {weak_subjects}."},
            {"month": "Month 2", "milestone": "Complete and deploy the core project module and clear all assignment backlogs."},
            {"month": "Month 3", "milestone": f"Achieve target GPA of {target_gpa} in final evaluations through mock test consistency."}
        ]
        
        revision_strategy = {
            "technique": "Active Recall & Spaced Repetition (2-3-7 Rule)",
            "description": f"Perform a review of notes 2 days, 3 days, and 7 days after reading a complex topic in {primary_subject}.",
            "practical_tip": "Do not just re-read. Close the book and write down everything you remember on a blank paper, then correct."
        }
        
        interview_prep = {
            "focus": f"Data Structures, Algorithms and {primary_subject} Interview Questions.",
            "steps": [
                "Understand Time & Space Complexity (Big-O notation).",
                "Practice Arrays, LinkedLists, Stacks, and Queues.",
                f"Prepare top 20 interview questions on {primary_subject}.",
                "Do a mock interview session."
            ]
        }
        
        return {
            "daily_routine": daily_routine,
            "weekly_plan": weekly_plan,
            "monthly_milestones": monthly_milestones,
            "revision_strategy": revision_strategy,
            "interview_prep": interview_prep
        }
        
    @staticmethod
    def chat_tutor(
        user_message: str,
        student_data: Dict[str, Any],
        prediction_history: List[Dict[str, Any]],
        chat_context: List[Dict[str, str]] = []
    ) -> str:
        """
        Interactive chat tutor with custom context modeling.
        """
        attendance = student_data.get("attendance", 80.0)
        predicted_gpa = prediction_history[0].get("predicted_gpa", 7.0) if prediction_history else 7.0
        risk_score = prediction_history[0].get("risk_score", 30.0) if prediction_history else 30.0
        
        prompt = f"""
        You are "EduPilot AI Tutor", a helpful, empathetic, and intelligent computer science academic tutor.
        The student is asking: "{user_message}"
        
        Student's Current Performance Context:
        - Attendance: {attendance}%
        - Predicted GPA: {predicted_gpa}
        - Risk Level: {risk_score}%
        - Weekly Study Hours: {student_data.get('study_hours', 10)}
        - Class Participation: {student_data.get('participation', 75)}%
        - Internal Exam Marks: {student_data.get('internal_marks', 70)}%
        - Assignment Score: {student_data.get('assignment_marks', 72)}%
        
        Previous Conversation Log:
        {json.dumps(chat_context[-4:])}
        
        Instructions:
        1. If the student asks why their prediction is low/high, refer to their metrics (e.g. low attendance, low assignment score) and offer concrete steps.
        2. If they ask about concepts (e.g., DSA, DBMS, DBMS notes), give detailed, structural explanations or high-quality notes format.
        3. Be brief, encouraging, and highly professional.
        """
        
        if GEMINI_CONFIGURED:
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                response = model.generate_content(prompt)
                return response.text.strip()
            except Exception as e:
                print(f"Gemini API Chat failed ({e}). Falling back to rule-based dialog.")
                
        # Rule-based fallback parsing
        msg = user_message.lower()
        
        if "prediction" in msg or "low" in msg or "why" in msg and ("gpa" in msg or "score" in msg):
            reasons = []
            recommendations = []
            if attendance < 75:
                reasons.append(f"Your attendance of {attendance}% is below the university threshold (75%). This heavily weights down your prediction.")
                recommendations.append("Prioritize attending the next 3 weeks of classes to get back above 75%.")
            if student_data.get("assignment_marks", 100) < 70:
                reasons.append(f"Your assignment score is {student_data.get('assignment_marks')}% which is pulling your marks down.")
                recommendations.append("Submit your upcoming assignments on time and double-check requirements with peers.")
            if student_data.get("study_hours", 0) < 12:
                reasons.append(f"Your average weekly study hours are {student_data.get('study_hours')} hours. Higher study hours correlate with better performance.")
                recommendations.append("Increase your structured weekly study hours to at least 15 hours.")
                
            if not reasons:
                return f"Your predicted GPA is {predicted_gpa} which is looking solid! To push it even closer to a perfect score, focus on increasing your project score (currently {student_data.get('project_score')}%) and classroom participation."
            
            reasons_str = "\n- ".join(reasons)
            recs_str = "\n- ".join(recommendations)
            return f"Based on your profile, here are the main factors impacting your prediction:\n\n- {reasons_str}\n\n**Actionable Steps to Improve:**\n- {recs_str}"
            
        elif "dsa" in msg or "data structure" in msg:
            return """**Here is a Roadmap to Master Data Structures & Algorithms (DSA):**

1. **Foundations (Days 1-10):** Master Time & Space Complexity (Big-O), Arrays, and Lists.
2. **Intermediate (Days 11-20):** Implement Stacks, Queues, Recursion, and Binary Trees.
3. **Advanced (Days 21-30):** Practice Graphs, Heaps, and Dynamic Programming fundamentals.

*Tip:* To improve your score, focus on coding the data structures from scratch instead of just reading theory! Let me know if you want notes on a specific structure like LinkedLists or Trees."""

        elif "dbms" in msg or "database" in msg:
            return """**Comprehensive Notes on Database Management Systems (DBMS):**

* **1. Acid Properties:**
  * **Atomicity:** All operations in a transaction succeed or all fail.
  * **Consistency:** Transaction transitions database from one valid state to another.
  * **Isolation:** Transactions execute independently without concurrency side effects.
  * **Durability:** Committed data is permanently stored even on system crash.

* **2. Normalization:**
  * **1NF:** Cell values must be atomic (no arrays/lists).
  * **2NF:** 1NF + no partial dependency (non-key attributes dependent on full primary key).
  * **3NF:** 2NF + no transitive dependency (non-key dependent on non-key).

* **3. Indexing:** Uses B-Trees / B+ Trees to speed up query response from $O(N)$ to $O(\log N)$.

Would you like to practice a sample SQL query or dive deeper into Normalization?"""

        elif "30-day" in msg or "study plan" in msg:
            return f"""I have generated a **30-Day Recovery Plan** tailored for you:

* **Days 1-10 (Foundations Recovery):** Focus on attendance and basic concepts. Spend at least 2 hours daily on your weak subject ({student_data.get('previous_gpa', 'Core areas')}).
* **Days 11-20 (Assignment & Tests):** Solve past exam assignments. Aim to score 85%+ on self-tests.
* **Days 21-30 (Revision & Projects):** Run mock exam sessions under time pressure. Polish your project submission.

I can also generate a dynamic calendar schedule for you in the "Study Planner" tab!"""

        else:
            return f"Hello! I am your EduPilot AI Tutor. I see you have an attendance of {attendance}% and a predicted semester GPA of {predicted_gpa}. Feel free to ask me to explain your prediction, create a study guide, write revision notes, or help you solve programming concepts!"
