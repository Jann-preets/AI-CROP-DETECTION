
import os
import tensorflow as tf
import h5py
import json

MODEL_H5_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.h5')
MODEL_KERAS_PATH = os.path.join(os.path.dirname(__file__), '../model/plant_disease_model.keras')

def fix_config_and_convert():
    print(f"🔧 Attempting to patch model config in {MODEL_H5_PATH}...")
    
    if not os.path.exists(MODEL_H5_PATH):
        print(f"❌ Error: Model file not found.")
        return

    try:
        patched = False
        with h5py.File(MODEL_H5_PATH, 'r+') as f:
            if 'model_config' in f.attrs:
                config_str = f.attrs['model_config']
                if isinstance(config_str, bytes):
                    config_str = config_str.decode('utf-8')
                
                config = json.loads(config_str)
                
                # Check layers for duplicates in inbound_nodes
                # Keras 2 config structure: config['config']['layers'] is a list
                layers = config['config']['layers']
                
                for layer in layers:
                    if 'inbound_nodes' in layer and len(layer['inbound_nodes']) > 0:
                        nodes = layer['inbound_nodes']
                        # Nodes can be [[['layer_name', 0, 0, {}]]] (list of list of list)
                        # Or [[['layer_name', 0, 0, {}], ['layer_name', 0, 0, {}]]] (Merged?)
                        
                        # In standard functional usage, nodes[0] is the list of incoming connections.
                        if isinstance(nodes[0], list):
                            incoming_connections = nodes[0]
                            # Check if we have duplicates in the connection list
                            # e.g. [['input_1', 0, 0, {}], ['input_1', 0, 0, {}]]
                            
                            # Simple check: identical connection params
                            unique_conns = []
                            seen_conns = set()
                            
                            for conn in incoming_connections:
                                # conn is usually [name, node_index, tensor_index] or similar
                                # make string key
                                conn_key = str(conn)
                                if conn_key not in seen_conns:
                                    unique_conns.append(conn)
                                    seen_conns.add(conn_key)
                            
                            if len(unique_conns) < len(incoming_connections):
                                print(f"⚠️ Found duplicate inbound nodes in layer '{layer['name']}'. Deduping...")
                                layer['inbound_nodes'][0] = unique_conns
                                patched = True
                
                if patched:
                    print("💾 Writing patched config back to h5 file...")
                    f.attrs['model_config'] = json.dumps(config).encode('utf-8')
                else:
                    print("✅ No duplicate inbound nodes found in config. Issue might be elsewhere.")

        if patched:
            print("🔄 Attempting to reload patched model...")
            model = tf.keras.models.load_model(MODEL_H5_PATH, compile=False)
            print("✅ Model loaded successfully!")
            model.save(MODEL_KERAS_PATH)
            print(f"✅ Model converted and saved to {MODEL_KERAS_PATH}")
        else:
            # If patch wasn't needed, try loading anyway (maybe previous attempts failed due to other reasons)
            print("🔄 Attempting load (maybe it works now?)...")
            model = tf.keras.models.load_model(MODEL_H5_PATH, compile=False)
            model.save(MODEL_KERAS_PATH)

    except Exception as e:
        print(f"❌ Fix failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    fix_config_and_convert()
