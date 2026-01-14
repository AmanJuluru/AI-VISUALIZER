# 🎙️ Real-Time Speech-to-Text Visualizer

A web application that transcribes speech to text in real-time using **Whisper AI**. Speak into your microphone and watch your words appear on screen!

![Demo](https://img.shields.io/badge/Status-Working-green) ![React](https://img.shields.io/badge/Frontend-React-blue) ![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)

## ✨ Features

- 🎤 **Real-time transcription** - Speak and see text appear
- 🔒 **100% Local** - No API keys required, runs entirely on your machine
- 🌐 **Modern UI** - Beautiful dark-themed interface with gradient accents
- ⚡ **Fast** - Uses Whisper "tiny" model for quick responses

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | Python FastAPI + WebSocket |
| AI Model | [faster-whisper](https://github.com/guillaumekln/faster-whisper) (OpenAI Whisper) |

## 📋 Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **FFmpeg** (required by faster-whisper)
  - Windows: `winget install ffmpeg` or download from [ffmpeg.org](https://ffmpeg.org/download.html)
  - Mac: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

## 🚀 Installation

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/ai-teaching-visualizer.git
cd ai-teaching-visualizer
```

### 2. Setup Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
```

### 3. Setup Frontend
```bash
cd frontend
npm install
```

## ▶️ Running the Application

### Start Backend (Terminal 1)
```bash
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload
```
> **Note**: First run will download the Whisper model (~75MB)

### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

### Open in Browser
Navigate to: **http://localhost:5173**

## 📖 Usage

1. Click **"Start Recording"**
2. Allow microphone access when prompted
3. Speak clearly
4. Watch your words appear in the transcript area!
5. Click **"Stop Recording"** when done

> **Note**: There is a 1-3 second delay as Whisper processes audio in chunks.

## 🏗️ Architecture

```
┌─────────────┐      WebSocket      ┌─────────────┐
│   Browser   │ ──────────────────► │   FastAPI   │
│  (React)    │  audio/webm chunks  │   Backend   │
└─────────────┘                     └──────┬──────┘
       ▲                                   │
       │                                   ▼
       │ JSON transcript          ┌───────────────┐
       └──────────────────────────│ Whisper Model │
                                  │   (local)     │
                                  └───────────────┘
```

## 📁 Project Structure

```
ai-teaching-visualizer/
├── backend/
│   ├── main.py           # FastAPI WebSocket server
│   ├── requirements.txt  # Python dependencies
│   └── venv/            # Virtual environment (not in git)
├── frontend/
│   ├── src/
│   │   ├── App.tsx      # Main React component
│   │   └── index.css    # Tailwind styles
│   ├── package.json
│   └── ...
├── .gitignore
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

MIT License - feel free to use this project for any purpose.

---

Made with ❤️ using React, FastAPI, and Whisper AI
