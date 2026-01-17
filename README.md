# Personalized Healthcare System

A personalized health recommendation system powered by Google's Gemini AI. This application takes user health data (age, BMI, medical history, lifestyle) and generates a tailored health plan including fitness routines, dietary advice, preventative screenings, and lifestyle tips.

## Prerequisites

- Python 3.8+
- A Google Gemini API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

## Installation

1.  **Clone or Download** the project repository.
2.  **Navigate** to the project directory:
    ```bash
    cd "path/to/project"
    ```
3.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

## Configuration

1.  Open `app.py`.
2.  Find the `GEMINI_API_KEY` variable.
3.  Replace the placeholder or existing key with your own valid API key:
    ```python
    GEMINI_API_KEY = "YOUR_ACTUAL_API_KEY_HERE"
    ```
    *Alternatively, set it as an environment variable named `GEMINI_API_KEY`.*

## Running the Application

1.  **Start the Backend**:
    Run the following command in your terminal:
    ```bash
    python app.py
    ```
    You should see output indicating the server is running on `http://127.0.0.1:5000`.

2.  **Open the Frontend**:
    Open the `index.html` file in your web browser (double-click it or drag it into Chrome/Edge).

3.  **Generate Plan**:
    Fill out the form and click "Generate My Health Plan".

## troubleshooting

-   **Backend not running**: Make sure the terminal window with `python app.py` is open and showing "Running on...".
-   **API Key Error**: Ensure your API key is valid and has credits (the free tier is sufficient).
-   **Dependencies**: Ensure you installed the requirements using `pip install -r requirements.txt`.
