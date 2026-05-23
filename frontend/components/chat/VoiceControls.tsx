'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Mic, MicOff, Volume2, VolumeX, Square } from 'lucide-react'

// ─── Type declarations for Web Speech API ────────────────────
declare global {
  interface Window {
    webkitSpeechRecognition: any
    SpeechRecognition: any
  }
}

// ─── Waveform animation ──────────────────────────────────────
function Waveform() {
  return (
    <div className="flex items-center gap-[3px] h-5">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className="w-[3px] rounded-full bg-red-400"
          style={{
            animation: `waveBar 0.9s ease-in-out ${i * 0.12}s infinite alternate`,
            height: '6px',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes waveBar {
          from { height: 4px; opacity: 0.5; }
          to   { height: 18px; opacity: 1; }
        }
      `}</style>
    </div>
  )
}

// ─── Speaking animation (TTS active) ─────────────────────────
function SpeakerWave() {
  return (
    <div className="flex items-center gap-[2px] h-4">
      {[1, 2, 3].map(i => (
        <div
          key={i}
          className="w-[2.5px] rounded-full bg-indigo-400"
          style={{
            animation: `speakBar 0.6s ease-in-out ${i * 0.15}s infinite alternate`,
            height: '4px',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes speakBar {
          from { height: 3px; opacity: 0.4; }
          to   { height: 14px; opacity: 1; }
        }
      `}</style>
    </div>
  )
}

// ─── useVoice hook ────────────────────────────────────────────
export function useVoice({
  onTranscript,
  ttsEnabled,
}: {
  onTranscript: (text: string) => void
  ttsEnabled: boolean
}) {
  const [listening, setListening]   = useState(false)
  const [speaking, setSpeaking]     = useState(false)
  const [sttSupported, setSttSupported] = useState(true)
  const [ttsSupported, setTtsSupported] = useState(true)
  const recognitionRef = useRef<any>(null)
  const synthRef       = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    setSttSupported(!!SpeechRecognition)
    setTtsSupported('speechSynthesis' in window)
    synthRef.current = window.speechSynthesis || null
  }, [])

  const startListening = useCallback(() => {
    if (!sttSupported) return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const sr = new SpeechRecognition()
    sr.lang           = 'en-US'
    sr.continuous     = false
    sr.interimResults = false
    sr.maxAlternatives = 1

    sr.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript
      onTranscript(transcript)
    }
    sr.onend  = () => setListening(false)
    sr.onerror = () => setListening(false)

    recognitionRef.current = sr
    sr.start()
    setListening(true)
  }, [sttSupported, onTranscript])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  const toggleListening = useCallback(() => {
    if (listening) stopListening()
    else startListening()
  }, [listening, startListening, stopListening])

  const speak = useCallback((text: string) => {
    if (!ttsEnabled || !ttsSupported || !synthRef.current) return
    // Cancel any ongoing speech
    synthRef.current.cancel()

    // Strip markdown so TTS reads cleanly
    const clean = text
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`[^`]+`/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\n+/g, ' ')
      .trim()

    const utter = new SpeechSynthesisUtterance(clean)
    utter.rate   = 1.05
    utter.pitch  = 1.0
    utter.volume = 0.95
    // Prefer a natural-sounding voice if available
    const voices = synthRef.current.getVoices()
    const preferred = voices.find(v =>
      v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Enhanced')
    ) || voices[0]
    if (preferred) utter.voice = preferred

    utter.onstart = () => setSpeaking(true)
    utter.onend   = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    synthRef.current.speak(utter)
  }, [ttsEnabled, ttsSupported])

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel()
    setSpeaking(false)
  }, [])

  return {
    listening, speaking, sttSupported, ttsSupported,
    toggleListening, speak, stopSpeaking,
  }
}

// ─── MicButton ───────────────────────────────────────────────
export function MicButton({
  listening,
  sttSupported,
  onToggle,
}: {
  listening: boolean
  sttSupported: boolean
  onToggle: () => void
}) {
  if (!sttSupported) {
    return (
      <div title="Speech recognition not supported in this browser" className="text-slate-600 cursor-not-allowed">
        <MicOff size={17} />
      </div>
    )
  }

  return (
    <button
      id="voice-mic-btn"
      onClick={onToggle}
      title={listening ? 'Stop recording' : 'Dictate your message'}
      className={`relative transition-all ${listening ? 'text-red-400' : 'text-slate-500 hover:text-slate-300'}`}
    >
      {listening ? (
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping" />
            <MicOff size={17} className="relative" />
          </div>
          <Waveform />
        </div>
      ) : (
        <Mic size={17} />
      )}
    </button>
  )
}

// ─── TTSToggle (for chat header) ─────────────────────────────
export function TTSToggle({
  enabled,
  speaking,
  onToggle,
  onStop,
  supported,
}: {
  enabled: boolean
  speaking: boolean
  onToggle: () => void
  onStop: () => void
  supported: boolean
}) {
  if (!supported) return null

  if (speaking) {
    return (
      <button
        id="tts-stop-btn"
        onClick={onStop}
        title="Stop speaking"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400 transition-all"
      >
        <SpeakerWave />
        <Square size={10} />
        <span className="text-[11px]">Stop</span>
      </button>
    )
  }

  return (
    <button
      id="tts-toggle-btn"
      onClick={onToggle}
      title={enabled ? 'Disable voice responses' : 'Enable voice responses (TTS)'}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
        enabled
          ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/25'
          : 'bg-transparent border-[#2a2d3e] text-slate-500 hover:text-slate-300 hover:border-slate-600'
      }`}
    >
      {enabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
      <span className="text-[11px]">{enabled ? 'TTS On' : 'TTS Off'}</span>
    </button>
  )
}

// ─── VoiceStatusBar ──────────────────────────────────────────
export function VoiceStatusBar({
  listening,
  speaking,
}: {
  listening: boolean
  speaking: boolean
}) {
  if (!listening && !speaking) return null
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium animate-fade-in ${
      listening
        ? 'bg-red-500/10 border border-red-500/20 text-red-400'
        : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
    }`}>
      {listening && (
        <>
          <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          Listening… speak your query
        </>
      )}
      {speaking && (
        <>
          <SpeakerWave />
          AI is speaking…
        </>
      )}
    </div>
  )
}
