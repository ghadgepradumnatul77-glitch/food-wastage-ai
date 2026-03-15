# Food Wastage AI - Hackathon Demo Guide

This document outlines the exact flow to present the EcoFridge AI system in a 3-minute pitch.

### 1. Preparation (Before Pitch)
Keep two terminal windows open and ready behind your browser.
**Terminal 1:**
```bash
cd FOODWASTAGE
uvicorn api.main:app --reload
```
**Terminal 2:**
```bash
cd FOODWASTAGE/frontend
npm run dev
```

### 2. The Pitch Flow
**Hook (0:00 - 0:30):**
- State the problem: Millions of tons of household food waste annually.
- Introduce EcoFridge: A seamless integration of Computer Vision and ML to turn a picture of a fridge into an actionable zero-waste dashboard.

**Technical Demo - Upload (0:30 - 1:15):**
- **Action:** Open `http://localhost:5173/`. Click "Scan Fridge Interior" and select a sample image from `datasets/demo_images/`.
- **Talk Track:** "Instead of manual logging, we use a YOLOv8 object detector to map coordinates and a ResNet CNN to classify freshness (Fresh, Ripe, or Spoiled) instantly."
- **Action:** Point out the green/yellow/red bounding boxes drawn on the Canvas element.

**Technical Demo - Intelligence (1:15 - 2:00):**
- **Action:** Scroll down to the Risk Assessment cards and Recipe Engine.
- **Talk Track:** "Our custom Random Forest model predicts which items are at risk of spoiling *today*. The system immediately routes those endangered ingredients into our semantic Recipe Engine."

**Technical Demo - Spoilage Simulator (2:00 - 2:30):**
- **Action:** Toggle **Demo Mode** ON in the top right. Click **Advance +2 Days**.
- **Talk Track:** "As days pass, notice the dashboard adapting. Bananas transition from green boxes (Low Risk) to red boxes (High Risk/Spoiled), and the recommended recipes automatically update to use them first."

**Impact & Conclusion (2:30 - 3:00):**
- **Action:** Scroll to the bottom Sustainability Hub (Recharts).
- **Talk Track:** "We aren't just saving food; we're preventing CO2 emissions. Here is the direct financial and environmental impact tracked over time. This is EcoFridge."

---
*For technical judges, run `python utils/performance_metrics.py` to show model evaluations.*
