'use client';

import { useEffect, useMemo } from 'react';
import { Dialog } from '@mui/material';
import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export default function InstallAppPopup() {
  const { canInstall, promptInstall, isInstalled: pwaInstalled } =
    usePWAInstallPrompt();

  const { open, closeInstall } = useInstallApp();

  const isAlreadyInstalled = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return (
      pwaInstalled ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as NavigatorWithStandalone).standalone === true
    );
  }, [pwaInstalled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleInstalled = () => closeInstall();
    window.addEventListener('appinstalled', handleInstalled);
    return () => window.removeEventListener('appinstalled', handleInstalled);
  }, [closeInstall]);

  if (!open || !canInstall || isAlreadyInstalled) return null;

  return (
    <>
      <style>{`
        @keyframes pop-in {
          0%   { transform: scale(0.85) translateY(24px); opacity: 0; }
          70%  { transform: scale(1.03) translateY(-2px); opacity: 1; }
          100% { transform: scale(1) translateY(0);       opacity: 1; }
        }
        @keyframes phone-wiggle {
          0%,100% { transform: rotate(-8deg) scale(1); }
          50%      { transform: rotate(8deg) scale(1.08); }
        }
        @keyframes arrow-bounce {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(5px); }
        }
        .install-popup-card {
          animation: pop-in 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
          border-radius: 28px !important;
          overflow: hidden;
        }
        .phone-emoji {
          display: inline-block;
          animation: phone-wiggle 1.8s ease-in-out infinite;
        }
        .arrow-emoji {
          display: inline-block;
          animation: arrow-bounce 1.2s ease-in-out infinite;
        }
        .install-yes-btn {
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .install-yes-btn:active {
          transform: scale(0.96);
        }
        .install-no-btn {
          transition: opacity 0.15s;
        }
        .install-no-btn:active {
          opacity: 0.6;
        }
      `}</style>

      <Dialog
        open={open}
        onClose={closeInstall}
        maxWidth="xs"
        fullWidth
        aria-labelledby="install-app-title"
        PaperProps={{ className: 'install-popup-card', elevation: 0 }}
        sx={{
          '& .MuiBackdrop-root': {
            backdropFilter: 'blur(4px)',
            backgroundColor: 'rgba(0,0,0,0.45)',
          },
        }}
      >
        {/* ── Top colour band with big illustration ── */}
        <div
          style={{
            background: 'linear-gradient(145deg, #fff7ed, #ffedd5)',
            padding: '28px 24px 20px',
            textAlign: 'center',
            borderBottom: '1px solid #fed7aa',
          }}
        >
          {/* Big visual story — phone getting an app */}
          <div
            style={{
              fontSize: 64,
              lineHeight: 1,
              marginBottom: 8,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span className="phone-emoji">📱</span>
            <span className="arrow-emoji" style={{ fontSize: 32, marginTop: 12 }}>⬇️</span>
            <span style={{ fontSize: 52 }}>🏠</span>
          </div>

          {/* Title — large, bold, Telugu */}
          <p
            id="install-app-title"
            style={{
              margin: '10px 0 4px',
              fontSize: 22,
              fontWeight: 800,
              color: '#9a3412',
              lineHeight: 1.35,
              fontFamily: '"Noto Sans Telugu", sans-serif',
            }}
          >
            యాప్‌ను సేవ్ చేయాలా?
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: '#c2410c',
              fontFamily: '"Noto Sans Telugu", sans-serif',
            }}
          >
            మీ ఫోన్ హోమ్ స్క్రీన్‌కి జోడించండి
          </p>
        </div>

        {/* ── Benefits — icon + short Telugu line each ── */}
        <div
          style={{
            padding: '20px 24px 8px',
            background: '#fff',
          }}
        >
          {[
            { icon: '⚡', text: 'వేగంగా తెరుచుకుంటుంది' },
            { icon: '📶', text: 'నెట్ లేకపోయినా పనిచేస్తుంది' },
            { icon: '👆', text: 'హోమ్ స్క్రీన్ నుండే నేరుగా తెరవండి' },
          ].map(({ icon, text }) => (
            <div
              key={text}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontSize: 28,
                  width: 44,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#fff7ed',
                  borderRadius: 12,
                  flexShrink: 0,
                }}
              >
                {icon}
              </span>
              <span
                style={{
                  fontSize: 15,
                  color: '#1c1917',
                  fontFamily: '"Noto Sans Telugu", sans-serif',
                  fontWeight: 500,
                  lineHeight: 1.4,
                }}
              >
                {text}
              </span>
            </div>
          ))}
        </div>

        {/* ── Action buttons ── */}
        <div
          style={{
            padding: '12px 20px 24px',
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {/* PRIMARY — big, warm, unmissable */}
          <button
            className="install-yes-btn"
            onClick={() => {
              promptInstall();
              closeInstall();
            }}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #f97316, #ea580c)',
              color: '#fff',
              fontSize: 18,
              fontWeight: 800,
              fontFamily: '"Noto Sans Telugu", sans-serif',
              cursor: 'pointer',
              boxShadow: '0 4px 18px rgba(234,88,12,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <span style={{ fontSize: 22 }}>✅</span>
            అవును, సేవ్ చేయి
          </button>

          {/* SECONDARY — clearly lesser weight */}
          <button
            className="install-no-btn"
            onClick={closeInstall}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 14,
              border: '1.5px solid #e2e8f0',
              background: 'transparent',
              color: '#64748b',
              fontSize: 15,
              fontWeight: 600,
              fontFamily: '"Noto Sans Telugu", sans-serif',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 18 }}>🕐</span>
            తర్వాత చేస్తాను
          </button>
        </div>
      </Dialog>
    </>
  );
}