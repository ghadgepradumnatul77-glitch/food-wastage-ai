import os
import requests
import json
import time

API_URL = "http://localhost:8000"
DEMO_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'datasets', 'demo_images')

def run_auto_demo():
    print("="*50)
    print("     STARTING FOODWASTAGE AUTO-DEMO     ")
    print("="*50)
    
    if not os.path.exists(DEMO_DIR) or len(os.listdir(DEMO_DIR)) == 0:
        print("Error: No demo images found. Run `python load_demo_images.py` first.")
        return
        
    print(f"[1/6] Loading demo images from {DEMO_DIR}...\n")
    sample_images = [f for f in os.listdir(DEMO_DIR) if f.endswith('.jpg')][:3] # Test 3 max
    
    for img_name in sample_images:
        img_path = os.path.join(DEMO_DIR, img_name)
        print(f"--- Processing {img_name} ---")
        
        # 2. Food Detection
        print("[2/6] Running YOLOv8 Detection & Freshness Classification...")
        try:
            with open(img_path, 'rb') as f:
                res = requests.post(f"{API_URL}/upload-image", files={"file": f})
                data = res.json()
        except requests.exceptions.ConnectionError:
            print("FAILED: FastAPI Server is not running on port 8000.")
            return

        detected = data.get('detected_items', [])
        print(f"      Found {len(detected)} items.")
        for item in detected:
             print(f"      > {item['name'].capitalize()} (Conf: {item['confidence']}) - {item['freshness'].capitalize()}")
             
        item_names = [i['name'] for i in detected]
        
        # 4. Waste Prediction
        if item_names:
            print("[4/6] Predicting Waste Risk with RandomForest...")
            expiry_dict = {name: max(1, 5 - i) for i, name in enumerate(item_names)}
            
            risk_res = requests.post(f"{API_URL}/predict-waste", json={"ingredients": item_names, "expiry_dict": expiry_dict}).json()
            print(f"      Risk Assessment: {json.dumps(risk_res, indent=2)}")
            
            expiring_items = [name for name, val in risk_res.items() if val['risk'] in ['high', 'medium']]
            
            # 5. Recipe Generation
            print("[5/6] Generating Zero-Waste Recipes...")
            recipe_res = requests.post(f"{API_URL}/generate-recipe", json={"ingredients": item_names, "expiring_ingredients": expiring_items}).json()
            print(f"      Suggested: {[r['recipe'] for r in recipe_res.get('recipes', [])[:2]]}")
            
            # 6. Sustainability Score
            print("[6/6] Computing Sustainability Impact...")
            score_res = requests.post(f"{API_URL}/sustainability-score", json={
                "tracked_items": len(item_names), 
                "expiring_used": len(expiring_items), 
                "waste_avoided": len(expiring_items)
            }).json()
            
            # Formatted Output
            print("\n============ PIPELINE RESULT ============")
            print(json.dumps({
                 "image": img_name,
                 "detected": detected,
                 "sustainability_score": score_res['score'],
                 "co2_reduced_kg": score_res['co2_reduced']
            }, indent=2))
            print("=========================================\n")
            time.sleep(2)

if __name__ == "__main__":
    run_auto_demo()
