import { usePageDeps } from '@/hooks/useFilters';
import { useQuery } from '@/hooks/useQuery';
import { fetchPage } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { units } from '@/lib/pl';
import ChartCard from '@/components/ChartCard';
import DataTable from '@/components/DataTable';
import PageState from '@/components/PageState';

export default function AvevaAssets() {
  const { apiCompanies, apiCategories, deps, empty } = usePageDeps();
  const { data, loading, error } = useQuery(() => fetchPage('aveva', apiCompanies, apiCategories), deps);
  return (
    <PageState loading={loading} error={error} empty={empty}>
      <div className="space-y-6">
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          AVEVA CONNECT data services, simulated until the zero-copy connector is available. The tables follow the CONNECT object model
          (assets with metadata and stream references, PI-to-CONNECT stream values, event-store events and enumerations), so the swap
          replaces the SRC_AVEVA tables with views over the connector and nothing above them changes.
        </div>
        <ChartCard title="Assets (AF elements) and their SAP Work Centers" subtitle="Asset metadata carries the SAP plant and work center (CRHD-ARBPL)">
          <DataTable columns={[
            { key: 'assetId', label: 'Asset' }, { key: 'assetName', label: 'Name' }, { key: 'plant', label: 'Plant' }, { key: 'workCenter', label: 'SAP work center' },
            { key: 'workCenterId', label: 'CRHD-OBJID' }, { key: 'costCenter', label: 'Cost center' }, { key: 'activityType', label: 'Activity type' },
            { key: 'idealRatePerHour', label: 'Ideal / h', format: units }, { key: 'productFamily', label: 'Family' }, { key: 'afPath', label: 'AF path' },
          ]} data={data?.assets ?? []} />
        </ChartCard>
        <ChartCard title="Streams (PI points)" subtitle="One value per stream per minute">
          <DataTable columns={[
            { key: 'streamId', label: 'Stream' }, { key: 'signal', label: 'Signal' }, { key: 'streamType', label: 'Type' }, { key: 'uom', label: 'UOM' },
            { key: 'values_', label: 'Values', format: formatNumber }, { key: 'firstTs', label: 'First (UTC)' }, { key: 'lastTs', label: 'Last (UTC)' },
          ]} data={data?.streams ?? []} />
        </ChartCard>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Event Types" subtitle="Event store">
            <DataTable columns={[{ key: 'name', label: 'Type' }, { key: 'events', label: 'Events', format: formatNumber }]} data={data?.eventTypes ?? []} />
          </ChartCard>
          <ChartCard title="Reason Codes" subtitle="Enumeration ReasonCode, mapped to an OEE bucket">
            <DataTable columns={[
              { key: 'reasonCode', label: 'Code' }, { key: 'reasonName', label: 'Name' }, { key: 'reasonCategory', label: 'Category' }, { key: 'lossBucket', label: 'Bucket' },
            ]} data={data?.reasons ?? []} />
          </ChartCard>
        </div>
      </div>
    </PageState>
  );
}
