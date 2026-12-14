import os
import sys
import joblib


# Get the AI project root directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# --------------------------------------------------
# Load Complaint Classification Model
# --------------------------------------------------

classification_model_path = os.path.join(
    BASE_DIR,
    "complaint-classification",
    "complaint_classifier.joblib"
)

classification_model = joblib.load(classification_model_path)


# --------------------------------------------------
# Load Severity Prediction Model
# --------------------------------------------------

severity_model_path = os.path.join(
    BASE_DIR,
    "severity-prediction",
    "severity_model.joblib"
)

severity_model = joblib.load(severity_model_path)


# --------------------------------------------------
# Import Priority Engine
# --------------------------------------------------

priority_engine_path = os.path.join(
    BASE_DIR,
    "priority-engine"
)

sys.path.append(priority_engine_path)

from priority_engine import calculate_priority


# --------------------------------------------------
# AI Pipeline
# --------------------------------------------------

def process_complaint(
    complaint_text,
    is_duplicate=False,
    location_available=True
):

    # Step 1: Predict complaint category
    category = classification_model.predict(
        [complaint_text]
    )[0].strip().upper()


    # Step 2: Predict severity
    severity = severity_model.predict(
        [complaint_text]
    )[0].strip().upper()


    # Step 3: Calculate priority
    priority_score, priority_level = calculate_priority(
        severity=severity,
        category=category,
        is_duplicate=is_duplicate,
        location_available=location_available
    )


    # Return complete AI result
    return {
        "complaint": complaint_text,
        "category": category,
        "severity": severity,
        "priority_score": priority_score,
        "priority_level": priority_level
    }


# --------------------------------------------------
# Test the Complete AI Pipeline
# --------------------------------------------------

if __name__ == "__main__":

    complaint = input(
        "Enter a public complaint: "
    )

    result = process_complaint(
        complaint_text=complaint,
        is_duplicate=False,
        location_available=True
    )

    print("\n========== AI ANALYSIS ==========")

    print("Complaint:", result["complaint"])
    print("Category:", result["category"])
    print("Severity:", result["severity"])
    print("Priority Score:", result["priority_score"])
    print("Priority Level:", result["priority_level"])

    print("=================================")