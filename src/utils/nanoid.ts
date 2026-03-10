// ── SCYTHEWELL — tiny PRNG-based nanoid (no dep) ─────────────────────────────
const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export function nanoid(len = 12): string {
  let id = '';
  const arr = crypto.getRandomValues(new Uint8Array(len));
  for (let i = 0; i < len; i++) id += alpha[arr[i] % alpha.length];
  return id;
}
