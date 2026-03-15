"""
Stage 2 Food Classifier — Predicts specific food type from a detected category crop.
Example: fruit → apple / banana / grape
"""
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms, models
from PIL import Image
import os

class FoodClassifier:
    """Lightweight classifier: given a crop + category, predict specific food name"""
    
    def __init__(self):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # Specific food names per broad category
        self.category_foods = {
            'fruit':          ['apple', 'banana', 'orange', 'grape', 'strawberry', 'mango', 'pear', 'lemon'],
            'vegetable':      ['tomato', 'carrot', 'cucumber', 'spinach', 'onion', 'potato', 'broccoli', 'lettuce', 'pepper', 'cabbage'],
            'dairy':          ['milk', 'cheese', 'yogurt', 'butter', 'cream'],
            'drink':          ['juice', 'soda', 'water', 'smoothie', 'energy_drink'],
            'meat':           ['chicken', 'beef', 'pork', 'fish', 'sausage', 'ham'],
            'bread':          ['bread', 'toast', 'bagel', 'croissant', 'tortilla'],
            'packaged_food':  ['canned_food', 'chips', 'cereal', 'pasta', 'sauce', 'snack_bar'],
            'container':      ['tupperware', 'jar', 'bottle', 'box', 'bag'],
        }
        
        self.transform = transforms.Compose([
            transforms.Resize((128, 128)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    def classify(self, crop_pil, category):
        """
        Given a PIL crop image and a broad category, predict the specific food.
        Uses color/shape heuristics as fallback when no trained model is available.
        """
        foods = self.category_foods.get(category, [])
        if not foods:
            return category  # return the category itself as the name
        
        # Use intelligent heuristics based on color analysis of the crop
        return self._heuristic_classify(crop_pil, category, foods)
    
    def _heuristic_classify(self, crop_pil, category, foods):
        """Color + shape based heuristic classifier for demo"""
        import numpy as np
        try:
            img_np = np.array(crop_pil.resize((64, 64)))
            if img_np.ndim < 3:
                return foods[0]
            
            # Mean color in RGB
            r_mean = float(np.mean(img_np[:, :, 0]))
            g_mean = float(np.mean(img_np[:, :, 1]))
            b_mean = float(np.mean(img_np[:, :, 2]))
            
            if category == 'fruit':
                # Yellow → banana, Red → apple/strawberry, Orange → orange, Green → grape/pear
                if r_mean > 180 and g_mean > 160 and b_mean < 100:
                    return 'banana'
                elif r_mean > 160 and g_mean < 100:
                    return 'apple'
                elif r_mean > 180 and g_mean > 100 and g_mean < 160:
                    return 'orange'
                elif g_mean > r_mean and g_mean > 120:
                    return 'grape'
                else:
                    return 'apple'
                    
            elif category == 'vegetable':
                # Red → tomato/pepper, Orange → carrot, Green → spinach/broccoli/cucumber, Brown → potato/onion
                if r_mean > 160 and g_mean < 100:
                    return 'tomato'
                elif r_mean > 160 and g_mean > 100 and g_mean < 160:
                    return 'carrot'
                elif g_mean > r_mean and g_mean > 120:
                    if r_mean < 80:
                        return 'spinach'
                    else:
                        return 'cucumber'
                elif r_mean > 120 and g_mean > 100 and b_mean < 100:
                    return 'onion'
                else:
                    return 'potato'
                    
            elif category == 'dairy':
                # Very light/white → milk, Yellow → cheese/butter
                brightness = (r_mean + g_mean + b_mean) / 3
                if brightness > 200:
                    return 'milk'
                elif r_mean > 180 and g_mean > 160 and b_mean < 120:
                    return 'cheese'
                else:
                    return 'yogurt'
                    
            elif category == 'drink':
                # Orange → juice, Dark → soda, Clear → water
                if r_mean > 160 and g_mean > 100 and b_mean < 100:
                    return 'juice'
                elif (r_mean + g_mean + b_mean) / 3 < 80:
                    return 'soda'
                else:
                    return 'water'
                    
            elif category == 'meat':
                # Pink/red → chicken/beef, Brown → sausage
                if r_mean > 150 and g_mean < 120 and b_mean < 120:
                    return 'chicken'
                elif r_mean > 120 and g_mean > 80:
                    return 'ham'
                else:
                    return 'beef'
                    
            elif category == 'bread':
                return 'bread'
                
            elif category == 'packaged_food':
                return 'canned_food'
                
            elif category == 'container':
                return 'tupperware'

        except Exception:
            pass
        
        return foods[0]

    def get_all_foods(self):
        """Return flat list of all known specific foods"""
        all_foods = []
        for foods in self.category_foods.values():
            all_foods.extend(foods)
        return all_foods

if __name__ == "__main__":
    classifier = FoodClassifier()
    print(f"Food Classifier loaded with {len(classifier.get_all_foods())} specific foods across {len(classifier.category_foods)} categories")
