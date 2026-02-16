
import h5py
import json
import os

MODEL_H5_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.h5')

def inspect_mnv2():
    print(f"🔍 Inspecting layer configs in {MODEL_H5_PATH}...")
    
    with h5py.File(MODEL_H5_PATH, 'r+') as f: # r+ to patch if needed
        config_str = f.attrs['model_config']
        if isinstance(config_str, bytes):
            config_str = config_str.decode('utf-8')
        
        config = json.loads(config_str)
        layers = config['config']['layers']
        
        for layer in layers:
            # Check config of MobileNet layer
            if 'config' in layer and 'name' in layer['config']:
                 name = layer['config']['name']
                 if 'mobilenet' in name:
                     print(f"Found {name} config: {json.dumps(layer['config'], indent=2)}")

if __name__ == "__main__":
    inspect_mnv2()
