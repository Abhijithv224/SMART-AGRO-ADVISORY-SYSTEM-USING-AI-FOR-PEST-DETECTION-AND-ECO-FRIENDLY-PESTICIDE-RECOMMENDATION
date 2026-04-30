from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/health')
def health():
    return jsonify({"status": "ok", "message": "Minimal backend is working!"})

@app.route('/predict', methods=['POST'])
def predict():
    return jsonify({
        "prediction": {
            "predicted_class": "Minimal Test Mode",
            "confidence": 1.0
        },
        "pesticide_recommendations": [],
        "safety_guidelines": {}
    })

if __name__ == "__main__":
    print("🚀 MINIMAL BACKEND STARTING ON PORT 5000...")
    app.run(host="0.0.0.0", port=5000)
