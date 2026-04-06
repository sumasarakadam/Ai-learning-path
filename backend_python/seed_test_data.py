import requests
import json

BASE_URL = "http://localhost:8000"

def seed_data():
    documents = [
        "Python is a high-level, interpreted programming language known for its readability.",
        "Flask is a micro web framework written in Python.",
        "FAISS is a library for efficient similarity search and clustering of dense vectors.",
        "Scikit-learn provides simple and efficient tools for predictive data analysis.",
        "Transformers are a type of deep learning model that has revolutionized NLP.",
        "Pandas is a fast, powerful, flexible and easy to use open source data analysis and manipulation tool."
    ]
    
    payload = {"documents": documents}
    try:
        response = requests.post(f"{BASE_URL}/api/seed", json=payload)
        print(response.json())
    except Exception as e:
        print(f"Error seeding data: {e}")

if __name__ == "__main__":
    print("Note: Ensure the Flask server is running on http://localhost:8000 before running this script.")
    seed_data()
