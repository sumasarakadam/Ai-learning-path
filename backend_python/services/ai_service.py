import os
import openai
from transformers import pipeline

class AIService:
    def __init__(self, model_name=None):
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.openai_model = os.getenv('OPENAI_MODEL', 'gpt-3.5-turbo')
        
        if self.openai_api_key:
            self.openai_client = openai.OpenAI(api_key=self.openai_api_key)
        else:
            self.openai_client = None

        # Hugging Face Pipeline for local inference
        self.hf_pipeline = pipeline("text-generation", model=model_name or "gpt2")

    def generate_response(self, prompt, use_openai=True):
        """Generate a response using either OpenAI or Hugging Face."""
        if use_openai and self.openai_client:
            try:
                response = self.openai_client.chat.completions.create(
                    model=self.openai_model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=150
                )
                return response.choices[0].message.content
            except Exception as e:
                return f"OpenAI Error: {str(e)}"
        else:
            try:
                results = self.hf_pipeline(prompt, max_length=150, num_return_sequences=1)
                return results[0]['generated_text']
            except Exception as e:
                return f"Hugging Face Error: {str(e)}"

# Singleton instance
ai_service = AIService()
