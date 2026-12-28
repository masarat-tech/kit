import { Button } from '@/components';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@masarat-tech/kit-core/utils/format';

export default function Demo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Monthly revenue</CardTitle>
        <CardDescription>March 2026, all stores</CardDescription>
        <CardAction>
          <Button size="icon-sm" kind="ghost" icon="hugeicons--more-horizontal" aria-label="More" testId="more" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{formatCurrency(48210.5, { currency: 'USD' })}</p>
        <p className="text-text-success text-sm">+12% from February</p>
      </CardContent>
      <CardFooter>
        <Button kind="outline" size="sm" className="w-full" testId="report">View report</Button>
      </CardFooter>
    </Card>
  );
}
