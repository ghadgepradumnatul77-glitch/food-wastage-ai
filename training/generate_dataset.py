import os
import random

def generate_dataset_structure():
    """
    Mock script to generate YOLO dataset structure for demo purposes.
    In a real scenario, this would scrape images Using BeautifulSoup/Requests
    and write bounding boxes dynamically.
    """
    base_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'datasets', 'food_images')
    os.makedirs(os.path.join(base_dir, 'images', 'train'), exist_ok=True)
    os.makedirs(os.path.join(base_dir, 'images', 'val'), exist_ok=True)
    os.makedirs(os.path.join(base_dir, 'labels', 'train'), exist_ok=True)
    os.makedirs(os.path.join(base_dir, 'labels', 'val'), exist_ok=True)
    
    classes = ['banana', 'apple', 'tomato', 'milk', 'egg', 'bread', 'spinach', 'onion', 'potato']
    
    # Create data.yaml
    yaml_content = f"""
path: ../datasets/food_images
train: images/train
val: images/val

nc: {len(classes)}
names: {classes}
    """
    with open(os.path.join(base_dir, 'data.yaml'), 'w') as f:
        f.write(yaml_content.strip())
        
    print(f"Dataset structure generated successfully at: {base_dir}")
    print("Run `python generate_dataset.py` to initiate image downloads.")

if __name__ == "__main__":
    generate_dataset_structure()
