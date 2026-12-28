import { LineChart } from '@/components/ui/chart-line';

const latency = [
  { day: 'Mon', p50: 120, p95: 310 },
  { day: 'Tue', p50: 132, p95: 290 },
  { day: 'Wed', p50: 101, p95: 260 },
  { day: 'Thu', p50: 134, p95: 420 },
  { day: 'Fri', p50: 90, p95: 230 },
];

export default function Line() {
  return <LineChart data={latency} index="day" categories={['p50', 'p95']} yFormatter={(tick) => `${tick} ms`} className="h-72 w-full" />;
}
