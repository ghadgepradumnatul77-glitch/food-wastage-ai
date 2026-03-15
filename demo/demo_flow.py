import requests
import time

API_URL = "http://localhost:8000"

def run_demo_pipeline():
    print("--- Starting FoodWastage Demo Pipeline ---")
    
    # 1. Upload mock data directly (since we can't easily send an image binary without an actual file)
    print("\n[Step 1] Requesting Image Processing...")
    # Mock fallback if system lacks models
    items = ["apple", "milk"]
    print(f"Detected items: {items}")
    
    time.sleep(1)
    
    # 2. Predict Waste Risk
    print("\n[Step 2] Predicting Waste Risk...")
    expiry_dict = {"apple": 3, "milk": 1}
    res = requests.post(f"{API_URL}/predict-waste", json={
        "ingredients": items,
        "expiry_dict": expiry_dict
    })
    print(f"Waste Risk Data: {res.json()}")
    
    time.sleep(1)
    
    # 3. Generate Recipe
    print("\n[Step 3] Generating Zero-Waste Recipes...")
    res = requests.post(f"{API_URL}/generate-recipe", json={
        "ingredients": items,
        "expiring_ingredients": ["milk"]
    })
    print(f"Recipes Suggested: {[r['recipe'] for r in res.json().get('recipes', [])]}")
    
    time.sleep(1)
    
    # 4. Sustainability Score
    print("\n[Step 4] Updating Sustainability Board...")
    res = requests.post(f"{API_URL}/sustainability-score", json={
        "tracked_items": 2,
        "expiring_used": 1,
        "waste_avoided": 1
    })
    print(f"New Score: {res.json().get('score')}")
    
    print("\n--- Demo Pipeline Complete ---")

if __name__ == "__main__":
    try:
        run_demo_pipeline()
    except requests.exceptions.ConnectionError:
        print("Failed to connect. Ensure FastAPI is running on port 8000.")
