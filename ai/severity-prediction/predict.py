import joblib

# Load trained model
model = joblib.load("severity_model.joblib")

print("Complaint Severity Prediction AI")
print("---------------------------------")
print("Enter a complaint to predict its severity.")
print("Type 'exit' to stop.")


while True:

    complaint = input("\nEnter complaint: ")

    if complaint.lower() == "exit":
        print("Exiting...")
        break

    prediction = model.predict([complaint])[0]

    print("Predicted Severity:", prediction)