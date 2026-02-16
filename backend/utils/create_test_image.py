
from PIL import Image
import numpy as np
import os

def create_test_image():
    # Create a dummy image (green-ish for "healthy")
    img_data = np.zeros((224, 224, 3), dtype=np.uint8)
    img_data[:, :, 1] = 200 # Set Green channel
    
    img = Image.fromarray(img_data)
    img.save("test_leaf.jpg")
    print(f"✅ Created dummy test image: {os.path.abspath('test_leaf.jpg')}")

if __name__ == "__main__":
    create_test_image()
