export default function Head() {
  return (
    <>
      <title>వాజసనేయీ సంధ్యావందనం</title>
      <meta name="application-name" content="వాజసనేయీ సంధ్యావందనం" />
      <meta name="apple-mobile-web-app-title" content="వాజసనేయీ సంధ్యావందనం" />
      <link rel="manifest" href="/manifest.json" />

      {/* Two variants instead of one static value — theme-color can't
          read CSS custom properties (it's resolved before your CSS
          loads), so light/dark need their own <meta> tags via
          prefers-color-scheme. Values match --nav-bg from globals.css
          in each mode, so the browser chrome / status bar tracks the
          same theme the rest of the app is already using. */}
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#20204f" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#08081a" />

      <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
    </>
  );
}