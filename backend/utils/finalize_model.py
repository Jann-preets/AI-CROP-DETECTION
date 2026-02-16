
import os
import tensorflow as tf

MODEL_SM_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model_sm')
MODEL_KERAS_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.keras')

def finalize():
    print(f"🔄 Loading SavedModel from {MODEL_SM_PATH} in Keras 3...")
    try:
        # Load using native Keras 3 (TensorFlow 2.16+)
        model = tf.keras.models.load_model(MODEL_SM_PATH, compile=False)
        print("✅ Model loaded in Keras 3.")
        
        print(f"💾 Saving as .keras format to {MODEL_KERAS_PATH}...")
        model.save(MODEL_KERAS_PATH)
        print("✅ Model migration complete!")
        
    except Exception as e:
        print(f"❌ Finalization failed: {e}")

if __name__ == "__main__":
    finalize()
