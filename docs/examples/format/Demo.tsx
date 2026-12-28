import { useMemo, useState } from 'react';
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatDuration,
  formatFileSize,
  formatList,
  formatNumber,
  formatPercentage,
  formatRelativeTime,
  formatStatus,
} from '@masarat-tech/kit-core/utils/format';

const locales = ['en-US', 'ar-EG', 'de-DE'] as const;
const weekAgo = new Date(Date.now() - 7 * 86_400_000);

export default function Demo() {
  const [locale, setLocale] = useState<(typeof locales)[number]>('en-US');
  const rows = useMemo(() => {
    const options = { locale };
    return [
      ['formatNumber(1234567.891)', formatNumber(1234567.891, options)],
      ['formatCompactNumber(1250000)', formatCompactNumber(1250000, options)],
      ["formatCurrency(1234.5, { currency: 'EGP' })", formatCurrency(1234.5, { ...options, currency: 'EGP' })],
      ['formatPercentage(25.6)', formatPercentage(25.6, options)],
      ["formatDate('2026-03-15')", formatDate('2026-03-15', options)],
      ['formatRelativeTime(weekAgo)', formatRelativeTime(weekAgo, options)],
      ['formatDuration(5400)', formatDuration(5400, options)],
      ['formatFileSize(1572864)', formatFileSize(1572864, options)],
      ["formatList(['React', 'Vite', 'Tailwind'])", formatList(['React', 'Vite', 'Tailwind'], options)],
      ["formatStatus('HELD_BY_ADMIN')", formatStatus('HELD_BY_ADMIN')],
      ['formatNumber(null)', formatNumber(null, options)],
    ];
  }, [locale]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex gap-2">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            className={`rounded-md border px-3 py-1 text-sm border-border-default ${locale === l ? 'bg-bg-primary-default text-text-base' : ''}`}
            onClick={() => setLocale(l)}
          >
            {l}
          </button>
        ))}
      </div>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([call, result]) => (
            <tr key={call} className="border-b border-border-default">
              <td className="py-2 pe-4 font-mono text-xs">{call}</td>
              <td className="py-2" dir={locale === 'ar-EG' ? 'rtl' : undefined}>{result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
