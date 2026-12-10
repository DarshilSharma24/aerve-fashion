import React from 'react'

/**
 * Custom geometric AERVÈ wordmark SVG matching the exact brand identity:
 * chevron Λ for A, wide precision E, R, V, and grave-accented È.
 */
export function BrandLogo({ className = 'h-5 w-auto', color = 'currentColor', ariaLabel = 'AERVÈ' }) {
  return (
    <svg
      viewBox="0 0 380 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      {/* Λ (A without crossbar) */}
      <path
        d="M6 62L36 14L66 62"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* E */}
      <path
        d="M90 15H136M90 15V61M90 38H130M90 61H136"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* R */}
      <path
        d="M162 61V15H194C204 15 211 20.5 211 28.5C211 36.5 204 41.5 194 41.5H162M191 41.5L213 61"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* V */}
      <path
        d="M236 15L265 61L294 15"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* È */}
      <path
        d="M322 15H368M322 15V61M322 38H362M322 61H368"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Grave accent */}
      <path
        d="M337 2L351 9.5"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="square"
      />
    </svg>
  )
}
