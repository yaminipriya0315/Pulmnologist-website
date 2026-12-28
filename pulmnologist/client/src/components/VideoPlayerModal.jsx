import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
}

function parseDurationSeconds(durationStr) {
  if (!durationStr || !durationStr.includes(':')) return 90;
  const [m, s] = durationStr.split(':').map(Number);
  return (m || 0) * 60 + (s || 0) || 90;
}

export function VideoPlayerModal({ video, onClose }) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [voiceActive, setVoiceActive] = useState(false);

  const totalSeconds = parseDurationSeconds(video?.duration);
  const youtubeUrl = getYoutubeEmbedUrl(video?.videoUrl);
  const hasRealVideoFile = Boolean(video?.videoUrl && !youtubeUrl);

  useEffect(() => {
    setPlaying(true);
    setElapsed(0);
    setVoiceActive(false);
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [video]);

  useEffect(() => {
    if (!video || youtubeUrl || hasRealVideoFile || !playing) return;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalSeconds) {
          setPlaying(false);
          return totalSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [video, youtubeUrl, hasRealVideoFile, playing, totalSeconds]);

  if (!video) return null;

  const progressPct = Math.min(100, Math.round((elapsed / totalSeconds) * 100));
  const highlights = video.highlights?.length
    ? video.highlights
    : [{ time: '00:00', text: video.quote }];
  const activeHighlightIndex = Math.min(
    highlights.length - 1,
    Math.floor((elapsed / Math.max(1, totalSeconds)) * highlights.length)
  );

  function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function toggleVoiceNarration() {
    if (!window.speechSynthesis) return;
    if (voiceActive) {
      window.speechSynthesis.cancel();
      setVoiceActive(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `${video.patientLabel}, treated for ${video.condition}. ${video.quote}`
      );
      utterance.rate = 0.95;
      utterance.onend = () => setVoiceActive(false);
      window.speechSynthesis.speak(utterance);
      setVoiceActive(true);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={video.title} onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
            <span className="consent-badge">
              <ShieldCheck size={14} />
              Shared With Patient Consent
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-600)', fontWeight: 600 }}>
              {video.condition}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video modal"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: '1px solid var(--border-subtle)',
              background: '#fff',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ background: '#072225', position: 'relative' }}>
          {youtubeUrl ? (
            <div style={{ aspectRatio: '16 / 9' }}>
              <iframe
                src={youtubeUrl}
                title={video.title}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : hasRealVideoFile ? (
            <video
              src={video.videoUrl}
              poster={video.thumbnail}
              controls
              autoPlay
              style={{ width: '100%', maxHeight: 440, display: 'block' }}
            />
          ) : (
            <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden' }}>
              <img
                src={video.thumbnail}
                alt={video.patientLabel}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: playing ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 10s ease-out',
                  filter: 'brightness(0.84)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(7,34,37,0.12) 0%, rgba(7,34,37,0.84) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '1.5rem',
                  color: '#ffffff',
                }}
              >
                <div
                  style={{
                    background: 'rgba(9, 44, 48, 0.78)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: '14px',
                    padding: '1rem 1.2rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', color: '#9edfd8', fontWeight: 700, marginBottom: '0.25rem' }}>
                    PATIENT TESTIMONIAL CAPTION · {highlights[activeHighlightIndex]?.time}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', lineHeight: 1.35 }}>
                    {highlights[activeHighlightIndex]?.text}
                  </div>
                </div>

                {/* Scrubber & Controls */}
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  <input
                    type="range"
                    min={0}
                    max={totalSeconds}
                    value={elapsed}
                    onChange={(e) => setElapsed(Number(e.target.value))}
                    aria-label="Testimonial playback timeline"
                    style={{ width: '100%', accentColor: '#7cc0ba', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: '#ffffff', color: 'var(--teal-950)' }}
                        onClick={() => setPlaying((p) => !p)}
                      >
                        {playing ? <Pause size={15} /> : <Play size={15} />}
                        {playing ? 'Pause' : 'Play'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
                        onClick={() => {
                          setElapsed(0);
                          setPlaying(true);
                        }}
                      >
                        <RotateCcw size={14} />
                      </button>
                      <span style={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums', opacity: 0.9 }}>
                        {formatTime(elapsed)} / {video.duration || formatTime(totalSeconds)}
                      </span>
                    </div>

                    {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
                        onClick={toggleVoiceNarration}
                      >
                        {voiceActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
                        {voiceActive ? 'Stop Narration' : 'Listen to Story'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '1.4rem 1.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.6rem' }}>
            <div>
              <h3 className="serif-title" style={{ margin: 0, fontSize: '1.45rem' }}>
                {video.title}
              </h3>
              <div style={{ fontSize: '0.88rem', color: 'var(--ink-600)', marginTop: '0.2rem' }}>
                {video.patientLabel} · Consent Verified on {video.consentDate}
              </div>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--emerald-700)', fontWeight: 600 }}>
              <CheckCircle2 size={16} />
              Authentic Patient Consent On File ({progressPct > 0 && !youtubeUrl && !hasRealVideoFile ? `${progressPct}%` : 'Verified'})
            </div>
          </div>
          <p style={{ margin: 0, color: 'var(--ink-700)', fontSize: '0.96rem' }}>
            “{video.quote}”
          </p>
        </div>
      </div>
    </div>
  );
}
