import { Icon } from '@/components';

const icons = ['hugeicons--home-01', 'hugeicons--user', 'hugeicons--settings-02', 'hugeicons--search-01', 'hugeicons--notification-03', 'hugeicons--delete-02'];

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-6">
        {icons.map((icon) => (
          <Icon key={icon} icon={icon} size="xl" />
        ))}
      </div>
      <div className="flex items-end gap-6">
        <Icon icon="hugeicons--star" size="sm" />
        <Icon icon="hugeicons--star" />
        <Icon icon="hugeicons--star" size="lg" />
        <Icon icon="hugeicons--star" size="2xl" className="text-text-warning" />
      </div>
    </div>
  );
}
