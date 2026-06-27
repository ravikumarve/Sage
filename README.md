# Study AI Assistant

An AI-powered study assistant web application that helps students learn, practice, and retain knowledge through interactive explanations, quizzes, summaries, and visual aids.

## Features

- **Concept Explanations** - Get clear explanations of any topic at your preferred level (beginner, intermediate, advanced)
- **Quiz Generation** - Create custom multiple-choice quizzes with adjustable difficulty
- **Note Summarization** - Transform lengthy notes into concise, digestible summaries
- **Interactive Chat** - Have follow-up conversations with the AI for deeper understanding (with persistent history)
- **Image Generation** - Generate educational illustrations to enhance learning
- **Dark Mode** - Toggle between light and dark themes
- **Rate Limit Feedback** - Visual countdown when API rate limit is reached

## Tech Stack

- **Backend**: Python 3 + Flask + Flask-CORS
- **Frontend**: Vanilla HTML/CSS/JavaScript (no build tools)
- **AI Provider**: Puter.com API (free, no API key required)
- **Styling**: CSS with CSS variables, Font Awesome icons

## Quick Start

### Prerequisites

- Python 3.8+
- Internet connection (for AI API calls)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd study

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```

### Access the App

Open your browser and navigate to: [http://localhost:5000](http://localhost:5000)

### Custom Port

```bash
PORT=8080 python app.py
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/explain` | Explain a concept |
| POST | `/api/quiz` | Generate quiz questions |
| POST | `/api/summarize` | Summarize notes |
| POST | `/api/chat` | Interactive chat |
| POST | `/api/generate_image` | Generate study image |

### Example API Calls

```bash
# Health check
curl http://localhost:5000/api/health

# Explain a concept
curl -X POST http://localhost:5000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"topic": "photosynthesis", "level": "beginner"}'

# Generate a quiz
curl -X POST http://localhost:5000/api/quiz \
  -H "Content-Type: application/json" \
  -d '{"topic": "World War II", "num_questions": 5, "difficulty": "medium"}'

# Summarize notes
curl -X POST http://localhost:5000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"notes": "Your study notes here..."}'

# Interactive chat
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Can you explain gravity?"}'
```

## Project Structure

```
study/
├── app.py           # Flask backend API server
├── index.html      # Single-page frontend
├── style.css       # All CSS styles
├── script.js       # Frontend JavaScript logic
├── requirements.txt  # Python dependencies
├── .env            # Environment variables (optional)
└── README.md       # This file
```

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
FLASK_DEBUG=False
FLASK_SECRET_KEY=your-secret-key-here
```

### Rate Limiting

The API enforces rate limiting:
- **30 requests per minute** per user (IP-based)
- Returns `429` status with `retry_after` when exceeded
- Visual countdown toast displayed in UI

### Rate Limiting

The API enforces rate limiting:
- **30 requests per minute** per user (IP-based)
- Returns `429` status with `retry_after` when exceeded

## Development

### Code Style

- **Python**: 4-space indentation, snake_case for functions/variables, PascalCase for classes
- **JavaScript**: 4-space indentation, camelCase for functions/variables, semicolons required
- **CSS**: 4-space indentation, kebab-case for class names

### Adding New Features

1. Add API method to `StudyAssistant` class in `app.py`
2. Create Flask route with validation
3. Add frontend function in `script.js`
4. Add UI element in `index.html`
5. Add styles in `style.css` if needed

## Security Notes

- Never expose API keys in frontend code
- All user input is sanitized before processing
- Rate limiting prevents abuse
- No database - all state is ephemeral

## Troubleshooting

### Common Issues

**Connection errors**
- Ensure you have an active internet connection
- Check if Puter.com API is accessible

**Rate limit exceeded**
- Wait 60 seconds before making new requests
- The limit resets automatically

**Port already in use**
- Change the port: `PORT=8080 python app.py`

## License

MIT License
