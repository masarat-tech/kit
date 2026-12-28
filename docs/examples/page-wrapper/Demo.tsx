import { Button, PageWrapper } from '@/components';

export default function Demo() {
  return (
    <PageWrapper
      title="Customers"
      subtitle="Everyone who bought from you this year"
      className="border-border-default w-full border"
      actions={
        <div className="flex gap-2">
          <Button icon="hugeicons--add-01" testId="new-customer">New customer</Button>
          <Button kind="outline" icon="hugeicons--download-04" testId="export">Export</Button>
        </div>
      }
    >
      <div className="text-text-caption px-6 pb-6 text-sm">The page content: a table, cards, a form…</div>
    </PageWrapper>
  );
}
