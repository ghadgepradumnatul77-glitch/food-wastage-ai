import logging
import os
from datetime import datetime

os.makedirs('logs', exist_ok=True)
log_filename = f"logs/system_{datetime.now().strftime('%Y%m%d')}.log"

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_filename),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger("FoodWastageAPI")
