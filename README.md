# EcoFridge AI System (V2 Dashboard)

An advanced, full-stack AI system designed to eliminate household food waste. It detects ingredients via Computer Vision, identifies their freshness status, predicts spoilage probabilities mathematically, and recommends actionable Zero-Waste recipes.

## Features Added in V2
* **Real YOLO Integration**: Full object detection and bounding box extraction within the API pipeline.
* **Cascading ML Pipeline**: YOLO detections are automatically cropped and fed into a PyTorch Freshness CNN.
* **Visual Bounding Boxes**: The interactive React Web app visually overlays detection boxes and real-time statuses using Canvas.
* **Spoilage Simulator**: A togglable "Demo Mode" allows presenters to manipulate storage duration to showcase how recipes and risks dynamically adapt as ingredients decay.
* **Advanced Impact Analytics**: Integrated *Recharts* to show comprehensive environmental factors including Monitored CO2 reductions and estimated Money Saved.

## System Architecture

![EcoFridge Architecture](C:\Users\pradu\.gemini\antigravity\brain\7a052163-75b2-45bd-9dbe-237546f6f206\foodwastage_system_diagram_1773517798096.png)

1. **User Dashboard (React):** Web Interface uploading Fridge photos.
2. **API Gateway (FastAPI):** Python Backend managing data and logic flows.
3. **FoodInferencePipeline (`utils/inference.py`):** Runs the initial image through `yolov8n` to extract spatial object coordinates.
4. **Freshness Classifer (`models/freshness_cnn.py`):** Extracts crops and categorizes into [fresh, ripe, spoiled].
5. **WastePredictor (`models/waste_prediction.py`):** Assigns numeric risk weighting per item using RandomForest logic.

## Setup Requirements

Install Python and NodeJS dependencies:
```bash
pip install -r requirements.txt torchvision ultralytics scikit-learn
pip install requests # For demo flow

cd frontend
npm install
npm install recharts lucide-react axios @tailwindcss/postcss tailwindcss
```

## How to Run System

1. **Terminal 1 (Backend Server):**
   ```bash
   uvicorn api.main:app --reload
   ```

2. **Terminal 2 (Frontend Interface):**
   ```bash
   cd frontend
   npm run dev
   ```
   *Dashboard available at http://localhost:5173/*

## Demo and Mock Scripts

### Programmatic Python Demo
Run the standalone pipeline script which simulates backend transactions end-to-end without needing the UI:
```bash
python demo/demo_flow.py
```

### Mock Dataset Generator
Use the dataset bootstrapper if you need empty directories configured to standard YOLO formatting:
## Online Deployment Guide

### Backend: Deploy to Render
1.  **Preparation**: Ensure `render.yaml`, `Procfile`, and `requirements.txt` are at the project root.
2.  **GitHub**: Push the entire project to a GitHub repository.
3.  **Create Web Service**:
    *   Connect your GitHub repo to Render.
    *   Render will automatically detect the settings from `render.yaml`.
    *   Alternatively, choose **Python** runtime and use start command: `uvicorn api.main:app --host 0.0.0.0 --port $PORT`.
4.  **Wait for Health Check**: The service will be alive once the `/health` endpoint returns `{"status": "running"}`.

### Frontend: Deploy to Vercel
1.  **GitHub**: (Same as backend) repo.
2.  **Create Project**:
    *   Connect repo to Vercel.
    *   **Root Directory**: Set to `frontend`.
    *   **Install Command**: `npm install`.
    *   **Build Command**: `npm run build`.
    *   **Output Directory**: `dist`.
3.  **Environment Variables**:
    *   Add `VITE_API_URL` and set its value to your **Render backend URL** (e.g., `https://your-app.onrender.com`).
4.  **Deploy**: Click deploy and verify the site connects to the API.

---

### Verification
- [x] **Health Endpoint**: Active at `/health`
- [x] **Lazy Loading**: Implemented in `api/main.py`
- [x] **CORS**: Configured for `*.vercel.app` and `*.onrender.com`
- [x] **Env Vars**: Frontend configured for dynamic API routing
