import torch
from transformers import pipeline

MODEL_NAME = "google/siglip2-base-patch16-224"
IMAGE_PATH = "road-crack.jpeg"

print("Loading SigLIP 2 zero-shot image classifier...")

device = 0 if torch.cuda.is_available() else -1

classifier = pipeline(
    "zero-shot-image-classification",
    model=MODEL_NAME,
    device=device
)

print("Model loaded successfully!")

candidate_labels = [
    "a photograph of a pothole in a road",
    "a photograph of general damaged road pavement",
    "a photograph of cracks in a road",
    "a photograph of normal road with no damage",
    "a photograph of a traffic or parking problem",
    "an unrelated product or personal photograph"
]

print("\nAnalyzing image...")

results = classifier(
    IMAGE_PATH,
    candidate_labels=candidate_labels
)

print("\n========== IMAGE ANALYSIS ==========")

for result in results:
    print(
        f"{result['label']:<40} "
        f"{result['score']:.4f}"
    )

print("\nPredicted Category:")
print(results[0]["label"])

print("Confidence:")
print(round(results[0]["score"], 4))

print("====================================")