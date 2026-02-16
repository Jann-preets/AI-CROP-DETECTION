
import os
import numpy as np
import tensorflow as tf
import tf_keras # Use legacy keras for robust weight loading logic

# Force legacy
os.environ["TF_USE_LEGACY_KERAS"] = "1"

MODEL_H5_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.h5')
MODEL_FIXED_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model_fixed.h5')

def reconstruct_and_fix():
    print("🛠 Reconstructing model architecture from scratch...")
    
    # 1. Define Architecture matching the analysis
    # MobileNetV2 -> GlobalAveragePooling2D -> Dense(128) -> Dropout -> Dense(38)
    # Note: Previous inspection showed a dropout layer layer named "dropout_1"
    
    base_model = tf_keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights=None
    )
    # Important: The saved model might have a different name for the base layer
    # We saw "mobilenetv2_1.00_224" in the H5 file inspection.
    base_model._name = "mobilenetv2_1.00_224"

    x = base_model.output
    x = tf_keras.layers.GlobalAveragePooling2D(name='global_average_pooling2d_1')(x)
    x = tf_keras.layers.Dense(128, activation='relu', name='dense_2')(x)
    x = tf_keras.layers.Dropout(0.2, name='dropout_1')(x) # Common dropout rate, name matches config
    predictions = tf_keras.layers.Dense(38, activation='softmax', name='dense_3')(x)

    model = tf_keras.models.Model(inputs=base_model.input, outputs=predictions)
    
    print("🔄 Loading weights...")
    try:
        # Load weights by name. This skips the broken config parsing entirely.
        model.load_weights(MODEL_H5_PATH, by_name=True, skip_mismatch=True)
        print("✅ Weights loaded successfully.")
        
        # Verify predictions (basic sanity check)
        # Create a dummy image
        dummy_img = np.random.rand(1, 224, 224, 3).astype(np.float32)
        preds = model.predict(dummy_img)
        print(f"📊 Test prediction shape: {preds.shape} (Should be (1, 38))")
        
        # Save fresh
        print(f"💾 Saving fixed model to {MODEL_FIXED_PATH}...")
        model.save(MODEL_FIXED_PATH) # Save as standard H5, but clean config
        print("✅ Fixed model saved.")
        
    except Exception as e:
        print(f"❌ Reconstruction failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    reconstruct_and_fix()
