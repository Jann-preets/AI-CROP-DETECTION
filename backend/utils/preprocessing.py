import numpy as np
from PIL import Image
import io

def preprocess_image(image_bytes, target_size=(224, 224)):
    """
    Preprocess image for CNN model.
    1. Open image from bytes
    2. Convert to RGB
    3. Resize to target size
    4. Normalize pixel values (0-1)
    5. Expand dimensions for batch
    """
    if isinstance(image_bytes, bytes):
        image = Image.open(io.BytesIO(image_bytes))
    else:
        image = image_bytes

    if image.mode != "RGB":
        image = image.convert("RGB")
    
    image = image.resize(target_size)
    image_array = np.array(image)
    image_array = image_array / 255.0  # Normalize
    image_array = np.expand_dims(image_array, axis=0)  # Add batch dimension
    
    return image_array
