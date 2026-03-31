import { useState, useEffect, useRef } from 'react';

// ============================================
// VOICE TYPING
// Speech-to-text with waveform visualization
// ============================================

export default function VoiceTyping({ isOpen, onClose, onTranscript }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState('');
  const [volume, setVolume] = useState(0);
  const recognitionRef = useRef(null);
  const animFrameRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);

  // Check if SpeechRecognition is available
  const SpeechRecognition = typeof window !== 'undefined'
    ? (window.SpeechRecognition || window.webkitSpeechRecognition)
    : null;

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  const startListening = async () => {
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    setError('');
    setTranscript('');
    setInterimText('');

    try {
      // Start audio visualization
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const updateVolume = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setVolume(average / 255);
        animFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();
    } catch (err) {
      // Mic access denied, continue without visualization
      console.warn('Microphone access denied for visualization:', err);
    }

    // Start speech recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += t;
        } else {
          interimText += t;
        }
      }

      if (finalText) {
        setTranscript((prev) => prev + finalText);
      }
      setInterimText(interimText);
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setError('No speech detected. Try again.');
      } else if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone access.');
      } else {
        setError(`Error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsListening(false);
    setVolume(0);
  };

  const handleUseText = () => {
    const fullText = transcript + interimText;
    if (fullText.trim()) {
      onTranscript(fullText.trim());
      onClose();
    }
  };

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isOpen) return null;

  const fullText = transcript + (interimText ? interimText : '');
  const waveScale = 1 + volume * 2;

  return (
    <>
      <div className="voice-overlay" onClick={() => { stopListening(); onClose(); }} />
      <div className="voice-panel">
        <div className="voice-panel__handle" />

        {/* Waveform Visualization */}
        <div className="voice-wave-container">
          <div
            className={`voice-wave-ring ${isListening ? 'voice-wave-ring--active' : ''}`}
            style={{ transform: `scale(${waveScale})` }}
          />
          <div
            className={`voice-wave-ring voice-wave-ring--inner ${isListening ? 'voice-wave-ring--active' : ''}`}
            style={{ transform: `scale(${1 + volume * 1.5})` }}
          />
          <button
            className={`voice-mic-btn ${isListening ? 'voice-mic-btn--active' : ''}`}
            onClick={handleToggle}
          >
            {isListening ? '⏹' : '🎤'}
          </button>
        </div>

        {/* Status */}
        <div className="voice-status">
          {error ? (
            <span className="voice-status--error">{error}</span>
          ) : isListening ? (
            <span className="voice-status--listening">🔴 Listening... Speak now</span>
          ) : fullText ? (
            <span>Tap mic to continue, or use the text below</span>
          ) : (
            <span>Tap the microphone to start voice typing</span>
          )}
        </div>

        {/* Transcript Display */}
        <div className="voice-transcript">
          {fullText ? (
            <>
              <span className="voice-transcript__final">{transcript}</span>
              <span className="voice-transcript__interim">{interimText}</span>
            </>
          ) : (
            <span className="voice-transcript__placeholder">
              Your speech will appear here...
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="voice-actions">
          <button
            className="btn btn--primary btn--full"
            onClick={handleUseText}
            disabled={!fullText.trim()}
          >
            📝 Use This Text
          </button>
          <button className="btn btn--ghost btn--full" onClick={() => { stopListening(); onClose(); }}>
            Cancel
          </button>
        </div>

        {/* Browser Support Notice */}
        {!SpeechRecognition && (
          <div className="voice-notice">
            ⚠️ Voice typing requires Chrome, Edge, or Safari. Please switch browsers for this feature.
          </div>
        )}
      </div>
    </>
  );
}
