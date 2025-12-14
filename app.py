from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import os

app = Flask(__name__)

# Load model dan scaler
model_path = 'wine_quality_model.pkl'
scaler_path = 'wine_scaler.pkl'

if os.path.exists(model_path) and os.path.exists(scaler_path):
    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    print("Model dan scaler berhasil dimuat!")
else:
    raise FileNotFoundError("File model atau scaler tidak ditemukan. Jalankan notebook training terlebih dahulu.")

# Mapping kualitas ke deskripsi
quality_mapping = {
    3: "Sangat Buruk",
    4: "Buruk",
    5: "Cukup",
    6: "Baik",
    7: "Sangat Baik",
    8: "Premium"
}

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Ambil data dari form
        features = [
            float(request.form['fixed_acidity']),
            float(request.form['volatile_acidity']),
            float(request.form['citric_acid']),
            float(request.form['residual_sugar']),
            float(request.form['chlorides']),
            float(request.form['free_sulfur_dioxide']),
            float(request.form['total_sulfur_dioxide']),
            float(request.form['density']),
            float(request.form['pH']),
            float(request.form['sulphates']),
            float(request.form['alcohol'])
        ]
        
        # Validasi jumlah fitur
        if len(features) != 11:
            return jsonify({'error': 'Jumlah fitur tidak sesuai. Diperlukan 11 fitur.'}), 400
        
        # Preprocessing
        features_scaled = scaler.transform([features])
        
        # Prediksi
        prediction = model.predict(features_scaled)[0]
        
        # Format hasil
        result = {
            'quality_score': int(prediction),
            'quality_desc': quality_mapping.get(int(prediction), "Tidak Diketahui"),
            'features': features
        }
        
        return jsonify(result)
    
    except ValueError as e:
        return jsonify({'error': f'Input tidak valid: {str(e)}. Pastikan semua nilai numerik.'}), 400
    except Exception as e:
        return jsonify({'error': f'Error sistem: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)