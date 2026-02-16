
import h5py
import json
import os

MODEL_H5_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.h5')

def fix_recursive(d):
    if isinstance(d, dict):
        # Fix 1: DTypePolicy -> string
        # If the dict represents a DTypePolicy object, return the name string instead
        if 'class_name' in d and d.get('class_name') == 'DTypePolicy':
            if 'config' in d and 'name' in d['config']:
                return d['config']['name'] # Return "float32" directly
        
        # Fix 2: batch_shape -> batch_input_shape (for legacy loading)
        # Modify in place, safe to do before iteration
        if 'batch_shape' in d and 'batch_input_shape' not in d:
             d['batch_input_shape'] = d.pop('batch_shape')

        # Recurse
        # Use list(d.items()) to allow modification during iteration
        for k, v in list(d.items()):
            d[k] = fix_recursive(v)
            
        return d
    elif isinstance(d, list):
        return [fix_recursive(i) for i in d]
    else:
        return d

def apply_fix():
    print(f"🔧 Patching Keras 3 artifacts in {MODEL_H5_PATH} config...")
    
    if not os.path.exists(MODEL_H5_PATH):
        print("❌ Model file not found.")
        return

    try:
        with h5py.File(MODEL_H5_PATH, 'r+') as f:
            if 'model_config' in f.attrs:
                config_str = f.attrs['model_config']
                if isinstance(config_str, bytes):
                    config_str = config_str.decode('utf-8')
                
                config = json.loads(config_str)
                
                # Apply fixes recursively
                new_config = fix_recursive(config)
                
                # Write back
                f.attrs['model_config'] = json.dumps(new_config).encode('utf-8')
                print("✅ Config patched (DTypePolicy removed, batch_shape renamed).")
            else:
                print("⚠️ No model_config found in h5 file.")
                
    except Exception as e:
        print(f"❌ Patch failed: {e}")

if __name__ == "__main__":
    apply_fix()
