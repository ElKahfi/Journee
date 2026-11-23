// Google sign-in (D8) needs OAuth credentials from Google Cloud. Not wired in the demo.
export function GoogleButton() {
  return (
    <button
      type="button"
      disabled
      title="Google sign-in will be enabled after OAuth setup"
      className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 py-2.5 text-sm font-bold text-white/60"
    >
      <span className="grid size-5 place-items-center rounded-full bg-white text-xs font-extrabold text-ink">G</span>
      Continue with Google (soon)
    </button>
  );
}
