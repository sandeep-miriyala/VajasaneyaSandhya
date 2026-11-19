'use client';

import { useState } from 'react';
import { DownloadIcon as Download, InstallIcon as Smartphone, CheckIcon as CheckCircle2 } from "@yuktishaalaa/yuktai/icons";
import { ShieldCheckIcon as ShieldCheck } from "@yuktishaalaa/yuktai/icons";

export default function DownloadApkButton() {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  return (
    <div
      style={{
        maxWidth: 420,
        margin: '0 auto',
        padding: '1.5rem 1.4rem',
        borderRadius: 22,
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 6px 20px var(--shadow)',
        textAlign: 'center',
      }}
    >
      {/* Icon badge */}
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'var(--nav-bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto .8rem',
        }}
      >
        <Smartphone size={26} color="var(--text-onNav)" strokeWidth={2} />
      </div>

      <h2
        style={{
          color: 'var(--nav-bg)',
          fontWeight: 800,
          fontSize: '1.1rem',
          margin: '0 0 .4rem',
        }}
      >
        Android యాప్ (APK) డౌన్‌లోడ్
      </h2>

      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: '.85rem',
          margin: '0 0 1.2rem',
          lineHeight: 1.6,
        }}
      >
        ఇది నేరుగా ఇన్‌స్టాల్ చేసుకునే యాప్ ఫైల్ — Google Play అవసరం లేదు.
      </p>

      <a  
        href="/apk/VajasaneyaSandhya.apk"
        download
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setClicked(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '.5rem',
          width: '100%',
          padding: '.85rem 1rem',
          borderRadius: 999,
          background: 'var(--nav-bg)',
          color: 'var(--text-onNav)',
          fontWeight: 700,
          fontSize: '.92rem',
          textDecoration: 'none',
          transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
          boxShadow: hovered
            ? '0 6px 16px var(--shadow)'
            : '0 2px 8px var(--shadow)',
          transition: 'transform .18s ease, box-shadow .18s ease',
        }}
      >
        {clicked ? <CheckCircle2 size={18} /> : <Download size={18} />}
        {clicked ? 'డౌన్‌లోడ్ ప్రారంభమైంది' : 'APK డౌన్‌లోడ్ చేయండి'}
      </a>

      <div
        style={{
          marginTop: '.6rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '.35rem',
          color: 'var(--text-muted)',
          fontSize: '.72rem',
        }}
      >
        <ShieldCheck size={14} />
        <span>సురక్షితమైన నేరుగా డౌన్‌లోడ్</span>
      </div>

      <details
        style={{
          marginTop: '1rem',
          padding: '.8rem .95rem',
          borderRadius: 14,
          background: 'var(--warning-bg)',
          border: '1px solid var(--warning)',
          textAlign: 'left',
        }}
      >
        <summary
          style={{
            color: 'var(--warning)',
            fontSize: '.8rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ఇన్‌స్టాల్ చేయడం ఎలా?
        </summary>
        <ol
          style={{
            color: 'var(--text-main)',
            fontSize: '.8rem',
            lineHeight: 1.75,
            margin: 0,
            paddingLeft: '1.1rem',
          }}
        >
          <li>డౌన్‌లోడ్ అయిన ఫైల్‌ను తెరవండి</li>
          <li>"తెలియని మూలాల నుండి ఇన్‌స్టాల్" అనుమతించండి అని అడిగితే, అనుమతించండి</li>
          <li>ఇన్‌స్టాల్ నొక్కండి</li>
        </ol>
      </details>
    </div>
  );
}