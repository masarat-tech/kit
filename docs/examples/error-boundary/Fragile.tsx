// A widget that fails to render when told to, to show the boundary at work.
export default function Fragile({ broken }: { broken: boolean }) {
  const total = () => {
    if (broken) throw new Error('Cannot read the chart data');
    return 1280;
  };

  return (
    <div className="border-border-default rounded-lg border p-6 text-center">
      <p className="text-text-caption text-sm">Sales this week</p>
      <p className="text-3xl font-bold">{total()}</p>
    </div>
  );
}
