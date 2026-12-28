import { AreaChart } from '@/components/ui/chart-area';
import { formatCompactNumber } from '@masarat-tech/kit-core/utils/format';

const visits = [
  { month: 'Jan', desktop: 1860, mobile: 800 },
  { month: 'Feb', desktop: 3050, mobile: 2000 },
  { month: 'Mar', desktop: 2370, mobile: 1200 },
  { month: 'Apr', desktop: 730, mobile: 1900 },
  { month: 'May', desktop: 2090, mobile: 1300 },
  { month: 'Jun', desktop: 2140, mobile: 1400 },
];

export default function Area() {
  return (
    <AreaChart
      data={visits}
      index="month"
      categories={['desktop', 'mobile']}
      colors={['var(--color-primary-500)', 'var(--color-success-500)']}
      yFormatter={(tick) => formatCompactNumber(Number(tick))}
      className="h-72 w-full"
    />
  );
}
