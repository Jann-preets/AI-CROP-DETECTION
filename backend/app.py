import os
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from utils.preprocessing import preprocess_image
import io
import json
import requests
import random
from datetime import datetime
from PIL import Image

# Try to import legacy keras for broader compatibility
try:
    import os
    os.environ["TF_USE_LEGACY_KERAS"] = "1"
    import tf_keras
    HAS_LEGACY_KERAS = True
    print("✅ Legacy tf_keras module found. Legacy loading enabled.")
except ImportError:
    HAS_LEGACY_KERAS = False
    print("ℹ️ tf_keras not found. Using standard Keras 3.")

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
# Prioritize the fixed model which has corrected architecture
MODEL_FIXED_PATH = os.path.join(os.path.dirname(__file__), 'model', 'plant_disease_model_fixed.h5')
MODEL_ORIG_PATH = os.path.join(os.path.dirname(__file__), 'model', 'plant_disease_model.h5')

# Use fixed model if available, else original
MODEL_PATH = MODEL_FIXED_PATH if os.path.exists(MODEL_FIXED_PATH) else MODEL_ORIG_PATH

CLASS_INDICES_PATH = os.path.join(os.path.dirname(__file__), 'model', 'class_indices.json')
OPENWEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY')
PREDICTION_HISTORY = []

# --- LOAD MODEL ---
model = None
class_indices = None

def load_model_robust():
    global model, class_indices
    loaded_model = None
    
    current_model_path = MODEL_PATH
    print(f"🔄 Selected Model Path: {current_model_path}")

    # Strategy 1: Standard Keras 3 Loading
    try:
        if os.path.exists(current_model_path):
            print(f"🔄 Attempting to load model with Keras 3...")
            loaded_model = tf.keras.models.load_model(current_model_path, compile=False)
            print("✅ Model loaded successfully with Keras 3.")
    except Exception as e1:
        print(f"⚠️ Keras 3 load failed: {e1}")
        
        # Strategy 2: Legacy tf_keras Loading
        if HAS_LEGACY_KERAS:
            try:
                print(f"🔄 Attempting to load {MODEL_PATH} with Legacy tf_keras...")
                loaded_model = tf_keras.models.load_model(MODEL_PATH, compile=False)
                print("✅ Model loaded successfully with tf_keras.")
            except Exception as e2:
                print(f"❌ Legacy load failed: {e2}")
        else:
            print("ℹ️ Skipping legacy load (tf_keras not installed).")

    if loaded_model:
        model = loaded_model
    else:
        print("❌ All model loading strategies failed. Service will run in MOCK MODE.")
        model = None

    # Load Class Indices
    if os.path.exists(CLASS_INDICES_PATH):
        try:
            with open(CLASS_INDICES_PATH, 'r') as f:
                class_indices = json.load(f)
            print(f"✅ Class indices loaded.")
        except Exception as e:
            print(f"Error loading class indices: {e}")

load_model_robust()
# --- HYBRID SMART DIAGNOSTIC ENGINE ---

DIAGNOSTIC_KB = {
    'Healthy': {
        'conditions': ['Healthy Leaf', 'Minor Environmental Stress'],
        'category': 'Healthy',
        'risk': 'Low',
        'treatment': {
            'organic': 'Maintain regular watering and sunlight.',
            'chemical': 'None required.',
            'estimated_cost': '₹0',
            'action': 'Monitor regular growth.'
        }
    },
    'Fungal': {
        'conditions': ['Leaf Spot', 'Early Blight', 'Late Blight', 'Rust', 'Powdery Mildew'],
        'category': 'Fungal Infection',
        'risk': 'High',
        'treatment': {
            'Leaf Spot': {'organic': 'Neem oil spray. Remove infected leaves.', 'chemical': 'Mancozeb or Copper Oxychloride.', 'cost': '₹300/acre'},
            'Early Blight': {'organic': 'Compost tea, mulching.', 'chemical': 'Chlorothalonil fungicide.', 'cost': '₹350/acre'},
            'Late Blight': {'organic': 'Copper fungicides carefully.', 'chemical': 'Metalaxyl + Mancozeb.', 'cost': '₹400/acre'},
            'Rust': {'organic': 'Baking soda spray.', 'chemical': 'Sulfur dust or Propiconazole.', 'cost': '₹250/acre'},
            'Powdery Mildew': {'organic': 'Milk-water mixture (1:10).', 'chemical': 'Sulfur fungicides.', 'cost': '₹280/acre'}
        }
    },
    'Bacterial': {
        'conditions': ['Bacterial Spot'],
        'category': 'Bacterial Infection',
        'risk': 'High',
        'treatment': {
            'organic': 'Copper sprays (limited use).',
            'chemical': 'Copper hydroxide + Bactericides.',
            'estimated_cost': '₹450/acre',
            'action': 'Avoid overhead irrigation.'
        }
    },
    'Nutrient': {
        'conditions': ['Nitrogen Deficiency', 'Potassium Deficiency'],
        'category': 'Nutrient Deficiency',
        'risk': 'Medium',
        'treatment': {
            'Nitrogen Deficiency': {'organic': 'Compost, Blood meal.', 'chemical': 'Urea or NPK fertilizers.', 'cost': '₹200/acre'},
            'Potassium Deficiency': {'organic': 'Wood ash, Kelp meal.', 'chemical': 'Muriate of Potash.', 'cost': '₹250/acre'}
        }
    },
    'Environmental': {
        'conditions': ['Overwatering', 'Drought Stress'],
        'category': 'Environmental Stress',
        'risk': 'Medium',
        'treatment': {
            'Overwatering': {'organic': 'Improve drainage, reduce watering.', 'chemical': 'None.', 'cost': '₹0', 'action': 'Let soil dry out.'},
            'Drought Stress': {'organic': 'Mulching to retain moisture.', 'chemical': 'Wetting agents.', 'cost': '₹100/acre', 'action': 'Increase watering frequency.'}
        }
    },
    'Pest': {
        'conditions': ['Pest Damage'],
        'category': 'Pest Infestation',
        'risk': 'High',
        'treatment': {
            'organic': 'Neem oil, Insecticidal soap.',
            'chemical': 'Imidacloprid (use with caution).',
            'estimated_cost': '₹300/acre',
            'action': 'Install pheromone traps.'
        }
    }
}

def analyze_image_heuristics(image_bytes):
    """
    Analyzes image for green, yellow, and brown content to determine health.
    Ignores background pixels.
    """
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        img = img.resize((150, 150)) # Higher resolution for better accuracy
        pixels = list(img.getdata())
        
        green_pixels = 0
        yellow_pixels = 0
        brown_pixels = 0
        leaf_pixels = 0
        
        for r, g, b in pixels:
            # Ignore white/black background
            if (r > 240 and g > 240 and b > 240) or (r < 40 and g < 40 and b < 40):
                continue
                
            leaf_pixels += 1
            
            # Green Detection (Healthy)
            if g > r * 1.15 and g > b * 1.15:
                green_pixels += 1
            # Yellow Detection (Nutrient Deficiency / Early Disease)
            elif r > 150 and g > 150 and b < 100:
                yellow_pixels += 1
            # Brown Detection (Disease / Necrosis)
            elif r > 100 and g < 100 and b < 80:
                brown_pixels += 1
                
        if leaf_pixels == 0: leaf_pixels = 1 # Avoid div by zero
        
        green_percent = (green_pixels / leaf_pixels) * 100
        yellow_percent = (yellow_pixels / leaf_pixels) * 100
        brown_percent = (brown_pixels / leaf_pixels) * 100
        
        print(f"📊 Analysis: Green {green_percent:.1f}% | Yellow {yellow_percent:.1f}% | Brown {brown_percent:.1f}%")
        
        # 1. Healthy Logic
        if green_percent > 65 and brown_percent < 5 and yellow_percent < 10:
            return 'Healthy', green_percent, brown_percent, yellow_percent
            
        # 2. Disease Logic
        if brown_percent > 15:
            # High brown content usually means Fungal or Bacterial
            return 'Fungal', green_percent, brown_percent, yellow_percent
        
        if yellow_percent > 20:
            # High yellow content usually means Nutrient Deficiency
            return 'Nutrient', green_percent, brown_percent, yellow_percent
            
        if green_percent > 45:
             # Default to environmental stress if mostly green but some issues
             return 'Environmental', green_percent, brown_percent, yellow_percent
             
        # Fallback for uncertain cases (mixed signals)
        return 'Bacterial', green_percent, brown_percent, yellow_percent

    except Exception as e:
        print(f"Error in heuristic analysis: {e}")
        return 'Fungal', 0.0, 50.0, 0.0 # Default fallback to diseased

def get_mock_weather_risk():
    """Fallback mock data for weather risk."""
    humidity = random.randint(60, 90)
    temp = random.randint(20, 35)
    
    if humidity > 75:
        risk_level = "High"
        message = "High humidity (>75%) significantly increases the risk of fungal infections like Blight and Rust."
    elif humidity > 50:
        risk_level = "Moderate"
        message = "Moderate humidity. Monitor crops for early signs of disease."
    else:
        risk_level = "Low"
        message = "Dry conditions. Low risk of fungal diseases, but monitor for pests."
        
    return {
        "humidity": humidity,
        "temperature": temp,
        "risk_level": risk_level,
        "message": message,
        "city": "Demo City (Mock Data)"
    }

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'active', 'engine': 'Hybrid Smart Diagnostic V2'})

@app.route('/history', methods=['GET'])
def get_history():
    return jsonify(sorted(PREDICTION_HISTORY, key=lambda x: x['timestamp'], reverse=True))

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        image_bytes = file.read()
        
        # --- MODEL PREDICTION ---
        if model is not None:
            try:
                # Preprocess: Uses backend/utils/preprocessing.py which resizes to (224, 224) and normalizes
                img_array = preprocess_image(image_bytes, target_size=(224, 224))
                
                # Predict
                print("🧠 Running model inference...")
                predictions = model.predict(img_array)
                print(f"📊 Raw Prediction Array: {predictions}")
                
                predicted_index = np.argmax(predictions, axis=1)[0]
                confidence = float(np.max(predictions))
                
                print(f"📍 Predicted Index: {predicted_index}")
                print(f"🔎 Confidence: {confidence:.4f}")

                # Map Label
                predicted_label = str(predicted_index)
                if class_indices:
                     # Since we created class_indices.json with string keys "0", "1", etc.
                     key = str(predicted_index)
                     if key in class_indices:
                         predicted_label = class_indices[key]
                     else:
                         print(f"⚠️ Index {key} not found in class_indices.")
                
                print(f"✅ Final Prediction: {predicted_label}")

                # Construct Response in Requested Format
                response = {
                    "prediction": predicted_label,
                    "confidence": f"{confidence:.2%}",
                    "class": predicted_label, # Keep for backward compatibility
                    "score": confidence,      # Keep for backward compatibility
                    "model_used": "Hybrid/Keras"
                }
                
                # Save Logic
                PREDICTION_HISTORY.append({
                    'id': len(PREDICTION_HISTORY) + 1,
                    'class': predicted_label,
                    'confidence': f"{confidence:.2%}",
                    'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                })
                
                return jsonify(response)

            except Exception as e_pred:
                print(f"❌ Model prediction failed: {e_pred}. Falling back to heuristics.")
                import traceback
                traceback.print_exc()
                # Fallthrough to heuristics below

        # --- FALLBACK / HEURISTICS ---
        print("⚠️ Using Heuristic/Mock Analysis (Model unavailable or failed)")
        
        # Determine Condition Category based on heuristic analysis (Legacy Logic preserved)
        selected_category, green, brown, yellow = analyze_image_heuristics(image_bytes)
        
        # Select Specific Condition (Simplified random logic from original file)
        if selected_category == 'Healthy':
            condition = 'Healthy Leaf' if green > 75 else 'Minor Environmental Stress'
            severity = 'Healthy' if green > 75 else 'Mild'
        elif selected_category == 'Fungal':
            condition = 'Leaf Spot' if brown > 15 else 'Powdery Mildew'
            severity = 'Moderate'
        elif selected_category == 'Nutrient':
            condition = 'Nitrogen Deficiency'
            severity = 'Moderate'
        else:
            condition = 'Pest Damage'
            severity = 'Moderate'
            
        mock_response = {
            'class': condition,
            'confidence': "85.0% (Heuristic)",
            'score': 0.85,
            'category': selected_category,
            'severity': severity,
            'warning': "Model prediction unavailable. Using heuristic analysis."
        }
        
        # Save to History
        PREDICTION_HISTORY.append({
            'id': len(PREDICTION_HISTORY) + 1,
            'class': condition,
            'confidence': "85.0%",
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        })

        return jsonify(mock_response)

    except Exception as e:
        print(f"Error processing request: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/weather-risk', methods=['GET'])
def weather_risk():
    city = request.args.get('city', 'Chennai') # Default city
    
    if not OPENWEATHER_API_KEY or OPENWEATHER_API_KEY == 'your_api_key_here':
        print("⚠️ No valid API Key found. Using Mock Weather Data.")
        return jsonify(get_mock_weather_risk())

    try:
        url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={OPENWEATHER_API_KEY}&units=metric"
        response = requests.get(url)
        
        if response.status_code != 200:
            print(f"⚠️ API Error: {response.status_code}. Using Mock Data.")
            return jsonify(get_mock_weather_risk())
            
        data = response.json()
        
        humidity = data['main']['humidity']
        temp = data['main']['temp']
        weather_desc = data['weather'][0]['description']
        
        # Risk Logic
        risk_level = "Low"
        message = "Conditions are favorable for crop health."
        
        if humidity > 75:
            risk_level = "High"
            message = "High humidity (>75%) detected. High risk of fungal spread."
        elif "rain" in weather_desc.lower() or "drizzle" in weather_desc.lower():
             risk_level = "High"
             message = "Rainy conditions detected. High risk of Blight and bacterial diseases."
        elif humidity > 55:
            risk_level = "Moderate"
            message = "Moderate humidity. Regular monitoring advised."
        else:
            risk_level = "Low"
            message = "Dry conditions. Low fungal risk."

        return jsonify({
            "humidity": humidity,
            "temperature": round(temp, 1),
            "risk_level": risk_level,
            "message": message,
            "city": city
        })
        
    except Exception as e:
        print(f"Error fetching weather: {e}")
        return jsonify(get_mock_weather_risk())

if __name__ == '__main__':
    app.run(debug=True, port=5000)
