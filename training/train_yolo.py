import ultralytics
from ultralytics import YOLO

def train_yolo_model(data_yaml="../datasets/food_images/data.yaml", epochs=50, imgsz=640, batch=16):
    """
    Train a YOLOv8 for detecting 9 food classes:
    banana, apple, tomato, milk, egg, bread, spinach, onion, potato
    """
    print(ultralytics.checks())
    
    # Load a pretrained model
    model = YOLO("yolov8n.pt")
    
    try:
        # Train the model
        results = model.train(
            data=data_yaml,
            epochs=epochs,
            imgsz=imgsz,
            batch=batch,
            name="food_detection_model"
        )
        print("Training completed successfully.")
        return results
    except Exception as e:
        print(f"Training failed: {e}")
        print("Make sure datasets/food_images/data.yaml is correctly formatted.")
        
def test_inference(image_path="demo_fridge.jpg"):
    try:
        # Try to load the best trained model, fallback to pretrained if not exist
        try:
            model = YOLO("runs/detect/food_detection_model/weights/best.pt")
        except:
            print("Custom model not found, using base YOLOv8n")
            model = YOLO("yolov8n.pt")
            
        # Predict
        results = model(image_path)
        
        # Display results
        for r in results:
            print(r.boxes)
    except Exception as e:
         print(f"Inference failed: {e}")

if __name__ == "__main__":
    print("YOLO Training Script Setup Ready. Uncomment below to start training.")
    # train_yolo_model()
    # test_inference()
