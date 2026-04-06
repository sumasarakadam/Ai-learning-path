import faiss
import numpy as np
from sentence_transformers import SentenceTransformer
import os

class RAGService:
    def __init__(self, model_name='all-MiniLM-L6-v2'):
        self.model = SentenceTransformer(model_name)
        self.index = None
        self.documents = []
        self.dimension = 384 # Dimension for all-MiniLM-L6-v2

    def add_documents(self, docs):
        """Add documents to the FAISS index."""
        self.documents.extend(docs)
        embeddings = self.model.encode(docs)
        
        if self.index is None:
            self.index = faiss.IndexFlatL2(self.dimension)
        
        self.index.add(np.array(embeddings).astype('float32'))

    def search(self, query, top_k=3):
        """Search for top_k documents relevant to the query."""
        if self.index is None:
            return []
        
        query_embedding = self.model.encode([query])
        distances, indices = self.index.search(np.array(query_embedding).astype('float32'), top_k)
        
        results = []
        for i in range(len(indices[0])):
            idx = indices[0][i]
            if idx != -1:
                results.append({
                    "content": self.documents[idx],
                    "score": float(distances[0][i])
                })
        return results

# Singleton instance
rag_service = RAGService()
