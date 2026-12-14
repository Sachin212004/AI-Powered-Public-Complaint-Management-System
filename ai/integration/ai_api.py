from flask import Flask, request, jsonify
from PIL import Image, ImageStat, ImageFilter, ImageOps
from flask_cors import CORS
import torch

from ai_pipeline import process_complaint

from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from transformers import pipeline


app = Flask(__name__)

CORS(app, resources={
    r"/*": {
        "origins": [
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ]
    }
})

def check_image_quality(image):
    """
    Basic image-quality checks.
    These checks identify obvious input problems; they do not
    guarantee that an image is suitable for every civic category.
    """
    width, height = image.size

    gray = image.convert("L")
    brightness = float(ImageStat.Stat(gray).mean[0])
    contrast = float(ImageStat.Stat(gray).stddev[0])

    warnings = []

    if width < 224 or height < 224:
        warnings.append("LOW_RESOLUTION")

    if brightness < 35:
        warnings.append("TOO_DARK")

    if contrast < 18:
        warnings.append("LOW_CONTRAST")

    return {
        "width": width,
        "height": height,
        "brightness": round(brightness, 2),
        "contrast": round(contrast, 2),
        "warnings": warnings,
        "usable": len(warnings) == 0
    }

# ============================================================
# LOAD DUPLICATE DETECTION MODEL
# ============================================================

print("Loading duplicate detection model...")

duplicate_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

print("Duplicate detection model loaded!")


# ============================================================
# LOAD IMAGE ANALYSIS MODEL
# ============================================================

print("Loading image analysis model...")

image_device = 0 if torch.cuda.is_available() else -1

image_classifier = pipeline(
    "zero-shot-image-classification",
    model="google/siglip2-base-patch16-224",
    device=image_device
)

print(f"SigLIP2 running on: {'GPU' if image_device == 0 else 'CPU'}")

print("SigLIP 2 image analysis model loaded!")


# ============================================================
# TEXT COMPLAINT + PRIORITY PREDICTION
# ============================================================

@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json()

    if not data or "complaint" not in data:
        return jsonify({
            "error": "Complaint text is required"
        }), 400

    complaint = data["complaint"]

    is_duplicate = data.get(
        "is_duplicate",
        False
    )

    location_available = data.get(
        "location_available",
        True
    )

    result = process_complaint(
        complaint_text=complaint,
        is_duplicate=is_duplicate,
        location_available=location_available
    )

    return jsonify(result)


# ============================================================
# DUPLICATE DETECTION
# ============================================================

@app.route("/check-duplicate", methods=["POST"])
def check_duplicate():

    data = request.get_json()

    if not data or "complaint" not in data:
        return jsonify({
            "error": "Complaint text is required"
        }), 400

    new_complaint = data["complaint"]

    existing_complaints = data.get(
        "existing_complaints",
        []
    )

    # No existing complaints
    if not existing_complaints:

        return jsonify({
            "is_duplicate": False,
            "similarity_score": 0.0,
            "best_match_index": -1,
            "most_similar_complaint": None
        })

    # Generate embedding for new complaint
    new_embedding = duplicate_model.encode(
        [new_complaint]
    )

    # Generate embeddings for existing complaints
    existing_embeddings = duplicate_model.encode(
        existing_complaints
    )

    # Calculate cosine similarity
    similarity_scores = cosine_similarity(
        new_embedding,
        existing_embeddings
    )[0]

    # Find most similar complaint
    best_index = similarity_scores.argmax()

    best_score = float(
        similarity_scores[best_index]
    )

    # Development threshold
    threshold = 0.70

    is_duplicate = best_score >= threshold

    return jsonify({
        "is_duplicate": is_duplicate,
        "similarity_score": round(
            best_score,
            4
        ),
        "best_match_index": int(
            best_index
        ),
        "most_similar_complaint":
            existing_complaints[best_index]
    })


# ============================================================
# IMAGE ANALYSIS
# ============================================================


@app.route("/analyze-image", methods=["POST"])
def analyze_image():
    if "image" not in request.files:
        return jsonify({"error": "Image file is required"}), 400

    uploaded_file = request.files["image"]

    if not uploaded_file.filename:
        return jsonify({"error": "No image selected"}), 400

    try:
        image = Image.open(uploaded_file)
        image = ImageOps.exif_transpose(image).convert("RGB")

        # Step 1: Check basic image quality.
        quality = check_image_quality(image)

        if not quality["usable"]:
            return jsonify({
                "problem_type": "UNKNOWN",
                "category": "UNKNOWN",
                "image_quality": quality,
                "prediction_status": "RECAPTURE_REQUIRED",
                "needs_human_review": True,
                "message": (
                    "Please capture a clearer image with better "
                    "lighting and sufficient resolution."
                ),
                "complaint_draft": None
            }), 200

        # Step 2: Supported visual categories.
        image_labels = [
            "a photograph of a pothole or damaged road",
            "a photograph of a water supply problem, water leakage, or broken water pipe",
            "a photograph of garbage or waste accumulation",
            "a photograph of a broken or non-working streetlight",
            "a photograph of a blocked drain, sewage problem, or waterlogged drainage area",
            "a photograph of damaged electrical infrastructure or an electrical problem",
            "a photograph of a traffic congestion or illegal parking problem",
            "a photograph of normal public infrastructure with no visible damage",
            "an unrelated personal or indoor photograph"
        ]

        # Step 3: Run the existing SigLIP2 model.
        results = image_classifier(
            image,
            candidate_labels=image_labels
        )

        top_result = results[0]
        second_result = results[1] if len(results) > 1 else None

        top_score = float(top_result["score"])
        second_score = (
            float(second_result["score"])
            if second_result else 0.0
        )
        score_margin = top_score - second_score
        label = top_result["label"]

        # Step 4: Map visual predictions to project categories.
        problem_type_map = {
            "a photograph of a pothole or damaged road":
                ("POTHOLE", "ROAD"),

            "a photograph of a water supply problem, water leakage, or broken water pipe":
                ("WATER", "WATER"),

            "a photograph of garbage or waste accumulation":
                ("SANITATION", "SANITATION"),

            "a photograph of a broken or non-working streetlight":
                ("STREET_LIGHT", "STREET_LIGHT"),

            "a photograph of a blocked drain, sewage problem, or waterlogged drainage area":
                ("DRAINAGE", "DRAINAGE"),

            "a photograph of damaged electrical infrastructure or an electrical problem":
                ("ELECTRICITY", "ELECTRICITY"),

            "a photograph of a traffic congestion or illegal parking problem":
                ("TRAFFIC_OR_PARKING", "TRAFFIC"),

            "a photograph of normal public infrastructure with no visible damage":
                ("NO_VISIBLE_DAMAGE", "UNKNOWN"),

            "an unrelated personal or indoor photograph":
                ("UNRELATED", "UNKNOWN")
        }

        problem_type, category = problem_type_map.get(
            label, ("UNKNOWN", "UNKNOWN")
        )

        # These are provisional review thresholds, NOT calibrated
        # probabilities of correctness. Validate them on test images.
        prediction_status = "SUGGESTION"
        needs_human_review = False

        if top_score < 0.35 or score_margin < 0.08:
            prediction_status = "REVIEW_REQUIRED"
            needs_human_review = True

        if problem_type in (
            "UNKNOWN",
            "UNRELATED",
            "NO_VISIBLE_DAMAGE"
        ):
            prediction_status = "REVIEW_REQUIRED"
            needs_human_review = True

        # Step 5: Create an editable complaint draft.
        draft_templates = {
            "POTHOLE": (
                "Road Damage or Pothole Reported",
                "The image suggests possible road damage or a pothole at this location. "
                "This may inconvenience road users and create a safety concern. "
                "Kindly inspect the affected area and arrange the necessary repairs "
                "as soon as possible."
            ),
            "WATER": (
                "Water Supply or Leakage Issue Reported",
                "The image suggests a possible water-related issue. This may affect "
                "nearby residents or public water infrastructure. Kindly inspect the "
                "location, identify the cause, and arrange the necessary repair or "
                "restoration as soon as possible."
            ),
            "SANITATION": (
                "Garbage Accumulation in the Area",
                "Garbage appears to have accumulated in the affected area, which may "
                "cause unpleasant and unhygienic conditions for nearby residents. "
                "Kindly arrange for waste collection and cleaning of the area as soon "
                "as possible."
            ),
            "STREET_LIGHT": (
                "Streetlight Problem Reported",
                "The image suggests a possible streetlight problem. A faulty streetlight "
                "may reduce visibility after dark. Kindly inspect the light and arrange "
                "the necessary maintenance or repair as soon as possible."
            ),
            "DRAINAGE": (
                "Drainage or Waterlogging Problem Reported",
                "The image suggests a possible drainage blockage or waterlogging issue. "
                "This may affect people using the area and create unhygienic conditions. "
                "Kindly inspect the location, clear any blockage if present, and restore "
                "proper drainage as soon as possible."
            ),
            "ELECTRICITY": (
                "Electrical Infrastructure Issue Reported",
                "The image suggests a possible electrical infrastructure problem. "
                "For safety, please have the location inspected by an authorized "
                "electricity technician and arrange the necessary corrective action "
                "as soon as possible."
            ),
            "TRAFFIC_OR_PARKING": (
                "Traffic or Parking Issue Reported",
                "The image suggests a possible traffic obstruction or parking issue at "
                "this location. Kindly inspect the situation and take appropriate action "
                "to address any obstruction and improve safe movement."
            )
        }

        complaint_draft = None

        if problem_type in draft_templates:
            draft_title, draft_description = draft_templates[problem_type]

            complaint_draft = {
                "title": draft_title,
                "description": draft_description,
                "category": category,
                "requires_citizen_confirmation": True
            }

        return jsonify({
            "problem_type": problem_type,
            "category": category,
            "model_label": label,
            "score": round(top_score, 4),
            "second_score": round(second_score, 4),
            "score_margin": round(score_margin, 4),
            "image_quality": quality,
            "prediction_status": prediction_status,
            "needs_human_review": needs_human_review,
            "complaint_draft": complaint_draft,
            "message": (
                "Review the suggested category and complaint "
                "before submitting."
            )
        }), 200

    except Exception as e:
        app.logger.exception("Image analysis failed")
        return jsonify({
            "error": "Image analysis failed",
            "details": str(e)
        }), 500



# ============================================================
# HEALTH CHECK
# ============================================================

@app.route("/health", methods=["GET"])
def health():

    return jsonify({
        "status": "AI service is running"
    })


# ============================================================
# START AI SERVER
# ============================================================

if __name__ == "__main__":

    print("====================================")
    print("AI Public Complaint Service")
    print("====================================")

    print(
        "Starting AI API on port 5000..."
    )

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )