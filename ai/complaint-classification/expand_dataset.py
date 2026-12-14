import pandas as pd

file_path = "data/complaints.csv"

df = pd.read_csv(file_path)

new_data = {
    "ROAD": [
        "There is a deep pothole near the market",
        "The road is damaged near the hospital",
        "Many potholes are making driving difficult",
        "The main road needs urgent repair",
        "The road has broken sections",
        "There are large cracks on the road",
        "The road surface is uneven and damaged",
        "A pothole is causing accidents in our street",
        "The road near the school is in poor condition",
        "Vehicles are having difficulty because of damaged roads",
        "The main street has several dangerous potholes",
        "Road repair is needed in our neighborhood"
    ],

    "WATER": [
        "There is no drinking water in our area",
        "Water supply stopped this morning",
        "Our neighborhood has no water",
        "The water pipeline is leaking",
        "Water is not reaching our houses",
        "There is a shortage of water in our street",
        "The tap has no water",
        "Water supply has been stopped for three days",
        "Our water connection is not working",
        "The public water pipe is damaged",
        "Residents are not receiving water",
        "There is very low water pressure in our area"
    ],

    "STREET_LIGHT": [
        "The street lamp is not working",
        "There is no street light near the bus stop",
        "The lamp post is broken",
        "Our street is dark at night",
        "Street lighting is not available",
        "The light outside my house is not working",
        "Several lamps are switched off",
        "The street light needs repair",
        "The lamp on the road is damaged",
        "There is a broken light pole near the junction",
        "The road has no working lights at night",
        "Street lamps are not functioning in our area"
    ],

    "SANITATION": [
        "Garbage is not being collected from our street",
        "Waste is accumulating near the houses",
        "The garbage bin is completely full",
        "There is a lot of waste on the roadside",
        "Garbage collection is delayed",
        "Trash has been dumped near the park",
        "The garbage area is dirty",
        "Waste has been lying on the street for days",
        "The municipal garbage service is not collecting waste",
        "There is a bad smell from accumulated garbage",
        "The public waste bin is overflowing",
        "Household waste is piling up in our area"
    ],

    "ELECTRICITY": [
        "There is a power outage in our neighborhood",
        "Electricity has gone off in our street",
        "Our area has no power",
        "Power supply is interrupted",
        "There are frequent electricity failures",
        "The electricity connection is not working",
        "Power has been unavailable since morning",
        "Our street is experiencing a power cut",
        "Electricity service is unreliable in our area",
        "There is a problem with the power supply",
        "The electric pole has a problem",
        "Power keeps going off repeatedly"
    ],

    "DRAINAGE": [
        "The drainage system is blocked",
        "Dirty water is overflowing from the drain",
        "The drain near our house is clogged",
        "Rainwater is not flowing through the drain",
        "The drainage pipe is blocked",
        "Sewage is overflowing onto the street",
        "There is stagnant water because of blocked drainage",
        "The open drain is overflowing",
        "Waste is blocking the drainage channel",
        "The drainage system needs cleaning",
        "Water is accumulating because the drain is blocked",
        "Sewage water is spreading on the road"
    ],

    "TRAFFIC": [
        "The traffic signal is not functioning",
        "The signal at the junction is broken",
        "Traffic lights are not working",
        "A broken signal is causing traffic congestion",
        "The traffic signal needs repair",
        "Vehicles are stuck because the signal is broken",
        "The junction signal is damaged",
        "Traffic lights have stopped working",
        "There is heavy traffic near the broken signal",
        "The signal pole is damaged",
        "The road junction has a faulty traffic light",
        "Traffic is being affected by the signal failure"
    ]
}

rows = []

for category, complaints in new_data.items():
    for text in complaints:
        rows.append({
            "text": text,
            "category": category
        })

new_df = pd.DataFrame(rows)

df = pd.concat([df, new_df], ignore_index=True)

df.to_csv(file_path, index=False)

print("Dataset expanded successfully!")
print("Total rows:", len(df))
print("\nCategory counts:")
print(df["category"].value_counts())