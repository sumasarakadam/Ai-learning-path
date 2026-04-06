import os
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from dotenv import load_dotenv
from services.rag_service import rag_service
from services.ai_service import ai_service

# Load environment variables from the parent directory's .env if it exists
load_dotenv(os.path.join(os.path.dirname(__file__), '..', 'backend', '.env'))

app = Flask(__name__)
CORS(app)

# Mock data for demonstration
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "Python AI Backend"})

@app.route('/api/query', methods=['POST'])
def query():
    data = request.json
    user_query = data.get('query', '')
    use_openai = data.get('useOpenAI', True)
    
    # 1. Retrieve context using RAG
    context_docs = rag_service.search(user_query)
    context_text = "\n".join([doc['content'] for doc in context_docs])
    
    # 2. Augment prompt
    prompt = f"Context:\n{context_text}\n\nQuestion: {user_query}\nAnswer:"
    
    # 3. Generate response
    answer = ai_service.generate_response(prompt, use_openai=use_openai)
    
    response = {
        "query": user_query,
        "answer": answer,
        "source_nodes": context_docs
    }
    return jsonify(response)

@app.route('/api/seed', methods=['POST'])
def seed_data():
    data = request.json
    docs = data.get('documents', [])
    if docs:
        rag_service.add_documents(docs)
        return jsonify({"status": "success", "message": f"Added {len(docs)} documents."})
    return jsonify({"status": "error", "message": "No documents provided."}), 400

if __name__ == '__main__':
    app.run(debug=True, port=8000)
