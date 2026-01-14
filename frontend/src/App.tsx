import { useState, useRef, useEffect } from 'react';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("Closed");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const socket = new WebSocket("ws://localhost:8000/ws/audio");
      socketRef.current = socket;

      socket.onopen = () => {
        setConnectionStatus("Open");

        // Deepgram expects a specific mimeType or raw. 
        // Chrome/Firefox MediaRecorder default to different types. 
        // 'audio/webm' is safe for most modern browsers.
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.addEventListener('dataavailable', (event) => {
          if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
            socket.send(event.data);
          }
        });

        mediaRecorder.start(250); // Slice every 250ms
        setIsRecording(true);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const { transcript: newText, is_final } = data;

          if (is_final) {
            setTranscript(prev => prev + " " + newText);
            setInterimTranscript("");
          } else {
            setInterimTranscript(newText);
          }
        } catch (e) {
          console.error("Error parsing message", e);
        }
      };

      socket.onclose = () => {
        setConnectionStatus("Closed");
        setIsRecording(false);
        setInterimTranscript("");
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        socket.close();
      };

    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (socketRef.current) {
      socketRef.current.close();
    }
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setConnectionStatus("Closed");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 font-sans">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

      <h1 className="text-5xl font-extrabold mb-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 tracking-tight">
        AI Teaching Visualizer
      </h1>

      <div className="w-full max-w-4xl bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700">

        {/* Control Bar */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-6">
          <div className="flex gap-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 px-8 py-3 rounded-full font-bold shadow-lg transform transition hover:scale-105"
              >
                Start Recording
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 px-8 py-3 rounded-full font-bold shadow-lg transform transition hover:scale-105 animate-pulse"
              >
                Stop Recording
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-full border border-gray-700">
            <div className={`w-3 h-3 rounded-full ${connectionStatus === 'Open' ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`}></div>
            <span className={`text-sm font-semibold ${connectionStatus === 'Open' ? 'text-green-400' : 'text-red-400'}`}>
              {connectionStatus.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Output Areas */}
        <div className="space-y-6">
          <div className="relative">
            <label className="absolute -top-3 left-4 bg-gray-900 px-2 text-sm font-bold text-blue-400">
              LIVE TRANSCRIPT
            </label>
            <div className="w-full h-80 bg-gray-900/80 rounded-xl border border-gray-700 p-6 overflow-y-auto font-medium text-lg leading-relaxed shadow-inner">
              <span className="text-gray-100">{transcript}</span>
              <span className="text-gray-500 italic ml-1">{interimTranscript}</span>
            </div>
          </div>
        </div>

      </div>

      <p className="mt-8 text-gray-500 text-sm">Powered by Whisper</p>
    </div>
  );
}

export default App;
