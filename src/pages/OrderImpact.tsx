import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar, formatNumber } from '@/lib/utils';
import { pct1, units } from '@/lib/pl';
import MetricCard, { FileText, Gauge, TrendingDown, Activity } from '@/components/MetricCard';
import ChartCard from '@/components/ChartCard';
import Bars from '@/components/Bars';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function OrderImpact() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('order-impact', apiCompanies, apiCategories), deps);
  const k = data?.kpis ?? {};
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard title="Production Orders" value={formatNumber(k.orders)} icon={FileText} accent="border-sky-300/50 bg-gradient-to-br from-sky-50 to-blue-50" delta="SAP AUFK / AFKO / AFPO, order type PP01" deltaType="neutral" />
          <MetricCard title="Confirmed Yield" value={pct1(k.yieldPct)} icon={Gauge} accent="border-emerald-300/50 bg-gradient-to-br from-emerald-50 to-green-50" delta={`${units(k.yield)} of ${units(k.planned)} planned units (AFRU-LMNGA)`} deltaType="neutral" />
          <MetricCard title="Confirmed Scrap" value={units(k.scrap)} icon={TrendingDown} accent="border-purple-300/50 bg-gradient-to-br from-purple-50 to-fuchsia-50" delta="Units (AFRU-XMNGA)" deltaType="negative" />
          <MetricCard title="Orders Below 80% Yield" value={formatNumber(k.below80)} icon={Activity} accent="border-rose-300/50 bg-gradient-to-br from-rose-50 to-red-50" delta="Confirmed yield under 80% of planned quantity" deltaType="negative" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Confirmed Yield by Line" subtitle="Confirmed yield / planned quantity, lowest first">
            <Bars rows={[...(data?.byLine ?? [])].map((r: any) => ({ ...r, gapPct: 100 - r.yieldPct }))} label="name" value="gapPct" color="#ef4444" height={260} format={(v) => pct1(100 - v)} leftPad={150} />
          </ChartCard>
          <ChartCard title="Event Loss by Line" subtitle="USD of the AVEVA events that hit each line's SAP orders">
            <Bars rows={data?.byLine ?? []} label="name" value="usd" color="#f97316" height={260} leftPad={150} />
          </ChartCard>
        </div>
        <ChartCard title="Orders Hit Hardest" subtitle="SAP production orders by the value of the AVEVA events on them (top 120)">
          <DataTable columns={[
            { key: 'orderId', label: 'SAP order' }, { key: 'line', label: 'Line' }, { key: 'material', label: 'Material' }, { key: 'startDate', label: 'Start' },
            { key: 'planned', label: 'Planned', format: units }, { key: 'yield', label: 'Yield', format: units }, { key: 'scrap', label: 'Scrap', format: units },
            { key: 'yieldPct', label: 'Yield %', format: pct1 }, { key: 'events', label: 'Events', format: formatNumber },
            { key: 'usd', label: 'Event loss', format: formatDollar }, { key: 'topReason', label: 'Largest reason' },
          ]} data={data?.orders ?? []} />
        </ChartCard>
      </div>
    </PageState>
  );
}
