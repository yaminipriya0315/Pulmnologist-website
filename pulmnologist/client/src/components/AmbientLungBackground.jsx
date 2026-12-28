import React from 'react';

export function AmbientLungBackground() {
  return (
    <div className="ambient-bg-layer" aria-hidden="true">
      {/* Layered soft atmospheric gradient orbs */}
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-orb ambient-orb-3" />

      {/* Subtle dotted respiratory grid texture */}
      <div className="ambient-grid-pattern" />

      {/* Gentle airflow sine wave lines */}
      <svg
        className="ambient-wave ambient-wave-top"
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 120C220 40 420 200 720 120C1020 40 1240 180 1440 100"
          stroke="rgba(19, 87, 94, 0.08)"
          strokeWidth="2"
        />
        <path
          d="M0 155C260 95 480 210 760 135C1040 60 1260 195 1440 125"
          stroke="rgba(42, 141, 136, 0.07)"
          strokeWidth="1.5"
          strokeDasharray="8 10"
        />
      </svg>

      {/* Large floating breathing lungs silhouette */}
      <svg
        className="ambient-lungs-art ambient-lungs-primary"
        viewBox="0 0 360 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Trachea & bronchi */}
        <path
          d="M180 24V128"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M180 56H180M172 48H188M172 68H188M172 88H188"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.5"
        />
        {/* Left bronchus */}
        <path
          d="M180 122C155 130 134 146 116 168"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M136 146C116 146 98 156 86 172"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M126 158C118 182 106 208 92 228"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M148 136C140 162 142 192 134 218"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Right bronchus */}
        <path
          d="M180 122C205 130 226 146 244 168"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M224 146C244 146 262 156 274 172"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M234 158C242 182 254 208 268 228"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M212 136C220 162 218 192 226 218"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Left lung lobe */}
        <path
          className="lung-lobe-left"
          d="M164 114C144 96 106 102 82 132C58 162 48 214 56 254C62 284 86 296 114 288C138 281 158 264 162 232C166 196 168 152 164 114Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="3"
        />

        {/* Right lung lobe */}
        <path
          className="lung-lobe-right"
          d="M196 114C216 96 254 102 278 132C302 162 312 214 304 254C298 284 274 296 246 288C222 281 202 264 198 232C194 196 192 152 196 114Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="3"
        />

        {/* Subtle alveolar dots */}
        <circle cx="96" cy="184" r="5" fill="currentColor" opacity="0.35" />
        <circle cx="84" cy="212" r="4" fill="currentColor" opacity="0.28" />
        <circle cx="116" cy="240" r="6" fill="currentColor" opacity="0.3" />
        <circle cx="264" cy="184" r="5" fill="currentColor" opacity="0.35" />
        <circle cx="276" cy="212" r="4" fill="currentColor" opacity="0.28" />
        <circle cx="244" cy="240" r="6" fill="currentColor" opacity="0.3" />
      </svg>

      {/* Secondary gentle lungs watermark lower-left */}
      <svg
        className="ambient-lungs-art ambient-lungs-secondary"
        viewBox="0 0 360 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M180 34V128" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M164 114C144 96 106 102 82 132C58 162 48 214 56 254C62 284 86 296 114 288C138 281 158 264 162 232C166 196 168 152 164 114Z"
          stroke="currentColor"
          strokeWidth="3"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <path
          d="M196 114C216 96 254 102 278 132C302 162 312 214 304 254C298 284 274 296 246 288C222 281 202 264 198 232C194 196 192 152 196 114Z"
          stroke="currentColor"
          strokeWidth="3"
          fill="currentColor"
          fillOpacity="0.06"
        />
      </svg>
    </div>
  );
}
