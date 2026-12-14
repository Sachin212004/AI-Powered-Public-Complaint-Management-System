from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


print("Loading semantic embedding model...")

model = SentenceTransformer("all-MiniLM-L6-v2")

print("Embedding model loaded successfully!")


def find_duplicate(
    new_complaint,
    existing_complaints,
    threshold=0.70
):

    # Create embeddings for the new complaint
    new_embedding = model.encode(
        [new_complaint]
    )

    # Create embeddings for existing complaints
    existing_embeddings = model.encode(
        existing_complaints
    )

    # Calculate similarity
    similarity_scores = cosine_similarity(
        new_embedding,
        existing_embeddings
    )[0]

    # Find the most similar complaint
    best_index = similarity_scores.argmax()
    best_score = similarity_scores[best_index]

    # Determine duplicate status
    is_duplicate = best_score >= threshold

    return (
        best_index,
        best_score,
        is_duplicate
    )


if __name__ == "__main__":

    existing_complaints = [
        "There is a large pothole on the main road",
        "There is no water supply in our street",
        "Garbage is overflowing near the bus stop",
        "The street light is not working near the park"
    ]

    new_complaint = (
        "A huge pothole is present on the main road"
    )

    best_index, best_score, is_duplicate = find_duplicate(
        new_complaint,
        existing_complaints
    )

    print("\n========== DUPLICATE DETECTION ==========")

    print("New Complaint:")
    print(new_complaint)

    print("\nMost Similar Existing Complaint:")
    print(existing_complaints[best_index])

    print("\nSimilarity Score:",
          round(best_score, 4))

    print("Duplicate:", is_duplicate)

    print("=========================================")