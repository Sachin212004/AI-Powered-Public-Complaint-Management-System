import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report


# Load dataset
df = pd.read_csv("data/severity.csv")
# Clean severity labels
df["severity"] = df["severity"].astype(str).str.strip().str.upper()

print("Severity Dataset loaded successfully")
print("Number of complaints:", len(df))
print("Severity levels:", df["severity"].unique())


# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    df["text"],
    df["severity"],
    test_size=0.2,
    random_state=42,
    stratify=df["severity"]
)


# Create ML pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2)
    )),
    ("classifier", LogisticRegression(
        max_iter=1000
    ))
])


# Train model
print("\nTraining severity model...")

model.fit(X_train, y_train)

print("Model training completed!")


# Evaluate model
y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

print("\nSeverity Model Accuracy:",
      round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, y_pred))


# Save model
joblib.dump(model, "severity_model.joblib")

print("\nModel saved successfully!")
print("File: severity_model.joblib")