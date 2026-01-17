# app.py - Advanced Backend with Gemini LLM
# To run this:
# 1. Install libraries: pip install Flask Flask-Cors requests
# 2. Get a Gemini API Key from Google AI Studio.
# 3. Run from terminal: python app.py

from flask import Flask, request, jsonify
from flask_cors import CORS
import datetime
import requests
import json
import os

# --- Initialize the Flask App ---
app = Flask(__name__)
CORS(app)

# --- Configuration ---
# IMPORTANT: Get your API key from Google AI Studio and set it as an environment variable
# or replace "YOUR_GEMINI_API_KEY" with your actual key.
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "YOUR_GEMINI_API_KEY")
GEMINI_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"

# --- Core Calculation Functions (still useful for the prompt) ---

def calculate_bmi(height_m, weight_kg):
    """Calculates Body Mass Index (BMI)."""
    if height_m <= 0 or weight_kg <= 0:
        return None
    return round(weight_kg / (height_m ** 2), 2)

def calculate_age(birth_year):
    """Calculates the current age of the user."""
    if not birth_year or birth_year > datetime.datetime.now().year:
        return None
    return datetime.datetime.now().year - birth_year

# --- NEW: Function to generate recommendations using Gemini LLM ---

def generate_llm_recommendations(profile, age, bmi):
    """
    Constructs a prompt and gets personalized recommendations from the Gemini API.
    """
    # 1. Construct a detailed prompt for the LLM
    prompt = f"""
    Act as an expert personalized healthcare advisor.
    A user has provided the following health profile:
    - Age: {age}
    - Gender: {profile.get('gender')}
    - Height: {profile.get('height_m')} meters
    - Weight: {profile.get('weight_kg')} kg
    - Calculated BMI: {bmi}
    - Activity Level: {profile.get('activity_level')}
    - Medical History:
        - Diabetes: {'Yes' if profile.get('medical_history', {}).get('has_diabetes') else 'No'}
        - Hypertension: {'Yes' if profile.get('medical_history', {}).get('has_hypertension') else 'No'}
    - Lifestyle:
        - Smoker: {'Yes' if profile.get('lifestyle', {}).get('is_smoker') else 'No'}
        - Average Sleep: {profile.get('lifestyle', {}).get('sleep_hours')} hours per night
        - Stress Level: {profile.get('lifestyle', {}).get('stress_level')}

    Based on this complete profile, provide a personalized health plan.
    Your response MUST be a valid JSON object, with no extra text before or after the JSON.
    The JSON object must have exactly these four keys: "Fitness Plan", "Dietary Advice", "Preventive Screenings", "Lifestyle Advice".
    Each key should have a value that is an array of strings. 
    
    IMPORTANT FORMATTING RULES:
    1. Each string in the array should be a single, standalone piece of advice.
    2. Do NOT use Markdown (no bolding **, no headers #). Keep the text plain and clean.
    3. Start each item with an action verb if possible.
    4. Keep each item concise (under 20 words).
    
    Example format:
    {{
        "Fitness Plan": ["Walk 30 minutes daily to improve cardiovascular health.", "Perform bodyweight squats 3 times a week."],
        "Dietary Advice": ["Reduce sodium intake to manage hypertension.", "Increase water consumption to 3 liters daily."],
        "Preventive Screenings": ["Schedule an annual physical exam.", "Monitor blood pressure weekly."],
        "Lifestyle Advice": ["Establish a consistent sleep schedule.", "Practice deep breathing for stress management."]
    }}
    """

    # 2. Prepare the payload for the Gemini API
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }

    # 3. Make the API call
    try:
        response = requests.post(GEMINI_API_URL, json=payload)
        response.raise_for_status()  # Raise an exception for bad status codes (4xx or 5xx)
        
        # 4. Extract and parse the JSON response from the model
        api_response_text = response.json()['candidates'][0]['content']['parts'][0]['text']
        
        # Clean the response to ensure it's valid JSON
        # The model sometimes wraps the JSON in ```json ... ```
        if api_response_text.strip().startswith('```json'):
            api_response_text = api_response_text.strip()[7:-3]

        recommendations = json.loads(api_response_text)
        return recommendations

    except requests.exceptions.RequestException as e:
        print(f"API request failed: {e}")
        return {"error": "Failed to connect to the recommendation service."}
    except (KeyError, IndexError, json.JSONDecodeError) as e:
        print(f"Failed to parse API response: {e}")
        print(f"Raw response text: {api_response_text}")
        return {"error": "Received an invalid response from the recommendation service."}


# --- Main API Endpoint ---
@app.route('/generate-plan', methods=['POST'])
def generate_plan():
    """
    This function is triggered when the frontend sends a POST request.
    """
    profile = request.get_json()
    age = calculate_age(profile.get('birth_year'))
    bmi = calculate_bmi(profile.get('height_m'), profile.get('weight_kg'))

    # Call the new LLM-based function
    recommendations = generate_llm_recommendations(profile, age, bmi)

    if "error" in recommendations:
        return jsonify(recommendations), 500

    return jsonify(recommendations)

# --- Run the App ---
if __name__ == '__main__':
    if GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        print("WARNING: You are using a placeholder API key.")
        print("Please get a Gemini API key from Google AI Studio and set it as an environment variable or in the script.")
    app.run(debug=True, port=5000)
