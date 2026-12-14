import pandas as pd

file_path = "data/complaints.csv"

# Load existing dataset
df = pd.read_csv(file_path)

print("Existing dataset size:", len(df))


additional_data = {

    "ROAD": [
        "A large pothole is present near the school",
        "Road surface has completely broken near the market",
        "Several potholes are making travel dangerous",
        "The road is damaged after heavy rain",
        "A deep hole has formed in the middle of the road",
        "The road needs immediate repair",
        "Broken pavement is causing problems for vehicles",
        "The road surface is badly cracked",
        "There are dangerous potholes near the hospital",
        "Vehicles are struggling because the road is damaged",
        "The main road is in very poor condition",
        "Road damage is causing accidents in our area"
    ],

    "WATER": [
        "There is no drinking water in our street",
        "Water supply has stopped completely",
        "Our houses are not receiving municipal water",
        "The drinking water pipe is leaking",
        "There is no water coming from the tap",
        "Water supply is unavailable since yesterday",
        "Our area is facing a drinking water shortage",
        "The water pipeline near our house is broken",
        "Residents are not getting drinking water",
        "Water pressure is extremely low in our area",
        "The municipal water connection is not working",
        "No water is reaching our homes"
    ],

    "STREET_LIGHT": [
        "The street light near our house is not working",
        "The road is completely dark because the street lamp is broken",
        "The lamp post is not functioning",
        "Street lights are switched off at night",
        "A street lamp has stopped working",
        "The light pole near the school is damaged",
        "There is no lighting on our street at night",
        "The street lamp needs immediate repair",
        "Several street lights are not working",
        "The lamp outside the building is broken",
        "The road has poor street lighting",
        "A broken street light is making the road unsafe"
    ],

    "SANITATION": [
        "Garbage has been dumped near our houses",
        "Waste has accumulated beside the road",
        "The garbage collection vehicle has not arrived",
        "The public dustbin is overflowing with waste",
        "Large amounts of garbage are lying in the street",
        "Waste has not been removed for several days",
        "The garbage collection service is delayed",
        "There is a huge pile of garbage near the market",
        "Plastic waste is scattered around the neighborhood",
        "The garbage bin near the school is full",
        "Uncollected waste is causing a bad smell",
        "Household garbage is accumulating on the roadside"
    ],

    "ELECTRICITY": [
        "There is no electricity in our neighborhood",
        "Our area has been without power since morning",
        "Frequent power cuts are affecting our street",
        "The electricity supply has stopped",
        "Power is going off repeatedly",
        "The electric connection is not working",
        "There is a power failure in our area",
        "Electricity has been unavailable for several hours",
        "The power supply is unstable",
        "There is a problem with the electric line",
        "The electricity pole has been damaged",
        "Our street is experiencing repeated power outages"
    ],

    "DRAINAGE": [
        "The drain near our house is blocked",
        "Dirty water is coming out of the blocked drain",
        "Sewage water is overflowing onto the street",
        "The drainage channel is completely clogged",
        "Rainwater is accumulating because the drain is blocked",
        "Waste is blocking the drainage pipe",
        "The open drain is overflowing",
        "Stagnant water is present because of poor drainage",
        "Sewage is spreading onto the road",
        "The drainage system needs immediate cleaning",
        "Water is overflowing from the roadside drain",
        "The drain is blocked and causing waterlogging"
    ],

    "TRAFFIC": [
        "The traffic signal at the junction is broken",
        "Traffic lights are not working",
        "A faulty signal is causing heavy traffic",
        "Vehicles are stuck because the signal is not working",
        "The junction traffic light has stopped working",
        "The traffic signal needs urgent repair",
        "A broken signal is causing congestion",
        "The signal pole at the junction is damaged",
        "Traffic is increasing because of the faulty signal",
        "The road signal is not functioning",
        "Vehicles cannot move properly because the signal is broken",
        "The traffic light failure is causing congestion"
    ]
}


rows = []

for category, complaints in additional_data.items():

    for text in complaints:

        # Avoid adding exact duplicates
        if not (
            (df["text"].str.lower() == text.lower()).any()
        ):
            rows.append({
                "text": text,
                "category": category
            })


new_df = pd.DataFrame(rows)

df = pd.concat(
    [df, new_df],
    ignore_index=True
)

df.to_csv(
    file_path,
    index=False
)

print("\nDataset improved successfully!")

print("Added rows:", len(new_df))
print("Total rows:", len(df))

print("\nCategory counts:")
print(df["category"].value_counts())