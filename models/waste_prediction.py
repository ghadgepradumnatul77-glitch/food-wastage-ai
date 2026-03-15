import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

class WastePredictionModel:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        
        # Broad food categories with spoilage profiles
        self.category_spoilage = {
            'fruit':          {'base_days': 5,  'spoil_rate': 'fast'},
            'vegetable':      {'base_days': 5,  'spoil_rate': 'fast'},
            'dairy':          {'base_days': 7,  'spoil_rate': 'medium'},
            'drink':          {'base_days': 14, 'spoil_rate': 'slow'},
            'meat':           {'base_days': 3,  'spoil_rate': 'very_fast'},
            'bread':          {'base_days': 5,  'spoil_rate': 'medium'},
            'packaged_food':  {'base_days': 90, 'spoil_rate': 'very_slow'},
            'container':      {'base_days': 30, 'spoil_rate': 'very_slow'},
        }
        
        # Specific food overrides (finer-grained than category)
        self.food_spoilage = {
            'banana': 4, 'apple': 7, 'orange': 10, 'grape': 4, 'strawberry': 3, 'mango': 5, 'pear': 5, 'lemon': 14,
            'tomato': 5, 'carrot': 14, 'cucumber': 5, 'spinach': 3, 'onion': 30, 'potato': 21, 'broccoli': 4, 'lettuce': 4, 'pepper': 7, 'cabbage': 10,
            'milk': 7, 'cheese': 14, 'yogurt': 10, 'butter': 30, 'cream': 5,
            'juice': 7, 'soda': 60, 'water': 365, 'smoothie': 2,
            'chicken': 2, 'beef': 3, 'pork': 3, 'fish': 2, 'sausage': 5, 'ham': 5,
            'bread': 5, 'toast': 3, 'bagel': 5, 'croissant': 3, 'tortilla': 14,
        }
        
        self.model_path = os.path.join(os.path.dirname(__file__), 'waste_rf_model.joblib')
        
    def get_base_days(self, food_name, category):
        """Get shelf life days for a food item, with fallback to category"""
        if food_name in self.food_spoilage:
            return self.food_spoilage[food_name]
        cat_info = self.category_spoilage.get(category, {'base_days': 7})
        return cat_info['base_days']

    def predict(self, food_type, freshness, days_since_purchase, days_until_expiry, category=None):
        """Enhanced risk prediction using freshness + temporal + category data"""
        # Immediate spoiled check
        if freshness == "spoiled":
            return "high", 0.95
        
        # Category-aware spoilage rate multiplier
        spoil_rate = 1.0
        if category:
            rate_map = {'very_fast': 2.0, 'fast': 1.5, 'medium': 1.0, 'slow': 0.5, 'very_slow': 0.2}
            cat_info = self.category_spoilage.get(category, {})
            spoil_rate = rate_map.get(cat_info.get('spoil_rate', 'medium'), 1.0)
        
        # Risk score calculation
        risk_score = 0
        
        # Expiry proximity (weighted by spoilage rate)
        if days_until_expiry <= 1:
            risk_score += 4 * spoil_rate
        elif days_until_expiry <= 3:
            risk_score += 2 * spoil_rate
        elif days_until_expiry <= 5:
            risk_score += 1 * spoil_rate
        
        # Freshness contribution
        if freshness == "ripe":
            risk_score += 1.5
        elif freshness == "fresh":
            risk_score -= 0.5
        
        # Purchase age penalty
        if days_since_purchase > 5:
            risk_score += 0.5
            
        # Thresholds
        if risk_score >= 3:
            return "high", min(0.95, 0.70 + risk_score * 0.03)
        elif risk_score >= 1:
            return "medium", 0.70
        else:
            return "low", 0.90

    def train(self, data_path='datasets/waste_data.csv'):
        try:
            df = pd.read_csv(data_path)
            X = df[['food_type', 'days_since_purchase', 'days_until_expiry']]
            y = df['risk_label']
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            self.model.fit(X_train, y_train)
            y_pred = self.model.predict(X_test)
            print("Accuracy:", accuracy_score(y_test, y_pred))
            joblib.dump(self.model, self.model_path)
        except FileNotFoundError:
            X_dummy = pd.DataFrame({'food_type': [0,1,2,3], 'days_since_purchase': [1,5,10,2], 'days_until_expiry': [10,5,1,14]})
            y_dummy = [0,1,2,0]
            self.model.fit(X_dummy, y_dummy)
            joblib.dump(self.model, self.model_path)

if __name__ == "__main__":
    predictor = WastePredictionModel()
    predictor.train(data_path="../datasets/waste_data.csv")
