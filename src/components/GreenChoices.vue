
<template>
  <div class="green-choices page-mint container-fluid px-0">
    <!-- HEADER -->
    <header class="mint-hero">
      <div class="container d-flex align-items-center justify-content-between gap-3">
        <h1 class="h5 fw-bold mb-0 text-ink">CO₂ Emission (Green choices)</h1>
        <router-link to="/" class="btn btn-outline-mint">Home</router-link>
      </div>
    </header>

    <!-- SUBTITLE + CONTROLS -->
    <section class="container py-3">
      <div class="glass-row d-flex flex-wrap gap-3 align-items-center justify-content-between">
        <div class="d-flex align-items-center gap-2">
          <h2 class="h6 mb-0 text-ink-2">CO₂ emission for each vehicle</h2>
          <span class="chip chip-mint">Interactive</span>
        </div>

        <div class="d-flex flex-wrap gap-2">
          <select class="form-select form-select-sm select-mint" v-model.number="tripKm" @change="render()">
            <option :value="5">Trip: 5 km</option>
            <option :value="10">Trip: 10 km</option>
            <option :value="20">Trip: 20 km</option>
            <option :value="50">Trip: 50 km</option>
          </select>

          <select class="form-select form-select-sm select-mint" v-model="sortMode" @change="render()">
            <option value="none">Sort: none</option>
            <option value="asc">Sort: low → high</option>
            <option value="desc">Sort: high → low</option>
          </select>
        </div>
      </div>
    </section>

    <!-- CHART -->
    <section class="container pb-4 pb-md-5">
      <div class="card chart-card shadow-soft">
        <div class="card-body">
          <div ref="barEl" class="chart-box rounded-4"></div>
          <small class="text-secondary d-block mt-2">
            Hover to see exact values · Wheel/Pinch to zoom the categories · Click a bar to highlight · Use the toolbox to toggle line/bar.
          </small>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

const VEHICLES = [
  { name: 'Car (Petrol)', factor: 180 },
  { name: 'Car (Hybrid)', factor: 100 },
  { name: 'EV (AU grid)', factor: 80 },
  { name: 'Bus',          factor: 70 },
  { name: 'Train',        factor: 45 },
  { name: 'Tram',         factor: 35 },
  { name: 'Bike/Walk',    factor: 0  }
]

/* UI state */
const tripKm   = ref(5)
const sortMode = ref('none')

/* Chart refs */
const barEl = ref(null)
let chart

/* helper: gradient from green -> orange -> red based on value */
function mintHeatColor(val, min, max) {
  if (max === min) return '#34d399'
  const t = (val - min) / (max - min) // 0..1
  if (t <= 0.5) {
    const k = t / 0.5
    return echarts.color.lerp(k, ['#34d399', '#f59e0b'])
  } else {
    const k = (t - 0.5) / 0.5
    return echarts.color.lerp(k, ['#f59e0b', '#ef4444'])
  }
}

/* compute series data for current trip length */
function buildData() {
  const rows = VEHICLES.map(v => ({
    name: v.name,
    valueKg: +(v.factor * tripKm.value / 1000).toFixed(2) // grams -> kg
  }))

  if (sortMode.value === 'asc') rows.sort((a, b) => a.valueKg - b.valueKg)
  if (sortMode.value === 'desc') rows.sort((a, b) => b.valueKg - a.valueKg)

  return rows
}

function render() {
  if (!chart) chart = echarts.init(barEl.value)

  const rows = buildData()
  const names = rows.map(r => r.name)
  const values = rows.map(r => r.valueKg)
  const min = Math.min(...values), max = Math.max(...values)

  chart.setOption({
    backgroundColor: '#ffffff',
    grid: { left: 56, right: 18, top: 24, bottom: 64 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: v => `${v} kg CO₂ (trip ${tripKm.value} km)`
    },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: { interval: 0, rotate: 16 }
    },
    yAxis: {
      type: 'value',
      name: 'kg CO₂ per trip',
      nameGap: 12,
      splitLine: { lineStyle: { color: '#eef1f4' } }
    },
    dataZoom: [
      { type: 'inside', xAxisIndex: 0 },
      { type: 'slider', xAxisIndex: 0, height: 16, bottom: 22 }
    ],
    toolbox: {
      right: 8,
      feature: {
        magicType: { type: ['line', 'bar'] },
        restore: {},
        saveAsImage: {}
      }
    },
    series: [{
      name: 'CO₂',
      type: 'bar',
      data: values,
      itemStyle: {
        color: (p) => mintHeatColor(p.value, min, max),
        borderRadius: [8, 8, 0, 0]
      },
      emphasis: {
        itemStyle: { shadowBlur: 14, shadowColor: 'rgba(0,0,0,.16)' }
      },
      label: { show: true, position: 'top', formatter: '{c}' }
    }]
  })
}

/* interactions: click to emphasize the bar */
function wireClickHighlight() {
  chart?.off('click')
  chart?.on('click', (params) => {
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 })
    chart.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: params.dataIndex })
  })
}

onMounted(() => {
  render()
  wireClickHighlight()
  const onResize = () => chart && chart.resize()
  window.addEventListener('resize', onResize)
  // store to remove on unmount
  window.__gc_onResize = onResize
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', window.__gc_onResize)
  chart && chart.dispose()
})
</script>

<style scoped>
/* ===== Theme ===== */
:root{
  --mint-500:#ADEBB3;      /* page background (your mint) */
  --mint-600:#7DDFA0;      /* accent */
  --mint-700:#4FC784;      /* hover */
  --ink:#0b3b27;           /* dark text on mint */
  --ink-2:#1d4a37;         /* secondary dark */
  --soft-shadow: 0 12px 28px rgba(0,0,0,.08);
}

/* Page background */
.page-mint{
  background: var(--mint-500);
  min-height: 100svh;
}

/* Header with subtle glass effect */
.mint-hero{
  padding: .9rem 0;
  background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.35));
  border-bottom: 1px solid rgba(0,0,0,.06);
  backdrop-filter: blur(6px);
}

/* Text colors on mint */
.text-ink{ color: var(--ink); }
.text-ink-2{ color: var(--ink-2); }

/* Glass row that holds controls */
.glass-row{
  width: 100%;
  background: rgba(255,255,255,.85);
  border: 1px solid rgba(0,0,0,.06);
  border-radius: 14px;
  padding: .75rem .9rem;
  backdrop-filter: blur(6px);
  box-shadow: var(--soft-shadow);
}

/* Mint chips */
.chip{
  display:inline-flex; align-items:center;
  padding:.2rem .6rem; border-radius:999px;
  font-size:.72rem; font-weight:600; user-select:none;
  border:1px solid rgba(0,0,0,.06);
}
.chip-mint{ background: rgba(125,223,160,.18); color: var(--ink); }

/* Buttons */
.btn-outline-mint{
  border-radius: 999px;
  border:2px solid var(--mint-600);
  color:#08311f; font-weight:700; background: transparent;
}
.btn-outline-mint:hover{ background: var(--mint-600); color:#08311f; }

/* Selects with mint focus */
.select-mint{
  min-width: 180px;
  border: 1.5px solid rgba(0,0,0,.12);
  border-radius: .6rem;
  background-color: #fff;
}
.select-mint:focus{
  border-color: var(--mint-600);
  box-shadow: 0 0 0 .2rem rgba(125,223,160,.25);
}

/* Card & chart */
.chart-card{
  border: 1px solid rgba(0,0,0,.06);
  border-radius: 16px;
  background: #ffffff;
}
.shadow-soft{ box-shadow: var(--soft-shadow); }

.chart-box{
  /* responsive height across devices */
  height: clamp(320px, 60vh, 520px);
  background: #ffffff;
  border: 1px solid #eef1f4;
}

/* Focus a11y */
:focus-visible{ outline: 3px solid var(--mint-600); outline-offset: 2px; }
</style>
