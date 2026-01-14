import asyncio
import json
import tempfile
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Whisper Model at module level (loads on import)
MODEL_SIZE = "tiny"
model = None

print(f"Loading Whisper Model ({MODEL_SIZE})...", flush=True)
try:
    from faster_whisper import WhisperModel
    # device="cpu" for compatibility, compute_type="int8" for speed
    model = WhisperModel(MODEL_SIZE, device="cpu", compute_type="int8")
    print("Whisper Model Loaded Successfully!", flush=True)
except Exception as e:
    print(f"Error loading Whisper model: {e}", flush=True)
    import traceback
    traceback.print_exc()

def transcribe_audio_sync(audio_path):
    """Synchronous function to transcribe audio file using Whisper."""
    if not model:
        return ""
    
    try:
        segments, info = model.transcribe(audio_path, beam_size=1, language="en")
        
        text_parts = []
        for segment in segments:
            text_parts.append(segment.text)
        
        return " ".join(text_parts).strip()
    except Exception as e:
        print(f"Transcription error: {e}", flush=True)
        import traceback
        traceback.print_exc()
        return ""

@app.websocket("/ws/audio")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected for Whisper transcription", flush=True)

    if not model:
        print("Model not loaded, closing connection", flush=True)
        await websocket.close(code=1011, reason="Whisper model not loaded")
        return

    audio_buffer = bytearray()
    BUFFER_LIMIT = 50000  # ~1.5 seconds of webm audio
    chunk_count = 0
    
    try:
        while True:
            data = await websocket.receive_bytes()
            audio_buffer.extend(data)
            chunk_count += 1
            
            if len(audio_buffer) >= BUFFER_LIMIT:
                print(f"Processing buffer ({len(audio_buffer)} bytes)...", flush=True)
                
                # Write to temp file
                with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp_file:
                    tmp_file.write(audio_buffer)
                    tmp_path = tmp_file.name
                
                audio_buffer.clear()
                
                # Run transcription in thread pool
                loop = asyncio.get_event_loop()
                transcript = await loop.run_in_executor(None, transcribe_audio_sync, tmp_path)
                
                # Clean up temp file
                try:
                    os.unlink(tmp_path)
                except:
                    pass
                
                if transcript:
                    print(f"Transcript: {transcript}", flush=True)
                    await websocket.send_text(json.dumps({
                        "transcript": transcript,
                        "is_final": True
                    }))
                else:
                    print("Empty transcript from this chunk", flush=True)

    except WebSocketDisconnect:
        print("Client disconnected", flush=True)
    except Exception as e:
        print(f"WebSocket error: {e}", flush=True)
        import traceback
        traceback.print_exc()
