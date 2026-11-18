'use client';

import { useEffect, useMemo } from 'react';
import { Dialog } from '@yuktishaalaa/yuktai/ui';
import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';
import { InstallIcon as Smartphone, HomeIcon as Home, SparkIcon as Zap, CheckIcon as Check, ClockIcon as Clock } from "@yuktishaalaa/yuktai/icons";
import { ArrowDownIcon as ArrowDown, WifiOffIcon as WifiOff, TouchIcon as MousePointerClick } from "@yuktishaalaa/yuktai/icons";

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
        // REMOVED the local `& .MuiBackdrop-root` override that hardcoded
        // rgba(0,0,0,0.45) — globals.css already sets .MuiBackdrop-root's
        // background with !important (added when the Alert/Backdrop/
        // LinearProgress/Tab/ToggleButton gap was fixed), which wins over
        // this component's non-!important sx regardless. The local rule
        // was already dead code; removed rather than left misleading.
        sx={{
          '& .MuiBackdrop-root': {
            backdropFilter: 'blur(4px)',
          },
        }}
      >
        {/* ── Top colour band with big illustration ──
            FIXED — this entire component was 100% hardcoded orange/peach
            hex with ZERO dark-mode handling (same gap PracticeTracker.css
            had before it was fixed). Every color below is now a token
            from globals.css, so this automatically follows the active
            theme instead of always rendering the light-mode palette. */}
        <div
          style={{
            background: 'linear-gradient(145deg, var(--bg-main), var(--bg-subtle))',
            padding: '28px 24px 20px',
            textAlign: 'center',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          {/* Big visual story — phone getting an app.
              REPLACED emoji (📱⬇️🏠) with real SVG icons — same fix as
              InstallAppFab.tsx, for the same Redmi A3 report. */}
          <div
            style={{
              lineHeight: 1,
              marginBottom: 8,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 6,
              color: 'var(--nav-bg)',
            }}
          >
            <span className="phone-emoji"><Smartphone size={48} strokeWidth={2} /></span>
            <span className="arrow-emoji" style={{ marginTop: 12 }}><ArrowDown size={28} strokeWidth={2.5} /></span>
            <Home size={44} strokeWidth={2} />
          </div>

          {/* Title — large, bold, Telugu.
              fontFamily removed here and below: globals.css section 5
              already forces font-family: var(--mantra-font) !important
              on every element site-wide, so the hardcoded "Noto Sans
              Telugu" was being silently overridden anyway — dead code,
              not a real font choice. Removed rather than left as a
              misleading no-op. */}
          <p
            id="install-app-title"
            style={{
              margin: '10px 0 4px',
              fontSize: 22,
              fontWeight: 800,
              color: 'var(--nav-bg)',
              lineHeight: 1.35,
            }}
          >
            యాప్‌ను సేవ్ చేయాలా?
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: 'var(--text-muted)',
            }}
          >
            మీ ఫోన్ హోమ్ స్క్రీన్‌కి జోడించండి
          </p>
        </div>

        {/* ── Benefits — icon + short Telugu line each ── */}
        <div
          style={{
            padding: '20px 24px 8px',
            background: 'var(--card-bg)',
          }}
        >
          {[
            { icon: <Zap size={22} />, text: 'వేగంగా తెరుచుకుంటుంది' },
            { icon: <WifiOff size={22} />, text: 'నెట్ లేకపోయినా పనిచేస్తుంది' },
            { icon: <MousePointerClick size={22} />, text: 'హోమ్ స్క్రీన్ నుండే నేరుగా తెరవండి' },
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
                  width: 44,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'color-mix(in srgb, var(--nav-bg) 8%, transparent)',
                  borderRadius: 12,
                  flexShrink: 0,
                  color: 'var(--nav-bg)',
                }}
              >
                {icon}
              </span>
              <span
                style={{
                  fontSize: 15,
                  color: 'var(--text-main)',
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
            background: 'var(--card-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {/* PRIMARY — big, warm, unmissable */}
          <button
            className="install-yes-btn"
            onClick={() => {
              // Telugu voice announcement, per request. Web Speech API
              // is genuinely inconsistent across Android OEM browsers
              // for non-English voices — some devices have no Telugu
              // voice installed at all. Wrapped defensively so a
              // missing/unsupported voice never blocks the actual
              // install action, which matters far more than the voice.
              try {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  const utterance = new SpeechSynthesisUtterance('యాప్ మీ ఫోన్‌లో ఇన్‌స్టాల్ అవుతోంది');
                  utterance.lang = 'te-IN';
                  utterance.rate = 0.95;
                  window.speechSynthesis.speak(utterance);
                }
              } catch {
                // Voice is a nice-to-have, never let it block installing.
              }

              promptInstall();
              closeInstall();
            }}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: 16,
              border: 'none',
              background: 'var(--nav-bg)',
              color: 'var(--text-onNav)',
              fontSize: 18,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 18px color-mix(in srgb, var(--nav-bg) 40%, transparent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <Check size={22} />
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
              border: '1.5px solid var(--border-color)',
              background: 'transparent',
              color: 'var(--text-muted)',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Clock size={18} />
            తర్వాత చేస్తాను
          </button>
        </div>
      </Dialog>
    </>
  );
}