import { DonutChart } from '@/components/ui/chart-donut';

const allocation = [
  { asset: 'Equities', share: 45 },
  { asset: 'Bonds', share: 25 },
  { asset: 'Real estate', share: 18 },
  { asset: 'Cash', share: 12 },
];

export default function Donut() {
  return (
    <DonutChart
      data={allocation}
      index="asset"
      category="share"
      colors={['var(--color-primary-500)', 'var(--color-info-500)', 'var(--color-success-500)', 'var(--color-warning-500)']}
      valueFormatter={(value) => `${value}%`}
      className="h-64 w-full max-w-md"
      center={
        <div className="flex flex-col items-center">
          <span className="text-2xl font-bold">100%</span>
          <span className="text-text-caption text-xs">Portfolio</span>
        </div>
      }
    />
  );
}
