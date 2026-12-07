import React from 'react';
import './SuhailLogo.css';

/**
 * Suhail Animated Kashida Logo Component
 * @param {'ivory' | 'navy'} variant - 'ivory' for dark/welcome backgrounds, 'navy' for light Ivory backgrounds
 * @param {string} starSrc - Path to suhail_star_pure_clean.webp (or .png)
 */
export default function SuhailLogo({
  variant = 'ivory',
  starSrc = '/images/suhail_star_pure_clean.webp',
  className = '',
}) {
  return (
    <div className={`suhail-lockup suhail-lockup--${variant} ${className}`}>
      <div className="suhail-star-wrap">
        <svg className="suhail-ring-back" viewBox="0 0 240 240" aria-hidden="true">
          <defs>
            <linearGradient id="suhailRingB" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C89B62" />
              <stop offset="50%" stopColor="#F2D798" />
              <stop offset="100%" stopColor="#C89B62" />
            </linearGradient>
          </defs>
          <g transform="translate(120 120) rotate(29)">
            <path d="M -86 0 A 86 35 0 0 1 86 0" fill="none" stroke="url(#suhailRingB)" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>

        <img className="suhail-star-img" src={starSrc} alt="نجمة سهيل" fetchPriority="high" />

        <svg className="suhail-ring-front" viewBox="0 0 240 240" aria-hidden="true">
          <defs>
            <linearGradient id="suhailRingF" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4AA6A" />
              <stop offset="50%" stopColor="#F7E0A8" />
              <stop offset="100%" stopColor="#C89B62" />
            </linearGradient>
          </defs>
          <g transform="translate(120 120) rotate(29)">
            <path d="M 86 0 A 86 35 0 0 1 -86 0" fill="none" stroke="url(#suhailRingF)" strokeWidth="3.0" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      <div className="suhail-wordmark" lang="ar">سهي&#x0640;&#x0640;&#x0640;ل</div>

      <svg className="suhail-orbit-svg" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="suhailGoldGrad" x1="0%" y1="60%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#C89B62" stopOpacity="0.78" />
            <stop offset="30%" stopColor="#EED08E" stopOpacity="1" />
            <stop offset="62%" stopColor="#C89B62" stopOpacity="0.94" />
            <stop offset="88%" stopColor="#F4DBA0" stopOpacity="1" />
            <stop offset="100%" stopColor="#C89B62" stopOpacity="0.75" />
          </linearGradient>
          <linearGradient id="suhailPulseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF4D6" stopOpacity="1" />
            <stop offset="100%" stopColor="#E6B463" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="suhail-orbit-base"  d="M 678 186 C 560 258, 240 272, 74 218 C 36 205, 44 176, 86 172" />
        <path className="suhail-orbit-pulse" d="M 678 186 C 560 258, 240 272, 74 218 C 36 205, 44 176, 86 172" />
      </svg>
    </div>
  );
}
