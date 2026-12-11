import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar, formatNumber } from '@/lib/utils';
import { units, BUCKET_COLOR } from '@/lib/pl';
import ChartCard from '@/components/ChartCard';
import ReactECharts from '@/components/Chart';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function EventExplorer() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('events', apiCompanies, apiCategories), deps);
  const d = data?.daily ?? [];
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <ChartCard title="Event Loss by Day" subtitle="AVEVA downtime and changeover events, USD per plant-local day">
          <ReactECharts keepOrder option={{
            tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 70, right: 20, bottom: 30, top: 40 },
            xAxis: { type: 'category', data: d.map((r: any) => r.day) }, yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
            series: ['availability', 'performance', 'quality'].map((b) => ({ name: b[0].toUpperCase() + b.slice(1), type: 'bar', stack: 'e',
              data: d.map((r: any) => r[b]), itemStyle: { color: BUCKET_COLOR[b.toUpperCase()] } })),
          }} style={{ height: 280 }} />
        </ChartCard>
        <ChartCard title="Events by Reason" subtitle="Count, average duration and value">
          <DataTable columns={[
            { key: 'name', label: 'Reason' }, { key: 'events', label: 'Events', format: formatNumber },
            { key: 'avgMin', label: 'Avg minutes', format: units }, { key: 'usd', label: 'Loss', format: formatDollar },
          ]} data={data?.byReason ?? []} />
        </ChartCard>
        <ChartCard title="Most Expensive Events" subtitle="Each AVEVA event joined to the SAP production order and material it hit (top 150)">
          <DataTable columns={[
            { key: 'startLocal', label: 'Start (plant time)' }, { key: 'line', label: 'Line' }, { key: 'shift', label: 'Shift' },
            { key: 'reason', label: 'Reason' }, { key: 'minutes', label: 'Min', format: formatNumber }, { key: 'orderId', label: 'SAP order' },
            { key: 'material', label: 'Material' }, { key: 'lostUnits', label: 'Lost units', format: units }, { key: 'usd', label: 'Loss', format: formatDollar },
            { key: 'rule', label: 'Valued as' },
          ]} data={data?.top ?? []} />
        </ChartCard>
      </div>
    </PageState>
  );
}
