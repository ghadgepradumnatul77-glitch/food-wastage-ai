import os
from diagrams import Diagram, Cluster, Edge
from diagrams.custom import Custom
from diagrams.onprem.client import User
from diagrams.onprem.compute import Server
from diagrams.programming.framework import React, FastAPI
from diagrams.generic.device import Mobile
from diagrams.onprem.mlops import Mlflow

docs_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'docs')
os.makedirs(docs_dir, exist_ok=True)
output_path = os.path.join(docs_dir, "architecture")

with Diagram("Food Wastage AI System Pipeline", show=False, filename=output_path, direction="LR"):
    user = User("User Dashboard")
    
    with Cluster("Frontend (Vite / React)"):
        react_ui = React("Web Interface")
        canvas = Mobile("Canvas Bounding Boxes")
        react_ui - Edge(label="Visualizes") - canvas
    
    with Cluster("Backend (FastAPI)"):
        api = FastAPI("API Gateway")
        recipe_engine = Server("Recipe Engine")
        sustainability = Server("Sustainability Engine")

    with Cluster("AI / ML Pipeline"):
        yolo = Mlflow("YOLOv8 Detection")
        cnn = Mlflow("Freshness CNN")
        rf = Mlflow("Waste Risk RF")

    user >> Edge(label="Upload Image") >> react_ui
    react_ui >> Edge(label="POST /upload-image") >> api
    
    api >> Edge(label="Finds Boxes") >> yolo
    yolo >> Edge(label="Crops Objects") >> cnn
    cnn >> Edge(label="(Ingredient, Freshness)") >> api
    
    api >> Edge(label="Calculates Risk") >> rf
    api >> Edge(label="Generates Meals") >> recipe_engine
    api >> Edge(label="Scores Impact") >> sustainability
    
    api >> Edge(label="JSON Response") >> react_ui
    
print(f"Architecture diagram generated at {output_path}.png")
