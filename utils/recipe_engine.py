class RecipeEngine:
    def __init__(self):
        self.recipes = [
            {"name": "Omelette", "ingredients": ["egg", "tomato", "onion", "spinach"], "waste_reduction": 35, "time": "15 min"},
            {"name": "French Toast", "ingredients": ["milk", "bread", "egg"], "waste_reduction": 40, "time": "20 min"},
            {"name": "Vegetable Stir Fry", "ingredients": ["spinach", "onion", "tomato", "potato", "carrot", "pepper"], "waste_reduction": 55, "time": "25 min"},
            {"name": "Chicken Salad", "ingredients": ["chicken", "lettuce", "tomato", "cucumber", "onion"], "waste_reduction": 50, "time": "15 min"},
            {"name": "Banana Bread", "ingredients": ["banana", "bread", "milk", "egg"], "waste_reduction": 45, "time": "45 min"},
            {"name": "Fruit Salad", "ingredients": ["apple", "banana", "orange", "grape", "strawberry"], "waste_reduction": 60, "time": "10 min"},
            {"name": "Fresh Juice Blend", "ingredients": ["juice", "apple", "banana", "orange"], "waste_reduction": 55, "time": "5 min"},
            {"name": "Tomato Soup", "ingredients": ["tomato", "onion", "carrot", "potato"], "waste_reduction": 45, "time": "35 min"},
            {"name": "Smoothie Bowl", "ingredients": ["banana", "milk", "apple", "yogurt", "strawberry"], "waste_reduction": 50, "time": "10 min"},
            {"name": "Spinach Frittata", "ingredients": ["spinach", "egg", "onion", "tomato", "cheese"], "waste_reduction": 45, "time": "20 min"},
            {"name": "Grilled Cheese", "ingredients": ["cheese", "bread", "butter"], "waste_reduction": 30, "time": "10 min"},
            {"name": "Chicken Wrap", "ingredients": ["chicken", "tortilla", "lettuce", "tomato", "cheese"], "waste_reduction": 50, "time": "15 min"},
            {"name": "Veggie Curry", "ingredients": ["potato", "carrot", "onion", "spinach", "tomato"], "waste_reduction": 55, "time": "40 min"},
            {"name": "Fish Tacos", "ingredients": ["fish", "tortilla", "cabbage", "tomato", "lemon"], "waste_reduction": 45, "time": "25 min"},
            {"name": "Pasta Primavera", "ingredients": ["pasta", "broccoli", "carrot", "pepper", "onion", "cheese"], "waste_reduction": 50, "time": "30 min"},
        ]

    def recommend_recipes(self, available_ingredients, expiring_ingredients=None):
        if not expiring_ingredients:
            expiring_ingredients = []

        available_set = set(i.lower() for i in available_ingredients)
        scoped_expiring = set(i.lower() for i in expiring_ingredients)
        scored_recipes = []

        for recipe in self.recipes:
            recipe_ings = set(i.lower() for i in recipe["ingredients"])
            common_ings = recipe_ings.intersection(available_set)
            
            score = len(common_ings)
            for ing in common_ings:
                if ing in scoped_expiring:
                    score += 2
                    
            if len(common_ings) > 0:
                scored_recipes.append({
                    "recipe": recipe["name"],
                    "ingredients": recipe["ingredients"],
                    "match_count": len(common_ings),
                    "total_needed": len(recipe_ings),
                    "missing": list(recipe_ings - available_set),
                    "score": score,
                    "waste_reduction": recipe.get("waste_reduction", 30),
                    "time": recipe.get("time", "20 min")
                })
        
        scored_recipes.sort(key=lambda x: x["score"], reverse=True)
        return scored_recipes
