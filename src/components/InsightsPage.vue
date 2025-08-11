<template>
  <div class="insights container-fluid px-0">
    <!-- HEADER -->
    <header class="mint-header">
      <div class="container py-4">
        <div class="row g-3 align-items-stretch">
          <div class="col-12 col-lg-9 d-flex flex-column justify-content-center">
            <h1 class="display-6 fw-bold mb-1 text-mint-ink">INSIGHTS</h1>
            <p class="mb-0 text-mint-ink-2">Victorian Car Ownership Trend.</p>
          </div>

          
          <div class="col-12 col-lg-3">
            <div class="card home-card h-100">
              <div class="card-body d-flex flex-column justify-content-between">
                <div>
                  <h2 class="h6 mb-1">Home</h2>
                  <p class="small text-secondary mb-3">Back to landing page.</p>
                </div>
                <router-link to="/" class="btn btn-mint-outline w-100">Go Home</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- BODY -->
    <section class="container py-4 py-md-5">
      <!-- HEAT MAP -->
      <div class="card card-surface mb-4">
        <div class="card-header bg-white d-flex align-items-center justify-content-between">
          <h3 class="h6 mb-0">Victorian Car Ownership Heat Map</h3>
          <span class="chip chip-mint">Interactive</span>
        </div>
        <div class="card-body">
          <!-- segmented metric toggle -->
          <div class="seg mt-1 mb-3" role="group" aria-label="Metric selector">
            <button
              v-for="m in metrics"
              :key="m.key"
              class="seg-btn"
              :class="{ active: m.key === activeMetric }"
              :aria-pressed="m.key === activeMetric"
              @click="setMetric(m.key)"
            >
              {{ m.label }}
            </button>
          </div>

          <!-- Map -->
          <div class="surface rounded">
            <div ref="heatMapEl" class="map-el"></div>
          </div>

          <small class="text-secondary d-block mt-2">
            Click an area to see totals. Colors scale by selected metric.
          </small>
        </div>
      </div>

      <!-- LINE CHART -->
      <div class="card card-surface">
        <div class="card-header bg-white d-flex align-items-center justify-content-between">
          <h3 class="h6 mb-0">Estimated Residency Population (2001–2024)</h3>
          <span class="chip chip-slate">Trend</span>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <!-- LGA list -->
            <div class="col-12 col-md-4 col-lg-3">
              <div class="lga-panel border rounded p-2">
                <input
                  v-model="lgaFilter"
                  class="form-control form-control-sm mb-2"
                  placeholder="Filter LGA…"
                />
                <div class="list-group list-group-flush lga-scroll">
                  <button
                    v-for="name in filteredLGAs"
                    :key="name"
                    class="list-group-item list-group-item-action"
                    :class="{ active: name === selectedLGA }"
                    @click="selectLGA(name)"
                  >
                    {{ name }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Chart -->
            <div class="col-12 col-md-8 col-lg-9">
              <div class="surface rounded">
                <div ref="chartEl" class="chart-el"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import maplibregl from 'maplibre-gl'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'

/* -------------------- Heat Map (vicnew.geojson) -------------------- */
const heatMapEl = ref(null)
let map

const metrics = [
  { key: 'No Motor Vehicles', label: 'No Motor Vehicles' },
  { key: 'One Motor Vehicle', label: 'One Motor Vehicle' },
  { key: 'Two Motor Vehicles', label: 'Two Motor Vehicles' },
  { key: 'Three Motor Vehicles', label: 'Three Motor Vehicles' },
  { key: 'Four or More Motor Vehicles', label: 'Four or More Motor Vehicles' }
]
const activeMetric = ref(metrics[1].key)
const geojsonCache = ref(null)

const setMetric = (key) => {
  activeMetric.value = key
  if (map) updateChoroplethColors()
}

async function loadGeoJSON() {
  const res = await fetch('/data/vicnew.geojson')
  if (!res.ok) throw new Error('Failed to load vicnew.geojson')
  const gj = await res.json()
  for (const f of gj.features) {
    const p = f.properties || {}
    for (const k of metrics.map(m => m.key)) {
      const v = p[k]
      p[k] = v == null ? 0 : Number(String(v).replace(/,/g, '')) || 0
    }
  }
  return gj
}

function quantiles(arr) {
  const a = arr.filter(n => Number.isFinite(n)).sort((x, y) => x - y)
  const pick = (q) => a[Math.floor(q * (a.length - 1))] ?? 0
  return [pick(0.10), pick(0.35), pick(0.60), pick(0.80), pick(0.95)]
}

function updateChoroplethColors() {
  const key = activeMetric.value
  const values = geojsonCache.value.features.map(f => f.properties[key] || 0)
  const stops = quantiles(values)

  map.setPaintProperty('regions-fill', 'fill-color', [
    'step', ['get', key],
    '#e6f2ff', stops[0], '#b3d9ff',
    stops[1], '#80bfff',
    stops[2], '#4da6ff',
    stops[3], '#1a8cff',
    stops[4], '#0066cc'
  ])
}

async function initHeatMap() {
  if (!geojsonCache.value) geojsonCache.value = await loadGeoJSON()

  map = new maplibregl.Map({
    container: heatMapEl.value,
    style: 'https://demotiles.maplibre.org/style.json',
    center: [144.9631, -37.8136],
    zoom: 7.2
  })
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')

  map.on('load', () => {
    map.addSource('regions', {
      type: 'geojson',
      data: geojsonCache.value,
      promoteId: 'Local Government Area'
    })

    map.addLayer({
      id: 'regions-fill',
      type: 'fill',
      source: 'regions',
      paint: { 'fill-color': '#b3d9ff', 'fill-opacity': 0.75 }
    })
    map.addLayer({
      id: 'regions-outline',
      type: 'line',
      source: 'regions',
      paint: { 'line-color': '#1f3b73', 'line-width': 0.8 }
    })

    updateChoroplethColors()

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: true })
    map.on('click', 'regions-fill', (e) => {
      const f = e.features?.[0]
      if (!f) return
      const p = f.properties || {}
      const area = p['Local Government Area'] || 'Area'
      const val = p[activeMetric.value] ?? 'n/a'
      popup.setLngLat(e.lngLat).setHTML(`
        <div style="min-width:220px">
          <div style="font-weight:600">${area}</div>
          <div class="text-muted" style="font-size:12px">${activeMetric.value}</div>
          <div style="font-weight:700">${Number(val).toLocaleString?.() ?? val}</div>
        </div>
      `).addTo(map)
    })
  })
}

/* -------------------- Line Chart (USERSTORY1.22.xlsx) -------------------- */
const chartEl = ref(null)
let chart
const lgaList = ref([])
const lgaFilter = ref('')
const selectedLGA = ref('')

const filteredLGAs = computed(() => {
  const q = lgaFilter.value.trim().toLowerCase()
  if (!q) return lgaList.value
  return lgaList.value.filter(n => n.toLowerCase().includes(q))
})

function detectKeys(row) {
  const keys = Object.keys(row)
  const LGA_KEY = keys.find(k => k.toLowerCase().includes('local government area')) || 'Local Government Area'
  const YEAR_KEY = keys.find(k => k.trim().toLowerCase() === 'year') || keys.find(k => k.startsWith('Year')) || 'Year'
  const VALUE_KEY = keys.find(k => k.toLowerCase().includes('estimated') && k.toLowerCase().includes('population'))
                    || 'Estimated Residency Population'
  return { LGA_KEY, YEAR_KEY, VALUE_KEY }
}

async function loadExcelRows() {
  const ab = await (await fetch('/data/USERSTORY1.22.xlsx')).arrayBuffer()
  const wb = XLSX.read(ab)
  const sheet = wb.Sheets[wb.SheetNames[0]]
  return XLSX.utils.sheet_to_json(sheet, { defval: null })
}

function renderChartFor(rows, lga, keys) {
  const { YEAR_KEY, VALUE_KEY } = keys
  const filtered = rows.filter(r => String(r[keys.LGA_KEY]).trim() === lga)

  const data = filtered
    .map(r => ({ y: Number(String(r[YEAR_KEY]).trim()), v: Number(r[VALUE_KEY]) || 0 }))
    .filter(d => Number.isFinite(d.y))
    .sort((a, b) => a.y - b.y)

  const years = data.map(d => d.y)
  const values = data.map(d => d.v)

  if (!chart) chart = echarts.init(chartEl.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 60, right: 20, top: 30, bottom: 40 },
    xAxis: { type: 'category', data: years, name: 'Year' },
    yAxis: { type: 'value', name: 'Estimated Residency Population' },
    series: [{ type: 'line', data: values, smooth: true, showSymbol: false }]
  })
}

async function initLineChart() {
  const rows = await loadExcelRows()
  const keys = detectKeys(rows[0] || {})

  const set = new Set(rows.map(r => String(r[keys.LGA_KEY]).trim()).filter(Boolean))
  lgaList.value = Array.from(set).sort()
  selectedLGA.value = selectedLGA.value || lgaList.value[0] || ''

  renderChartFor(rows, selectedLGA.value, keys)
  selectLGA.rows = rows
  selectLGA.keys = keys
}

function selectLGA(name) {
  selectedLGA.value = name
  if (selectLGA.rows && selectLGA.keys) {
    renderChartFor(selectLGA.rows, name, selectLGA.keys)
  }
}

/* -------------------- Mount/Unmount -------------------- */
onMounted(async () => {
  await initHeatMap()
  await initLineChart()
  window.addEventListener('resize', () => chart && chart.resize())
})
onBeforeUnmount(() => {
  map && map.remove()
  chart && chart.dispose()
})
</script>

<style scoped>
/* uses global body mint from index.html */
.text-mint-ink   { color: var(--mint-ink); }
.text-mint-ink-2 { color: color-mix(in srgb, var(--mint-ink) 80%, white); }

/* header blends with mint bg */
.mint-header{
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--mint-500) 35%, transparent), transparent 70%),
    transparent;
}

/* cards & surfaces */
.card{ border-radius: 16px; background:#fff; }
.card-surface{ box-shadow: var(--soft-shadow); border:1px solid rgba(0,0,0,.05); }
.card-header{ border-bottom: 1px solid #eef1f4; padding-block:.75rem; }

.surface{
  background:#fff;
  border:1px solid #eef1f4;
  box-shadow: 0 4px 12px rgba(0,0,0,.04);
}
.map-el{ width:100%; height:460px; border-radius:12px; }
.chart-el{ width:100%; height:420px; border-radius:12px; }

/* glassy home card */
.home-card{
  border:1px solid color-mix(in srgb, var(--mint-500) 50%, white);
  background: color-mix(in srgb, white 65%, var(--mint-500));
  backdrop-filter: blur(6px);
  box-shadow: 0 12px 28px rgba(0,0,0,.08);
}

/* mint button */
.btn-mint-outline{
  --mint: var(--mint-700);
  border:2px solid var(--mint);
  color: var(--mint-ink);
  font-weight:600;
  border-radius: 999px;
  transition: .18s ease;
}
.btn-mint-outline:hover{
  background: var(--mint-700);
  color: #fff;
}

/* chips */
.chip{
  display:inline-flex; align-items:center; gap:.4rem;
  padding:.18rem .6rem; border-radius:999px; font-size:.72rem; font-weight:600;
  border:1px solid rgba(0,0,0,.06); user-select:none;
}
.chip-mint{
  background: color-mix(in srgb, var(--mint-500) 25%, white);
  color: var(--mint-ink);
  border-color: color-mix(in srgb, var(--mint-500) 55%, white);
}
.chip-slate{ background: rgba(71,85,105,.08); color:#475569; }

/* segmented control */
.seg{
  display:inline-flex; gap:.4rem; padding:.3rem;
  background: color-mix(in srgb, var(--mint-500) 18%, white);
  border:1px solid color-mix(in srgb, var(--mint-500) 45%, white);
  border-radius: 14px;
}
.seg-btn{
  appearance:none; border:0; background: transparent;
  padding:.45rem .75rem; border-radius:10px; cursor:pointer;
  color:#0f172a; font-weight:600;
}
.seg-btn:hover{ background: color-mix(in srgb, var(--mint-500) 30%, white); }
.seg-btn.active{
  background:#fff;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}
.seg-btn:focus-visible{ outline:3px solid var(--mint-600); outline-offset:2px; }

/* LGA list */
.lga-panel{ background:#fff; }
.lga-scroll{ max-height:360px; overflow:auto; }
.lga-scroll .list-group-item{ border:0; padding:.45rem .6rem; border-radius:.5rem; margin:.1rem 0; }
.lga-scroll .list-group-item.active{
  background: color-mix(in srgb, var(--mint-500) 25%, white);
  color: var(--mint-ink);
  font-weight:700;
}

/* mobile tweaks */
@media (max-width: 576px){
  .map-el{ height:420px; }
  .chart-el{ height:380px; }
}
</style>
