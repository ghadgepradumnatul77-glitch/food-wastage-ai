def calculate_score(tracked_count, expiring_used, waste_avoided_count):
    """
    Enhanced Sustainability Metric Engine
    Returns complex data structure for Recharts dashboard
    """
    base_score = 50 
    
    score = base_score + (tracked_count * 2)
    score += (waste_avoided_count * 10)
    score += (expiring_used * 5)
    
    final_score = min(100, max(0, score))
    
    # Mocking advanced analytics based on the actions
    prevented_percent = min(100, waste_avoided_count * 25)
    money_saved = float(waste_avoided_count * 4.50) # Avg $4.50 saved per item
    co2_reduced = float(waste_avoided_count * 1.8) # Avg 1.8 kg CO2 per item
    
    # Mock weekly trend data
    weekly_data = [
        {"name": "Mon", "score": max(50, final_score - 20)},
        {"name": "Tue", "score": max(50, final_score - 15)},
        {"name": "Wed", "score": max(50, final_score - 5)},
        {"name": "Thu", "score": max(50, final_score - 10)},
        {"name": "Fri", "score": max(50, final_score - 2)},
        {"name": "Sat", "score": final_score},
        {"name": "Sun", "score": final_score}
    ]
    
    return {
        "score": final_score,
        "prevented_percent": prevented_percent,
        "money_saved": round(money_saved, 2),
        "co2_reduced": round(co2_reduced, 1),
        "weekly_trend": weekly_data
    }
