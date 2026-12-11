import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar } from '@/lib/utils';
import { hrs, units } from '@/lib/pl';
import ChartCard from '@/components/ChartCard';
import ReactECharts from '@/components/Chart';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function Bottleneck() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('bottleneck', apiCompanies, apiCategories), deps);
  const ls = data?.lines ?? [];
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
          Which lines are bottlenecks drives most of the dollars. S/4HANA has no bottleneck flag, so it is a plant setting
          (CONFIG.LINE_CONSTRAINTS). On a bottleneck every lost unit is a lost sale, valued at contribution margin (net price from VBAP
          minus standard cost from MBEW). Elsewhere a lost hour costs the plan activity price of the work center's activity type
          (CRCO → CSSL → COST).
        </div>
        <ChartCard title="What One Lost Hour Costs" subtitle="USD per hour, highest first; bottlenecks in red">
          <ReactECharts keepOrder option={{
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (p: any) => `${p[0].name}: ${formatDollar(p[0].value)} per hour` },
            grid: { left: 150, right: 40, bottom: 20, top: 10 }, xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
            yAxis: { type: 'category', inverse: true, data: ls.map((r: any) => r.name), axisLabel: { fontSize: 10 } },
            series: [{ type: 'bar', barMaxWidth: 16, label: { show: true, position: 'right', formatter: (p: any) => formatDollar(p.value) },
              data: ls.map((r: any) => ({ value: r.valuePerHour, itemStyle: { color: r.bottleneck ? '#ef4444' : '#29b5e8', borderRadius: [0, 4, 4, 0] } })) }],
          }} style={{ height: 280 }} />
        </ChartCard>
        <ChartCard title="Lines, Cost Objects and Valuation" subtitle="AVEVA asset → SAP work center, cost center and activity type">
          <DataTable columns={[
            { key: 'name', label: 'Line' }, { key: 'plant', label: 'Plant' }, { key: 'workCenter', label: 'Work center' }, { key: 'costCenter', label: 'Cost center' },
            { key: 'activityType', label: 'Activity type' }, { key: 'bottleneck', label: 'Bottleneck', format: (v) => (v ? 'Yes' : 'No') },
            { key: 'idealRate', label: 'Ideal / h', format: units }, { key: 'margin', label: 'Margin / unit', format: formatDollar },
            { key: 'activityPrice', label: 'Activity price / h', format: formatDollar }, { key: 'valuePerHour', label: 'Value of a lost hour', format: formatDollar },
            { key: 'hours', label: 'Lost hours', format: hrs }, { key: 'usd', label: 'Loss', format: formatDollar },
          ]} data={ls} />
        </ChartCard>
        <ChartCard title="Plant Setting: Bottleneck Lines" subtitle="CONFIG.LINE_CONSTRAINTS; a change takes effect at the next rebuild">
          <DataTable columns={[
            { key: 'plant', label: 'Plant' }, { key: 'workCenter', label: 'Work center' }, { key: 'isBottleneck', label: 'Bottleneck', format: (v) => (v ? 'Yes' : 'No') },
            { key: 'note', label: 'Why' }, { key: 'updated', label: 'Updated' },
          ]} data={data?.constraints ?? []} />
        </ChartCard>
      </div>
    </PageState>
  );
}
