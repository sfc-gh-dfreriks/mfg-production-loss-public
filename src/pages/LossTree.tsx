import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar, formatNumber } from '@/lib/utils';
import { hrs, units, BUCKET_COLOR } from '@/lib/pl';
import ChartCard from '@/components/ChartCard';
import ReactECharts from '@/components/Chart';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function LossTree() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('loss-tree', apiCompanies, apiCategories), deps);
  const lb = data?.byLineBucket ?? [];
  const rs = data?.byReason ?? [];
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Loss by Line and OEE Bucket" subtitle="USD, largest line first">
            <ReactECharts keepOrder option={{
              tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } }, legend: { top: 0 }, grid: { left: 150, right: 30, bottom: 20, top: 35 },
              xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
              yAxis: { type: 'category', inverse: true, data: lb.map((r: any) => r.name), axisLabel: { fontSize: 10 } },
              series: ['availability', 'performance', 'quality'].map((b) => ({ name: b[0].toUpperCase() + b.slice(1), type: 'bar', stack: 's', barMaxWidth: 18,
                data: lb.map((r: any) => r[b]), itemStyle: { color: BUCKET_COLOR[b.toUpperCase()] } })),
            }} style={{ height: 320 }} />
          </ChartCard>
          <ChartCard title="Loss by Reason" subtitle="USD across the selected lines, coloured by bucket">
            <ReactECharts keepOrder option={{
              tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (p: any) => `${p[0].name}: ${formatDollar(p[0].value)}` },
              grid: { left: 190, right: 30, bottom: 20, top: 10 }, xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
              yAxis: { type: 'category', inverse: true, data: rs.map((r: any) => r.name), axisLabel: { fontSize: 10 } },
              series: [{ type: 'bar', barMaxWidth: 16, data: rs.map((r: any) => ({ value: r.usd, itemStyle: { color: BUCKET_COLOR[r.bucket], borderRadius: [0, 4, 4, 0] } })) }],
            }} style={{ height: 320 }} />
          </ChartCard>
        </div>
        <ChartCard title="Loss Tree" subtitle="Plant > line > bucket > reason, largest first. Bottleneck lines value lost units at contribution margin; the others value lost hours at the plan activity price.">
          <DataTable columns={[
            { key: 'plant', label: 'Plant' }, { key: 'line', label: 'Line' }, { key: 'workCenter', label: 'SAP work center' },
            { key: 'bottleneck', label: 'Bottleneck', format: (v) => (v ? 'Yes' : 'No') }, { key: 'bucket', label: 'Bucket' }, { key: 'reason', label: 'Reason' },
            { key: 'usd', label: 'Loss', format: formatDollar }, { key: 'hours', label: 'Lost hours', format: hrs }, { key: 'units', label: 'Lost units', format: units },
            { key: 'events', label: 'Events', format: (v) => (v ? formatNumber(v) : '–') },
          ]} data={data?.tree ?? []} />
        </ChartCard>
      </div>
    </PageState>
  );
}
