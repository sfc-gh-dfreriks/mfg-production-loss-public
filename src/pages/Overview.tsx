import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatDollar, formatNumber } from '@/lib/utils';
import { hrs, pct1, BUCKET_COLOR } from '@/lib/pl';
import MetricCard, { CurrencyIcon, Gauge, Activity, TrendingDown } from '@/components/MetricCard';
import ChartCard from '@/components/ChartCard';
import ReactECharts from '@/components/Chart';
import Bars from '@/components/Bars';
import PageState from '@/components/PageState';
import { Timer, Repeat, Target, ShieldAlert } from 'lucide-react';

export default function Overview() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('overview', apiCompanies, apiCategories), deps);
  const k = data?.kpis ?? {};
  const tr = data?.trend ?? [];
  const oee = data?.oeeByLine ?? [];
  const lines = data?.byLine ?? [];
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard title="Production Loss" value={formatDollar(k.lossUsd)} icon={CurrencyIcon} accent="border-rose-300/50 bg-gradient-to-br from-rose-50 to-red-50" delta={`${formatNumber(k.days)} days · ${hrs(k.lostHours)} lost`} deltaType="negative" />
          <MetricCard title="OEE" value={pct1(k.oee)} icon={Gauge} accent="border-sky-300/50 bg-gradient-to-br from-sky-50 to-blue-50" delta={`Availability ${pct1(k.availability)} · performance ${pct1(k.performance)} · quality ${pct1(k.quality)}`} deltaType="neutral" />
          <MetricCard title="On Bottlenecks" value={pct1(k.bottleneckShare)} icon={ShieldAlert} accent="border-orange-300/50 bg-gradient-to-br from-orange-50 to-amber-50" delta="Share of the loss on sold-out lines (lost sales)" deltaType="negative" />
          <MetricCard title="Downtime Events" value={formatNumber(k.events)} icon={Activity} accent="border-violet-300/50 bg-gradient-to-br from-violet-50 to-indigo-50" delta="AVEVA downtime and changeover events (planned maintenance excluded)" deltaType="neutral" />
          <MetricCard title="Availability Loss" value={formatDollar(k.availabilityUsd)} icon={Timer} accent="border-red-300/50 bg-gradient-to-br from-red-50 to-rose-50" delta="Failures, changeovers, shortages, waiting" deltaType="negative" />
          <MetricCard title="Performance Loss" value={formatDollar(k.performanceUsd)} icon={TrendingDown} accent="border-amber-300/50 bg-gradient-to-br from-amber-50 to-yellow-50" delta="Minor stops and running below ideal rate" deltaType="negative" />
          <MetricCard title="Quality Loss" value={formatDollar(k.qualityUsd)} icon={Target} accent="border-purple-300/50 bg-gradient-to-br from-purple-50 to-fuchsia-50" delta="Rejects at standard cost (+ margin on bottlenecks)" deltaType="negative" />
          <MetricCard title="Changeover Cost" value={formatDollar(k.changeoverUsd)} icon={Repeat} accent="border-cyan-300/50 bg-gradient-to-br from-cyan-50 to-sky-50" delta={`${formatNumber(k.goodUnits)} good units made`} deltaType="neutral" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Loss by Line" subtitle="USD; bottleneck lines value a lost unit at contribution margin, the others a lost hour at the plan activity price">
            <ReactECharts keepOrder option={{
              tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (p: any) => `${p[0].name}: ${formatDollar(p[0].value)}` },
              grid: { left: 150, right: 40, bottom: 20, top: 10 }, xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
              yAxis: { type: 'category', inverse: true, data: lines.map((r: any) => r.name + (r.bottleneck ? ' ★' : '')), axisLabel: { fontSize: 10 } },
              series: [{ type: 'bar', barMaxWidth: 16, data: lines.map((r: any) => ({ value: r.usd, itemStyle: { color: r.bottleneck ? '#ef4444' : '#29b5e8', borderRadius: [0, 4, 4, 0] } })) }],
            }} style={{ height: 300 }} />
            <p className="mt-1 text-[11px] text-gray-400">★ bottleneck (plant setting)</p>
          </ChartCard>
          <ChartCard title="Most Expensive Causes" subtitle="Line and reason, USD">
            <Bars rows={data?.topCauses ?? []} label="name" value="usd" color="#f97316" height={300} leftPad={230} />
          </ChartCard>
          <ChartCard title="Weekly Loss by OEE Bucket" subtitle="USD per week" className="lg:col-span-2">
            <ReactECharts keepOrder option={{
              tooltip: { trigger: 'axis' }, legend: { top: 0 }, grid: { left: 70, right: 20, bottom: 30, top: 40 },
              xAxis: { type: 'category', data: tr.map((d: any) => d.week) }, yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatDollar(v) } },
              series: ['availability', 'performance', 'quality'].map((b) => ({ name: b[0].toUpperCase() + b.slice(1), type: 'bar', stack: 'l',
                data: tr.map((d: any) => d[b]), itemStyle: { color: BUCKET_COLOR[b.toUpperCase()] } })),
            }} style={{ height: 300 }} />
          </ChartCard>
          <ChartCard title="OEE by Line" subtitle="Average daily OEE, lowest first">
            <Bars rows={[...oee].reverse()} label="name" value="oee" color="#0ea5e9" height={280} format={pct1} leftPad={150} />
          </ChartCard>
          <ChartCard title="Rows by Source" subtitle="AVEVA machine data and SAP S/4HANA money in one canonical model">
            <Bars rows={data?.bySource ?? []} label="name" value="rows_" color="#29b5e8" height={280} format={(v) => formatNumber(v)} leftPad={170} />
          </ChartCard>
        </div>
        <p className="text-[11px] text-gray-400">Synthetic data, September to November 2026. AVEVA CONNECT data is simulated until the zero-copy connector is available.</p>
      </div>
    </PageState>
  );
}
