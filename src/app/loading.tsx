export default function Loading() {
  return (
    <main className="app-loading" aria-busy="true" aria-live="polite">
      <div className="app-loading__mark" aria-hidden="true">
        <span className="app-loading__ring" />
        <span className="app-loading__sun">ॐ</span>
      </div>
      <p className="app-loading__title">వాజసనేయీ సంధ్యావందనం</p>
      <p className="app-loading__status">లోడ్ అవుతోంది...</p>
      <div className="app-loading__track" aria-hidden="true">
        <span />
      </div>
    </main>
  );
}
