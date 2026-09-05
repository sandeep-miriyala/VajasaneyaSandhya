'use client';

// DownloadApkButton.tsx
//
// Direct APK sideload download -- distinct from InstallAppPopup.tsx
// (which handles the browser's native PWA install prompt). This is
// for people who want the actual native Android app file.

export default function DownloadApkButton() {
  return (
    <div
      style={{
        maxWidth: 420,
        margin: '0 auto',
        padding: '1.1rem 1.25rem',
        borderRadius: 20,
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 4px 16px var(--shadow)',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: 'var(--nav-bg)', fontWeight: 800, fontSize: '1.05rem', margin: '0 0 .4rem' }}>
        Android యాప్ (APK) డౌన్‌లోడ్
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem', margin: '0 0 1rem', lineHeight: 1.6 }}>
        ఇది నేరుగా ఇన్‌స్టాల్ చేసుకునే యాప్ ఫైల్ — Google Play అవసరం లేదు.
      </p>

      <a
        href="/apk/VajasaneyaSandhya.apk"
        download
        style={{
          display: 'inline-block',
          width: '100%',
          padding: '.75rem 1rem',
          borderRadius: 999,
          background: 'var(--nav-bg)',
          color: 'var(--text-onNav)',
          fontWeight: 700,
          fontSize: '.9rem',
          textDecoration: 'none',
        }}
      >
        APK డౌన్‌లోడ్ చేయండి
      </a>

      <div
        style={{
          marginTop: '1rem',
          padding: '.7rem .9rem',
          borderRadius: 12,
          background: 'var(--warning-bg)',
          border: '1px solid var(--warning)',
          textAlign: 'left',
        }}
      >
        <p style={{ color: 'var(--warning)', fontSize: '.78rem', fontWeight: 700, margin: '0 0 .3rem' }}>
          ఇన్‌స్టాల్ చేయడం ఎలా:
        </p>
        <ol style={{ color: 'var(--text-main)', fontSize: '.78rem', lineHeight: 1.7, margin: 0, paddingLeft: '1.1rem' }}>
          <li>డౌన్‌లోడ్ అయిన ఫైల్‌ను తెరవండి</li>
          <li>"తెలియని మూలాల నుండి ఇన్‌స్టాల్" అనుమతించండి అని అడిగితే, అనుమతించండి</li>
          <li>ఇన్‌స్టాల్ నొక్కండి</li>
        </ol>
      </div>
    </div>
  );
}