import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar, formatNumber } from '@/lib/utils';
import { pct1, units, SHIFT_LABEL } from '@/lib/pl';
import ChartCard from '@/components/ChartCard';
import ReactECharts from '@/components/Chart';
import Bars from '@/components/Bars';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function LineShift() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('line-shift', apiCompanies, apiCategories), deps);
  const bs = data?.byShift ?? [];
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Loss by Line and Shift" subtitle="USD; shifts in plant local time">
            <ReactECharts keepOrder option={{
              tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } }, legend: { top: 0 }, grid: { left: 150, right: 30, bottom: 20, top: 35 },
              xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
              yAxis: { type: 'category', inverse: true, data: bs.map((r: any) => r.name), axisLabel: { fontSize: 10 } },
              series: [['a', '#38bdf8'], ['b', '#0ea5e9'], ['c', '#1e3a8a']].map(([s, c]) => ({ name: SHIFT_LABEL[s.toUpperCase()], type: 'bar', barMaxWidth: 10,
                data: bs.map((r: any) => r[s]), itemStyle: { color: c } })),
            }} style={{ height: 320 }} />
          </ChartCard>
          <ChartCard title="Night-Shift Share of Rejects" subtitle="Share of rejected units made on shift C (22-06); one third is the even split">
            <Bars rows={data?.rejectShare ?? []} label="name" value="nightPct" color="#8b5cf6" height={320} format={pct1} leftPad={150} />
          </ChartCard>
          <ChartCard title="Loss by Product" subtitle="Downtime and changeover events by the material being made, USD">
            <Bars rows={data?.byProduct ?? []} label="name" value="usd" color="#f97316" height={260} leftPad={130} />
          </ChartCard>
          <ChartCard title="Changeovers into Each Product" subtitle="Average and longest changeover, minutes, and cost">
            <DataTable columns={[
              { key: 'line', label: 'Line' }, { key: 'material', label: 'Changing into' }, { key: 'changeovers', label: 'Count', format: formatNumber },
              { key: 'avgMin', label: 'Avg min', format: units }, { key: 'maxMin', label: 'Max min', format: units }, { key: 'usd', label: 'Cost', format: formatDollar },
            ]} data={data?.changeovers ?? []} />
          </ChartCard>
        </div>
      </div>
    </PageState>
  );
}
