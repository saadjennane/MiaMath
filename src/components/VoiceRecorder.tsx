'use client';

import { useState, useRef, useCallback } from 'react';

interface VoiceRecorderProps {
  onTranscript: (transcript: string) => void;
  isDisabled?: boolean;
}

export default function VoiceRecorder({ onTranscript, isDisabled }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });

        setIsProcessing(true);
        try {
          const formData = new FormData();
          formData.append('audio', audioBlob, 'recording.webm');

          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) throw new Error('Transcription failed');

          const data = await response.json();
          onTranscript(data.transcript);
        } catch (error) {
          console.error('Transcription error:', error);
          onTranscript('');
        } finally {
          setIsProcessing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Microphone access error:', error);
    }
  }, [onTranscript]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center gap-3 py-6">
        <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-sm text-slate-500">Je transcris ton explication...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-6">
      {isRecording ? (
        <button
          onClick={stopRecording}
          className="w-full max-w-xs py-4 bg-green-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-green-200 active:bg-green-600 transition-colors touch-target flex items-center justify-center gap-3"
        >
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
          Vérifier mon raisonnement
        </button>
      ) : (
        <button
          onClick={startRecording}
          disabled={isDisabled}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all touch-target
            bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-200
            ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </svg>
        </button>
      )}
      <p className="text-sm text-slate-500">
        {isRecording ? 'En écoute...' : 'Appuie pour expliquer ton raisonnement'}
      </p>
      {isRecording && (
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          <p className="text-xs text-red-500 font-medium">Enregistrement en cours</p>
        </div>
      )}
    </div>
  );
}
