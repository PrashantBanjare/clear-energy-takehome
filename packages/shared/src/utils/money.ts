/**
 * Format integer paise as an Indian-locale rupee string.
 *   118000  -> "₹1,180"
 *   12345600 -> "₹1,23,456"   (lakh grouping)
 *   118050  -> "₹1,180.50"
 *
 * Manual grouping (not Intl 'en-IN') because RN's Hermes engine ships
 * without full ICU, so Intl grouping is inconsistent on device.
 */
export function formatPaise(paise: number): string {
  if (!Number.isFinite(paise)) return '₹0';
  const negative = paise < 0;
  const abs = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(abs / 100);
  const paiseRemainder = abs % 100;
  const grouped = groupIndian(rupees);
  const decimals = paiseRemainder > 0 ? '.' + String(paiseRemainder).padStart(2, '0') : '';
  return `${negative ? '-' : ''}₹${grouped}${decimals}`;
}

/** Indian digit grouping: last 3 digits, then groups of 2 (12,34,567). */
function groupIndian(n: number): string {
  const s = String(n);
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const withCommas = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${withCommas},${last3}`;
}