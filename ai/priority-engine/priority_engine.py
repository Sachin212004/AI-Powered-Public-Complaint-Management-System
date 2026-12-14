def calculate_priority(severity, category, is_duplicate, location_available):

    # Remove accidental spaces and standardize text
    severity = severity.strip().upper()
    category = category.strip().upper()

    score = 0

    # Severity score
    if severity == "HIGH":
        score += 60
    elif severity == "MEDIUM":
        score += 35
    elif severity == "LOW":
        score += 15

    # Category impact
    high_impact_categories = [
        "WATER",
        "ELECTRICITY",
        "DRAINAGE",
        "TRAFFIC"
    ]

    if category.upper() in high_impact_categories:
        score += 20
    else:
        score += 10

    # Duplicate complaints indicate repeated public reporting
    if is_duplicate:
        score += 10

    # Location availability
    if location_available:
        score += 10

    # Maximum score = 100
    if score > 100:
        score = 100

    # Priority level
    if score >= 70:
        priority = "HIGH"
    elif score >= 40:
        priority = "MEDIUM"
    else:
        priority = "LOW"

    return score, priority


# Test the priority engine
if __name__ == "__main__":

    test_cases = [
        {
            "name": "Minor road complaint",
            "severity": "LOW",
            "category": "ROAD",
            "is_duplicate": False,
            "location_available": True
        },
        {
            "name": "Medium water complaint",
            "severity": "MEDIUM",
            "category": "WATER",
            "is_duplicate": False,
            "location_available": True
        },
        {
            "name": "High road complaint",
            "severity": "HIGH",
            "category": "ROAD",
            "is_duplicate": False,
            "location_available": True
        },
        {
            "name": "High duplicate traffic complaint",
            "severity": "HIGH",
            "category": "TRAFFIC",
            "is_duplicate": True,
            "location_available": True
        }
    ]

    for case in test_cases:

        score, priority = calculate_priority(
            severity=case["severity"],
            category=case["category"],
            is_duplicate=case["is_duplicate"],
            location_available=case["location_available"]
        )

        print("\nComplaint:", case["name"])
        print("Severity:", case["severity"])
        print("Category:", case["category"])
        print("Duplicate:", case["is_duplicate"])
        print("Location Available:", case["location_available"])
        print("Priority Score:", score)
        print("Priority Level:", priority)