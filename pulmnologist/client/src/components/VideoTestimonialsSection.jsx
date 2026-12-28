import React, { useState } from 'react';
import { Play, ShieldCheck } from 'lucide-react';
import { VideoPlayerModal } from './VideoPlayerModal.jsx';

export function VideoTestimonialsSection({ videos = [] }) {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <section className="section-pad testimonials-section" id="testimonials">
      <div className="container">
        <div className="section-header center">
          <span className="eyebrow-pill">
            <span className="eyebrow-dot" />
            Patient Stories &amp; Video Testimonials
          </span>
          <h2 className="section-title">
            Real Recovery Stories Shared With Consent
          </h2>
          <p className="section-subtitle">
            Watch genuine experiences from patients treated for asthma, COPD, and complex respiratory infections—published only with explicit signed patient consent.
          </p>
        </div>

        <div className="videos-grid">
          {videos.map((video) => (
            <article key={video.id} className="video-card">
              <div
                className="video-thumb-wrap"
                onClick={() => setActiveVideo(video)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setActiveVideo(video);
                }}
              >
                <img
                  src={video.thumbnail || '/images/patient-1.jpg'}
                  alt={video.title}
                  className="video-thumb-img"
                />
                <div className="video-play-overlay">
                  <button
                    type="button"
                    className="play-circle-btn"
                    aria-label={`Play patient story: ${video.title}`}
                  >
                    <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                  </button>
                </div>
                <span className="video-duration-tag">{video.duration || '01:45'}</span>
              </div>

              <div className="video-card-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="consent-badge">
                    <ShieldCheck size={13} />
                    Consent Verified
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--teal-700)' }}>
                    {video.condition}
                  </span>
                </div>

                <h3 style={{ margin: '0.25rem 0 0', fontSize: '1.06rem', color: 'var(--teal-950)', lineHeight: 1.35 }}>
                  “{video.title}”
                </h3>

                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-600)', flex: 1 }}>
                  {video.quote.length > 135 ? `${video.quote.slice(0, 135)}...` : video.quote}
                </p>

                <div
                  style={{
                    paddingTop: '0.65rem',
                    marginTop: '0.35rem',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--ink-700)',
                  }}
                >
                  <span>{video.patientLabel}</span>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--teal-800)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Watch Story →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
