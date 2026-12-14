import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline, FeatureUnion
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report


# =========================================================
# 1. LOAD DATASET
# =========================================================

df = pd.read_csv("data/complaints.csv")

print("Dataset loaded successfully")
print("Number of complaints:", len(df))

print("\nCategory counts:")
print(df["category"].value_counts())


# =========================================================
# 2. SPLIT DATA
# =========================================================

X_train, X_test, y_train, y_test = train_test_split(
    df["text"],
    df["category"],
    test_size=0.20,
    random_state=42,
    stratify=df["category"]
)


# =========================================================
# 3. CREATE IMPROVED TEXT MODEL
# =========================================================
#
# Word TF-IDF:
# Understands words and word combinations.
#
# Character TF-IDF:
# Helps understand variations such as:
# drain / drainage
# light / streetlight
# electricity / electric
# pothole / potholes
#
# Combining both improves robustness for short complaints.
# =========================================================

features = FeatureUnion([

    (
        "word_features",
        TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            sublinear_tf=True
        )
    ),

    (
        "character_features",
        TfidfVectorizer(
            analyzer="char_wb",
            ngram_range=(3, 5),
            min_df=1,
            sublinear_tf=True
        )
    )
])


model = Pipeline([

    (
        "features",
        features
    ),

    (
        "classifier",
        LogisticRegression(
            max_iter=2000,
            C=2.0
        )
    )

])


# =========================================================
# 4. TRAIN MODEL
# =========================================================

print("\nTraining improved complaint classification model...")

model.fit(
    X_train,
    y_train
)

print("Model training completed!")


# =========================================================
# 5. TEST MODEL
# =========================================================

y_pred = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    y_pred
)

print(
    "\nModel Accuracy:",
    round(accuracy * 100, 2),
    "%"
)


# =========================================================
# 6. CLASSIFICATION REPORT
# =========================================================

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        y_pred
    )
)


# =========================================================
# 7. SAVE MODEL
# =========================================================

joblib.dump(
    model,
    "complaint_classifier.joblib"
)

print("\nImproved model saved successfully!")

print(
    "File: complaint_classifier.joblib"
)