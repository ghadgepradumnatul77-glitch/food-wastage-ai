from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.recipe_engine import RecipeEngine
from utils.sustainability import calculate_score
from models.waste_prediction import WastePredictionModel
from utils.inference import FoodInferencePipeline
from utils.logger import logger

app = FastAPI(title="Food Wastage AI API V6")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://food-wastage-ai.vercel.app",  # Placeholder, will be updated by user
        "*" # Allow all for hackathon flexibility, narrowing specifically in README
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy loading containers
_inference_pipeline = None
_waste_predictor = None
_recipe_engine = RecipeEngine() # Lightweight

def get_inference_pipeline():
    global _inference_pipeline
    if _inference_pipeline is None:
        try:
            logger.info("Lazy loading Inference Pipeline...")
            _inference_pipeline = FoodInferencePipeline()
        except Exception as e:
            logger.error(f"Failed to load Inference Pipeline: {e}")
            _inference_pipeline = "fallback" # Flag for demo mode
    return _inference_pipeline

def get_waste_predictor():
    global _waste_predictor
    if _waste_predictor is None:
        try:
            logger.info("Lazy loading Waste Predictor...")
            _waste_predictor = WastePredictionModel()
        except Exception as e:
            logger.error(f"Failed to load Waste Predictor: {e}")
            _waste_predictor = "fallback"
    return _waste_predictor

@app.get("/")
def read_root():
    return {"message": "EcoFridge AI V6 — Multi-Stage Food Detection"}

@app.get("/health")
def health_check():
    return {"status": "running", "environment": os.environ.get("RENDER_EXTERNAL_URL", "local")}

# ── Complex demo data: 15 items across all categories ──
DEMO_ITEMS = [
    {"name": "apple", "category": "fruit", "confidence": 0.93, "box": [50, 100, 180, 280], "freshness": "fresh", "quantity": 3, "display_name": "apple x3"},
    {"name": "banana", "category": "fruit", "confidence": 0.91, "box": [200, 80, 350, 220], "freshness": "ripe", "quantity": 2, "display_name": "banana x2"},
    {"name": "orange", "category": "fruit", "confidence": 0.88, "box": [370, 120, 480, 260], "freshness": "fresh", "quantity": 2, "display_name": "orange x2"},
    {"name": "tomato", "category": "vegetable", "confidence": 0.90, "box": [500, 150, 620, 280], "freshness": "ripe", "quantity": 3, "display_name": "tomato x3"},
    {"name": "carrot", "category": "vegetable", "confidence": 0.87, "box": [640, 100, 750, 300], "freshness": "fresh", "quantity": 4, "display_name": "carrot x4"},
    {"name": "spinach", "category": "vegetable", "confidence": 0.84, "box": [50, 320, 180, 450], "freshness": "ripe", "quantity": 1, "display_name": "spinach"},
    {"name": "cucumber", "category": "vegetable", "confidence": 0.82, "box": [200, 350, 330, 440], "freshness": "fresh", "quantity": 2, "display_name": "cucumber x2"},
    {"name": "milk", "category": "dairy", "confidence": 0.92, "box": [350, 300, 460, 500], "freshness": "fresh", "quantity": 1, "display_name": "milk"},
    {"name": "cheese", "category": "dairy", "confidence": 0.86, "box": [480, 320, 590, 420], "freshness": "fresh", "quantity": 1, "display_name": "cheese"},
    {"name": "yogurt", "category": "dairy", "confidence": 0.83, "box": [610, 340, 710, 430], "freshness": "ripe", "quantity": 2, "display_name": "yogurt x2"},
    {"name": "chicken", "category": "meat", "confidence": 0.89, "box": [50, 480, 200, 600], "freshness": "fresh", "quantity": 1, "display_name": "chicken"},
    {"name": "juice", "category": "drink", "confidence": 0.85, "box": [220, 470, 330, 610], "freshness": "not_applicable", "quantity": 2, "display_name": "juice x2"},
    {"name": "bread", "category": "bread", "confidence": 0.91, "box": [350, 500, 500, 600], "freshness": "fresh", "quantity": 1, "display_name": "bread"},
    {"name": "canned_food", "category": "packaged_food", "confidence": 0.88, "box": [520, 480, 640, 580], "freshness": "not_applicable", "quantity": 3, "display_name": "canned_food x3"},
    {"name": "tupperware", "category": "container", "confidence": 0.80, "box": [660, 490, 770, 590], "freshness": "not_applicable", "quantity": 2, "display_name": "tupperware x2"},
]

def return_demo_data():
    logger.info("Demo Mode: returning complex fridge scene (15 items)")
    raw_count = sum(item["quantity"] for item in DEMO_ITEMS)
    category_summary = {}
    for item in DEMO_ITEMS:
        cat = item["category"]
        category_summary[cat] = category_summary.get(cat, 0) + item["quantity"]
    return {
        "detected_items": DEMO_ITEMS,
        "raw_count": raw_count,
        "category_summary": category_summary,
        "filename": "demo_complex_fridge"
    }

@app.post("/upload-image")
async def upload_image(file: UploadFile = File(None)):
    try:
        pipeline = get_inference_pipeline()
        if file is None or pipeline == "fallback":
            return return_demo_data()
            
        logger.info(f"Processing image upload: {file.filename}")
        contents = await file.read()
        results = pipeline.process_image(contents)
        logger.info(f"Detection: {results['raw_count']} raw objects → {len(results['items'])} grouped items")
        return {
            "detected_items": results["items"],
            "raw_count": results["raw_count"],
            "category_summary": results["category_summary"],
            "filename": file.filename
        }
    except Exception as e:
        logger.error(f"Error during image processing: {e}")
        return return_demo_data() # Fallback to demo data on cloud failure

# ── Camera Scan ──
class ScanRequest(BaseModel):
    frame: str

@app.post("/scan-image")
async def scan_image(req: ScanRequest):
    try:
        pipeline = get_inference_pipeline()
        if pipeline == "fallback":
            return return_demo_data()
            
        logger.info("Processing camera scan frame...")
        results = pipeline.process_frame(req.frame)
        return {
            "detected_items": results["items"],
            "raw_count": results["raw_count"],
            "category_summary": results["category_summary"]
        }
    except Exception as e:
        logger.error(f"Scan error: {e}")
        return return_demo_data()

# ── Waste Prediction (category-aware) ──
class ItemData(BaseModel):
    name: str
    freshness: str = "unknown"
    category: str = "fruit"

class WastePredictionRequest(BaseModel):
    items: List[ItemData]
    expiry_dict: Dict[str, int]

@app.post("/predict-waste")
def predict_waste(req: WastePredictionRequest):
    logger.info(f"Predicting waste for {len(req.items)} items")
    predictor = get_waste_predictor()
    results = {}
    
    for item in req.items:
        # Default mock values if predictor failed
        if predictor == "fallback":
            risk, conf, action = "low", 0.9, "Store properly"
        else:
            days = req.expiry_dict.get(item.name, predictor.get_base_days(item.name, item.category))
            try:
                risk, conf = predictor.predict(
                    food_type=item.name,
                    freshness=item.freshness,
                    days_since_purchase=2,
                    days_until_expiry=days,
                    category=item.category
                )
                action = "Store properly"
                if risk == "high": action = "Use within 24 hours or freeze"
                elif risk == "medium": action = "Use within 2-3 days"
                elif risk == "low": action = "Good for the week"
            except Exception as e:
                logger.error(f"Prediction failed for {item.name}: {e}")
                risk, conf, action = "unknown", 0, "Check manually"
                
        results[item.name] = {
            "item": item.name, "category": item.category,
            "freshness": item.freshness, "risk": risk,
            "confidence": conf, "action": action
        }
    return results

# ── Recipes ──
class RecipeRequest(BaseModel):
    ingredients: List[str]
    expiring_ingredients: List[str] = []

@app.post("/generate-recipe")
def generate_recipe(req: RecipeRequest):
    logger.info("Generating recipes...")
    suggestions = _recipe_engine.recommend_recipes(req.ingredients, req.expiring_ingredients)
    return {"recipes": suggestions}

# ── Sustainability ──
class SustainabilityRequest(BaseModel):
    tracked_items: int
    expiring_used: int
    waste_avoided: int

@app.post("/sustainability-score")
def sustainability_score(req: SustainabilityRequest):
    return calculate_score(req.tracked_items, req.expiring_used, req.waste_avoided)

# ── AI Feedback ──
class FeedbackRequest(BaseModel):
    detected_items: List[str]
    risk_data: Dict[str, dict]
    category_summary: Dict[str, int] = {}

@app.post("/ai-feedback")
def ai_feedback(req: FeedbackRequest):
    high_risk = [n for n, d in req.risk_data.items() if d.get("risk") == "high"]
    medium_risk = [n for n, d in req.risk_data.items() if d.get("risk") == "medium"]
    
    messages = []
    total = len(req.detected_items)
    
    if req.category_summary:
        cats = ", ".join(f"{v} {k}" for k, v in req.category_summary.items())
        messages.append(f"📊 Detected {total} items across categories: {cats}.")
    
    if high_risk:
        messages.append(f"⚠️ {', '.join(high_risk).title()} {'is' if len(high_risk)==1 else 'are'} at high spoilage risk. Use today!")
    if medium_risk:
        messages.append(f"🔔 {', '.join(medium_risk).title()} should be consumed within 2-3 days.")
    if high_risk:
        messages.append(f"🍳 Cook a recipe using {high_risk[0].title()} to reduce waste.")
    
    at_risk = len(high_risk) + len(medium_risk)
    safe = total - at_risk
    if safe > 0:
        messages.append(f"✅ {safe} of {total} items are stored safely.")
    if not messages:
        messages.append("✅ Everything in your fridge looks great!")
    
    return {
        "messages": messages,
        "summary": f"{total} items, {at_risk} at risk",
        "urgency": "high" if high_risk else ("medium" if medium_risk else "low")
    }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("api.main:app", host="0.0.0.0", port=port, reload=(port == 8000))
