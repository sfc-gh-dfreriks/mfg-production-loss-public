# Production Loss in Dollars - Aveva — public demo

A static, no-login build of the **Production Loss in Dollars - Aveva** app (manufacturing use case 03 in
[`mfg-use-cases`](https://github.com/sfc-gh-dfreriks/mfg-use-cases)), deployed to GitHub Pages:

**https://sfc-gh-dfreriks.github.io/mfg-production-loss-public/**

Which lines, shifts and causes cost the most margin, in dollars rather than OEE points? AVEVA machine data (line state, good and
reject counts, speed, downtime and changeover events with reason codes) is valued with SAP S/4HANA cost and price data (plan
activity prices from CRCO / CSSL / COST, standard cost from MBEW, net price from VBAP) and joined to SAP production orders
(AUFK / AFKO / AFPO) and confirmations (AFRU). The live version runs on Snowflake (dbt, dynamic tables, a semantic view and a
Cortex Agent); this site is a read-only snapshot of it. **All data is synthetic.**

- **AVEVA is simulated** until the AVEVA CONNECT zero-copy connector is available. The simulated tables follow the CONNECT object
  model (assets, stream values, event-store events), so the swap changes nothing above them.
- **SAP S/4HANA or ECC** (the same tables). SAP Business Data Cloud is not required.
- **Valuation rule:** on a bottleneck line a lost unit is a lost sale (contribution margin); elsewhere a lost hour costs the plan
  activity price; rejects cost standard cost.

Pages: Ask Cortex, Executive Dashboard, Loss Tree, Line & Shift, Event Explorer, Order Impact, Bottleneck & Capacity, AVEVA Assets &
Streams, Data Sources, Field Mapping, SAP Metadata, Sources & Lineage (dbt), Pipeline in 3D. In this snapshot, Ask Cortex shows
pre-computed answers to the suggested questions, and Data Sources cannot rebuild.
