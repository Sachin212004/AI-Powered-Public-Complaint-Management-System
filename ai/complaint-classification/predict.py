import joblib


# Load trained model
model = joblib.load("complaint_classifier.joblib")


print("======================================")
print(" Complaint Classification AI")
print("======================================")


# Completely unseen test complaints
test_complaints = [

    "People in our street have not received drinking water since yesterday",

    "Dirty sewage water is spreading across the road from a blocked drain",

    "There is a huge pile of uncollected garbage near the bus stop",

    "The electric supply keeps going off every few hours",

    "The street lamp near the school has stopped working",

    "A large pothole has formed in the middle of the main road",

    "The traffic signal at the main junction is causing vehicles to queue",

    "Our neighborhood has no drinking water supply",

    "Rainwater is collecting on the street because the drainage channel is blocked",

    "Waste and plastic are being dumped beside the houses",

    "The entire street is dark because several lamps are not functioning",

    "There is a deep hole in the road that is dangerous for motorcycles",

    "Power has been unavailable in our area since morning",

    "Vehicles are stuck at the junction because the signal is broken"

]


print("\nTesting completely unseen complaints...")
print("--------------------------------------")


for complaint in test_complaints:

    prediction = model.predict([complaint])[0]

    probabilities = model.predict_proba([complaint])[0]

    classes = model.classes_

    best_index = probabilities.argmax()

    confidence = probabilities[best_index]

    print("\nComplaint:")
    print(complaint)

    print("Predicted Category:", prediction)

    print(
        "Model Probability:",
        round(confidence * 100, 2),
        "%"
    )


print("\n======================================")
print("Interactive Testing")
print("======================================")


while True:

    complaint = input(
        "\nEnter complaint "
        "(or type 'exit' to stop): "
    )

    if complaint.lower() == "exit":

        print("Exiting...")

        break


    prediction = model.predict([complaint])[0]

    probabilities = model.predict_proba([complaint])[0]

    classes = model.classes_

    best_index = probabilities.argmax()

    confidence = probabilities[best_index]


    print("\nPredicted Category:", prediction)

    print(
        "Model Probability:",
        round(confidence * 100, 2),
        "%"
    )

    print("\nCategory probabilities:")

    for category, probability in zip(
        classes,
        probabilities
    ):

        print(
            f"{category}: "
            f"{probability * 100:.2f}%"
        )