import os
from transformers import pipeline

MODEL_NAME = "google/siglip2-base-patch16-224"

print("Loading SigLIP 2...")

classifier = pipeline(
    "zero-shot-image-classification",
    model=MODEL_NAME,
    device=0
)

print("Model loaded successfully!\n")

candidate_labels = [
    "a photograph of a pothole in a road",
    "a photograph of general damaged road pavement",
    "a photograph of cracks in a road",
    "a photograph of normal road with no damage",
    "a photograph of a traffic or parking problem",
    "an unrelated product or personal photograph"
]

# Images whose expected classes we already established
test_images = [
     {
        "file": "test_image_1.jpg",
        "expected": "POTHOLE"
    },
    {
        "file": "test_image.jpeg",
        "expected": "ROAD DAMAGE / AMBIGUOUS"
    },
    {
        "file": "road crack.jpg",
        "expected": "ROAD CRACK / GENERAL DAMAGE"
    },
    {
        "file": "pavement.jpg",
        "expected": "GENERAL DAMAGED PAVEMENT"
    },
    {
        "file": "road-crack.jpeg",
        "expected": "ROAD CRACK"
    },
    {
        "file": "random_test.jpeg",
        "expected": "UNRELATED"
    }
]

print("=" * 80)
print("IMAGE ANALYSIS EVALUATION")
print("=" * 80)

for item in test_images:

    image_path = item["file"]

    if not os.path.exists(image_path):
        print(f"\nFile not found: {image_path}")
        continue

    print(f"\nImage: {image_path}")
    print(f"Expected: {item['expected']}")

    results = classifier(
        image_path,
        candidate_labels=candidate_labels
    )

    top_result = results[0]
    second_result = results[1]

    top_score = top_result["score"]
    second_score = second_result["score"]
    margin = top_score - second_score

    print("\nPredictions:")

    for result in results:
        print(
            f"{result['label']:<55} "
            f"{result['score']:.4f}"
        )

    print("\nTop Prediction:")
    print(top_result["label"])

    print(f"Top Score:       {top_score:.4f}")
    print(f"Second Score:    {second_score:.4f}")
    print(f"Score Margin:    {margin:.4f}")

    print("-" * 80)

print("\nEvaluation completed.")