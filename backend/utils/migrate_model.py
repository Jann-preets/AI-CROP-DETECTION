
import os
import tensorflow as tf
import tf_keras
import numpy as np

# Force legacy
os.environ["TF_USE_LEGACY_KERAS"] = "1"

MODEL_H5_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.h5')
MODEL_SM_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model_sm')

def migrate_reconstruct():
    print("🛠 Reconstructing model using tf_keras (Legacy) MobileNetV2...")
    try:
        # Reconstruct using tf_keras applications which matches the legacy weights structure
        base_model = tf_keras.applications.MobileNetV2(
            weights=None, 
            include_top=False, 
            input_shape=(224, 224, 3), 
            alpha=1.0
        )
        # Ensure the name matches what's in the h5 file (found "mobilenetv2_1.00_224")
        base_model._name = 'mobilenetv2_1.00_224'
        
        # Build the surrounding model
        inputs = tf_keras.Input(shape=(224, 224, 3))
        x = base_model(inputs)
        x = tf_keras.layers.GlobalAveragePooling2D()(x)
        x = tf_keras.layers.Dense(128, activation='relu', name='dense_2')(x)
        predictions = tf_keras.layers.Dense(38, activation='softmax', name='dense_3')(x)
        
        model = tf_keras.Model(inputs=inputs, outputs=predictions)
        
        print("🔄 Loading weights from h5 into reconstructed legacy model...")
        # Since we are using tf_keras, and h5 file likely matches legacy structure, this should work.
        # Use by_name=True to be safe given the nesting.
        model.load_weights(MODEL_H5_PATH, by_name=True, skip_mismatch=True)
        print("✅ Weights loaded via custom reconstruction (tf_keras).")
        
        # Save as TensorFlow SavedModel
        print(f"💾 Saving intermediate SavedModel to {MODEL_SM_PATH}...")
        model.save(MODEL_SM_PATH, save_format='tf')
        print("✅ SavedModel created.")
        
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    migrate_reconstruct()
