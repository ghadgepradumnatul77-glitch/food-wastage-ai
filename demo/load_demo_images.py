import os
from PIL import Image, ImageDraw, ImageFont

base_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'datasets', 'demo_images')
os.makedirs(base_dir, exist_ok=True)

targets = ['banana', 'apple', 'tomato', 'milk', 'egg', 'bread', 'spinach', 'onion', 'potato']
# Colors map for a slightly better visual
colors = {
    'banana': '#FCD34D', 'apple': '#FCA5A5', 'tomato': '#EF4444', 
    'milk': '#F3F4F6', 'egg': '#FEF3C7', 'bread': '#D97706', 
    'spinach': '#10B981', 'onion': '#C084FC', 'potato': '#B45309'
}

def generate_local_dummy(keyword, idx):
    """
    Generates a localized, offline placeholder block using PIL for robust hackathon demos 
    without relying on external network requests (which can rate-limit/503).
    """
    filepath = os.path.join(base_dir, f"demo_{keyword}_{idx}.jpg")
    try:
        # Create a new image with a solid color background
        bg_color = colors.get(keyword, '#94A3B8')
        img = Image.new('RGB', (400, 400), color=bg_color)
        
        # Initialize drawing
        d = ImageDraw.Draw(img)
        
        # Add basic text
        text = keyword.upper()
        # Fallback to default PIL font
        try:
            d.text((150, 180), text, fill=(0,0,0))
        except:
            d.text((10, 10), text, fill=(0,0,0))
            
        img.save(filepath)
        print(f"Generated: {filepath}")
    except Exception as e:
        print(f"Error drawing {keyword}: {e}")

def generate_demo_pack():
    print(f"--- Generating Offline Demo Image Pack in {base_dir} ---")
    queue = targets + ['banana', 'tomato', 'bread', 'egg', 'apple']
    
    for i, item in enumerate(queue):
        generate_local_dummy(item, i)

    print("\n--- Generation Complete ---")
    print(f"Demo images are ready at {base_dir}")

if __name__ == "__main__":
    generate_demo_pack()
