from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
import os
import time
from datetime import datetime, timedelta
from collections import defaultdict
from functools import wraps
from typing import Optional
import bleach
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder='.', static_url_path='')
app.secret_key = os.environ.get('FLASK_SECRET_KEY', os.urandom(24))
CORS(app, resources={r"/api/*": {"origins": "*"}})

PUTER_AI_API = "https://api.puter.com/v2/ai/chat/completions"
PUTER_IMAGE_API = "https://api.puter.com/v2/ai/images/generations"

RATE_LIMIT_PER_MINUTE = 30
request_timestamps = defaultdict(list)

ALLOWED_LEVELS = {'beginner', 'intermediate', 'advanced'}
ALLOWED_DIFFICULTIES = {'easy', 'medium', 'hard'}
MAX_NOTES_LENGTH = 1500
MAX_CHAT_HISTORY = 10


def sanitize_html(text: str) -> str:
    allowed_tags = ['p', 'strong', 'em', 'br', 'ul', 'ol', 'li']
    return bleach.clean(text, tags=allowed_tags, strip=True)


def check_rate_limit(user_id: str) -> bool:
    now = datetime.now()
    one_minute_ago = now - timedelta(minutes=1)
    request_timestamps[user_id] = [ts for ts in request_timestamps[user_id] if ts > one_minute_ago]
    
    if len(request_timestamps[user_id]) >= RATE_LIMIT_PER_MINUTE:
        return False
    
    request_timestamps[user_id].append(now)
    return True


def get_retry_after(user_id: str) -> int:
    if not request_timestamps[user_id]:
        return 0
    
    oldest = min(request_timestamps[user_id])
    next_available = oldest + timedelta(minutes=1)
    now = datetime.now()
    
    if next_available > now:
        return int((next_available - now).total_seconds())
    return 0


def rate_limit(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = request.remote_addr
        
        if not check_rate_limit(user_id):
            retry_after = get_retry_after(user_id)
            return jsonify({
                "success": False,
                "error": f"Please wait {retry_after} seconds.",
                "retry_after": retry_after,
                "rate_limited": True
            }), 429
        
        return f(*args, **kwargs)
    return decorated


def validate_topic(topic: Optional[str]) -> tuple[bool, str]:
    if not topic or not isinstance(topic, str):
        return False, "Topic is required"
    topic = topic.strip()
    if len(topic) < 2:
        return False, "Topic must be at least 2 characters"
    if len(topic) > 200:
        return False, "Topic must be less than 200 characters"
    return True, ""


def validate_notes(notes: Optional[str]) -> tuple[bool, str]:
    if not notes or not isinstance(notes, str):
        return False, "Notes are required"
    notes = notes.strip()
    if len(notes) < 10:
        return False, "Notes must be at least 10 characters"
    return True, ""


class StudyAssistant:
    def __init__(self) -> None:
        self.conversation_history: dict[str, list[dict]] = {}
    
    def call_puter_ai(self, prompt: str, max_tokens: int = 500) -> str:
        headers = {"Content-Type": "application/json"}
        
        payload = {
            "model": "gpt-3.5-turbo",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": max_tokens,
            "temperature": 0.7
        }
        
        try:
            response = requests.post(PUTER_AI_API, json=payload, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                if "choices" in data and len(data["choices"]) > 0:
                    return data["choices"][0]["message"]["content"]
                else:
                    return "AI response format unexpected."
            elif response.status_code == 429:
                return "Rate limit reached. Please wait a moment."
            else:
                return f"AI service error: {response.status_code}"
                
        except requests.exceptions.Timeout:
            return "Request timed out. Please try again."
        except requests.exceptions.ConnectionError:
            return "Connection error. Please check your internet connection."
        except requests.exceptions.RequestException as e:
            return f"Request error: {str(e)}"
        except json.JSONDecodeError:
            return "Invalid response from AI service."
    
    def explain_concept(self, topic: str, level: str = "beginner") -> dict:
        if level not in ALLOWED_LEVELS:
            level = "beginner"
        
        prompt = f"""
        You are a friendly study assistant. Explain '{topic}' to a {level} level student.
        Use simple language and everyday analogies.
        Keep it under 200 words.
        Make it engaging and helpful!
        """
        
        explanation = self.call_puter_ai(prompt)
        
        return {
            "success": True,
            "explanation": explanation,
            "formatted": self._format_response(explanation)
        }
    
    def generate_quiz(self, topic: str, num_questions: int = 5, difficulty: str = "medium") -> dict:
        if difficulty not in ALLOWED_DIFFICULTIES:
            difficulty = "medium"
        
        prompt = f"""
        Create {num_questions} {difficulty} level multiple-choice questions about '{topic}'.
        
        Format as JSON:
        {{
            "topic": "{topic}",
            "questions": [
                {{
                    "question": "Question text?",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correct_answer": "A",
                    "explanation": "Brief explanation"
                }}
            ]
        }}
        
        Only create {num_questions} questions.
        """
        
        response = self.call_puter_ai(prompt, max_tokens=800)
        
        try:
            if '```json' in response:
                json_str = response.split('```json')[1].split('```')[0]
            elif '```' in response:
                json_str = response.split('```')[1]
            else:
                start = response.find('{')
                end = response.rfind('}') + 1
                json_str = response[start:end]
            
            quiz_data = json.loads(json_str.strip())
            return {"success": True, "quiz": quiz_data}
            
        except (json.JSONDecodeError, ValueError, KeyError) as e:
            return {"success": True, "quiz": {
                "topic": topic,
                "questions": [{
                    "question": f"What is an important aspect of {topic}?",
                    "options": [
                        "Understanding basic concepts",
                        "Memorizing without understanding", 
                        "Ignoring practical applications",
                        "Learning advanced topics first"
                    ],
                    "correct_answer": "A",
                    "explanation": f"Understanding basic concepts is crucial when learning about {topic}."
                }]
            }}
    
    def summarize_notes(self, notes: str) -> dict:
        if len(notes) > MAX_NOTES_LENGTH:
            notes = notes[:MAX_NOTES_LENGTH] + "... [truncated]"
        
        prompt = f"""
        Summarize these study notes:
        
        {notes}
        
        Provide key concepts, important terms, and study tips.
        Keep it concise.
        """
        
        summary = self.call_puter_ai(prompt, max_tokens=600)
        
        return {
            "success": True,
            "summary": summary,
            "formatted": self._format_response(summary)
        }
    
    def chat_assist(self, user_id: str, message: str) -> dict:
        if user_id not in self.conversation_history:
            self.conversation_history[user_id] = []
        
        self.conversation_history[user_id].append({"role": "user", "content": message})
        
        if len(self.conversation_history[user_id]) > MAX_CHAT_HISTORY:
            self.conversation_history[user_id] = self.conversation_history[user_id][-MAX_CHAT_HISTORY:]
        
        messages = [
            {"role": "system", "content": "You are a friendly, patient study assistant. Keep responses concise (2-3 sentences) but helpful."}
        ]
        messages.extend(self.conversation_history[user_id][-4:])
        messages.append({"role": "user", "content": message})
        
        headers = {"Content-Type": "application/json"}
        payload = {
            "model": "gpt-3.5-turbo",
            "messages": messages,
            "max_tokens": 300,
            "temperature": 0.7
        }
        
        try:
            response = requests.post(PUTER_AI_API, json=payload, headers=headers, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                ai_response = data["choices"][0]["message"]["content"]
                
                self.conversation_history[user_id].append({"role": "assistant", "content": ai_response})
                
                return {
                    "success": True,
                    "response": ai_response,
                    "formatted": self._format_response(ai_response)
                }
            else:
                return {"success": False, "error": f"AI service error: {response.status_code}"}
                
        except requests.exceptions.Timeout:
            return {"success": False, "error": "Request timed out. Please try again."}
        except requests.exceptions.ConnectionError:
            return {"success": False, "error": "Connection error. Please check your internet connection."}
        except requests.exceptions.RequestException as e:
            return {"success": False, "error": f"Request error: {str(e)}"}
        except (json.JSONDecodeError, KeyError) as e:
            return {"success": False, "error": "Invalid response from AI service."}
    
    def generate_image(self, prompt: str) -> dict:
        enhanced_prompt = f"Educational illustration: {prompt}. Study guide style, clean, professional"
        
        payload = {
            "prompt": enhanced_prompt,
            "n": 1,
            "size": "512x512",
            "response_format": "url"
        }
        
        try:
            response = requests.post(PUTER_IMAGE_API, json=payload, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                if "data" in data and len(data["data"]) > 0:
                    return {
                        "success": True,
                        "image_url": data["data"][0]["url"]
                    }
            
            return {"success": False, "error": "Image generation failed. Please try again."}
            
        except requests.exceptions.Timeout:
            return {"success": False, "error": "Request timed out. Please try again."}
        except requests.exceptions.RequestException as e:
            return {"success": False, "error": f"Request error: {str(e)}"}
    
    def _format_response(self, text: str) -> str:
        formatted = sanitize_html(text)
        formatted = formatted.replace('**', '<strong>').replace('**', '</strong>')
        formatted = formatted.replace('*', '<em>').replace('*', '</em>')
        formatted = formatted.replace('\n\n', '</p><p>')
        formatted = formatted.replace('\n', '<br>')
        return f'<p>{formatted}</p>'


assistant = StudyAssistant()

@app.route('/')
def serve_frontend():
    return app.send_static_file('index.html')

@app.route('/api/explain', methods=['POST'])
@rate_limit
def explain_endpoint():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "error": "Invalid request format"})
    
    topic = data.get('topic', '')
    level = data.get('level', 'beginner')
    
    valid, error = validate_topic(topic)
    if not valid:
        return jsonify({"success": False, "error": error})
    
    if level not in ALLOWED_LEVELS:
        level = 'beginner'
    
    result = assistant.explain_concept(topic, level)
    return jsonify(result)

@app.route('/api/quiz', methods=['POST'])
@rate_limit
def quiz_endpoint():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "error": "Invalid request format"})
    
    topic = data.get('topic', '')
    num_questions = data.get('num_questions', 5)
    difficulty = data.get('difficulty', 'medium')
    
    valid, error = validate_topic(topic)
    if not valid:
        return jsonify({"success": False, "error": error})
    
    try:
        num_questions = min(max(int(num_questions), 1), 10)
    except (ValueError, TypeError):
        num_questions = 5
    
    if difficulty not in ALLOWED_DIFFICULTIES:
        difficulty = 'medium'
    
    result = assistant.generate_quiz(topic, num_questions, difficulty)
    return jsonify(result)

@app.route('/api/summarize', methods=['POST'])
@rate_limit
def summarize_endpoint():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "error": "Invalid request format"})
    
    notes = data.get('notes', '')
    
    valid, error = validate_notes(notes)
    if not valid:
        return jsonify({"success": False, "error": error})
    
    result = assistant.summarize_notes(notes)
    return jsonify(result)

@app.route('/api/chat', methods=['POST'])
@rate_limit
def chat_endpoint():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "error": "Invalid request format"})
    
    message = data.get('message', '')
    user_id = data.get('user_id', request.remote_addr)
    
    if not message or not isinstance(message, str):
        return jsonify({"success": False, "error": "Message is required"})
    
    if len(message.strip()) < 1:
        return jsonify({"success": False, "error": "Message cannot be empty"})
    
    if len(message) > 1000:
        return jsonify({"success": False, "error": "Message too long (max 1000 characters)"})
    
    result = assistant.chat_assist(user_id, message)
    return jsonify(result)

@app.route('/api/generate_image', methods=['POST'])
@rate_limit
def generate_image():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "error": "Invalid request format"})
    
    prompt = data.get('prompt', '')
    
    valid, error = validate_topic(prompt)
    if not valid:
        return jsonify({"success": False, "error": error})
    
    result = assistant.generate_image(prompt)
    return jsonify(result)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy", 
        "service": "Study AI Assistant",
        "ai_provider": "Puter.com (Free)"
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
