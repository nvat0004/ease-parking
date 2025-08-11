<template>
  <div class="liveparking page-mint container-fluid px-0">
    <!-- HERO / TITLE -->
    <header class="mint-hero">
      <div class="container d-flex align-items-center justify-content-between">
        <h1 class="h4 mb-0 fw-bold text-ink">LIVE PARKING</h1>
      </div>
    </header>

    <!-- TOP CONTROLS -->
    <section class="container py-3">
      <div class="row g-3">
        <!-- Search Destination -->
        <div class="col-12 col-md-6 col-lg-3">
          <div class="card h-100 glass-card">
            <div class="card-body">
              <label class="form-label fw-semibold small text-uppercase">Search destination</label>
              <div class="input-group">
                <input
                  v-model="q"
                  type="text"
                  class="form-control"
                  placeholder="Street, landmark, suburb…"
                  @keyup.enter="searchQuery"
                />
                <button class="btn btn-mint" type="button" @click="searchQuery" :disabled="loading">
                  {{ loading ? 'Searching…' : 'Search' }}
                </button>
              </div>
              <small class="text-muted d-block mt-1">OpenStreetMap Nominatim</small>
            </div>
          </div>
        </div>

        <!-- Use Location -->
        <div class="col-12 col-md-6 col-lg-3">
          <div class="card h-100 glass-card">
            <div class="card-body d-flex flex-column">
              <label class="form-label fw-semibold small text-uppercase">Use my location</label>
              <p class="text-secondary small mb-2">Pan to your current position.</p>
              <button class="btn btn-outline-mint mt-auto" type="button" @click="useMyLocation">
                Use my location
              </button>
            </div>
          </div>
        </div>

        <!-- PIN Code -->
        <div class="col-12 col-md-6 col-lg-3">
          <div class="card h-100 glass-card">
            <div class="card-body">
              <label class="form-label fw-semibold small text-uppercase">Search PIN code</label>
              <div class="input-group">
                <input
                  v-model="postcode"
                  inputmode="numeric"
                  class="form-control"
                  placeholder="e.g. 3000"
                  @keyup.enter="searchPostcode"
                />
                <button class="btn btn-mint" type="button" @click="searchPostcode" :disabled="loading">
                  Go
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Home -->
        <div class="col-12 col-md-6 col-lg-3">
          <div class="card h-100 glass-card">
            <div class="card-body d-flex flex-column justify-content-between">
              <label class="form-label fw-semibold small text-uppercase">Home</label>
              <p class="text-secondary small mb-2">Back to landing page.</p>
              <router-link to="/" class="btn btn-outline-mint">Home</router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MAP -->
    <section class="container pb-3">
      <div class="card shadow-none bg-white rounded-4 overflow-hidden">
        <div class="card-header bg-white d-flex align-items-center justify-content-between border-0 pb-0">
          <h2 class="h6 mb-0 text-ink">Interactive map — real-time parking spots</h2>
        </div>

        <div class="card-body position-relative pt-2">
          <div ref="mapEl" class="mapbox rounded-4"></div>

          <!-- viewport summary -->
          <div class="summary-pill shadow-soft">
            <strong>{{ viewFree.toLocaleString() }}</strong> free /
            <strong>{{ viewTotal.toLocaleString() }}</strong> total
            <span v-if="viewTotal"> ({{ Math.round((viewFree / viewTotal) * 100) }}%)</span>
          </div>

          <!-- legend -->
          <div class="legend shadow-soft">
            <span class="dot dot-green"></span> Available
            <span class="mx-2">·</span>
            <span class="dot dot-orange"></span> Some available
            <span class="mx-2">·</span>
            <span class="dot dot-red"></span> Full
          </div>

          <!-- loading overlay -->
          <div v-if="initialLoading" class="loading-overlay rounded-4">
            <div class="spinner-border text-mint" role="status">
              <span class="visually-hidden">Loading…</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import maplibregl from 'maplibre-gl'
import Papa from 'papaparse'

/* OSM raster basemap (no key, fast) */
const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors'
    }
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#eefcf7' } },
    { id: 'osm', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19 }
  ]
}

export default {
  name: 'LiveParking',
  data() {
    return {
      map: null,
      q: '',
      postcode: '',
      loading: false,
      initialLoading: true,
      viewFree: 0,
      viewTotal: 0
    }
  },
  methods: {
    toLngLat(location) {
      const parts = String(location).split(',').map(s => parseFloat(s.trim()))
      if (parts.length !== 2 || parts.some(Number.isNaN)) return null
      let [a, b] = parts
      if (Math.abs(a) > 90 && Math.abs(b) <= 90) [a, b] = [b, a]
      const lat = a, lon = b
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
      return [lon, lat]
    },
    async loadCSVFeatureCollection() {
      const text = await (await fetch('/data/on-street-parking-bay-sensors.csv')).text()
      const { data: rows } = Papa.parse(text, { header: true, dynamicTyping: true, skipEmptyLines: true })
      const features = []
      for (const r of rows) {
        const ll = this.toLngLat(r.Location)
        if (!ll) continue
        const raw = r.Status_Description || 'Unknown'
        const status = raw === 'Unoccupied' ? 'Unoccupied' : (raw === 'Present' ? 'Occupied' : raw)
        features.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: ll },
          properties: {
            status,
            zone: r.Zone_Number ?? null,
            kerbside_id: r.KerbsideID ?? null,
            last_updated: r.Lastupdated ?? null,
            status_timestamp: r.Status_Timestamp ?? null,
            street: r.Street || r.Street_Name || r['Street Name'] || r.Road_Name || null
          }
        })
      }
      return { type: 'FeatureCollection', features }
    },

    async initMap() {
      this.map = new maplibregl.Map({
        container: this.$refs.mapEl,
        style: OSM_STYLE,
        center: [144.9631, -37.8136],
        zoom: 12
      })
      this.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')

      const fc = await this.loadCSVFeatureCollection()

      this.map.on('load', () => {
        this.map.addSource('parking', {
          type: 'geojson',
          data: fc,
          cluster: true,
          clusterRadius: 42,
          clusterProperties: {
            free: ['+', ['case', ['==', ['get', 'status'], 'Unoccupied'], 1, 0]],
            total: ['+', 1]
          }
        })

        // Clusters
        this.map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'parking',
          filter: ['has', 'point_count'],
          paint: {
            'circle-radius': ['interpolate', ['linear'], ['get', 'point_count'], 10, 14, 100, 24, 500, 36],
            'circle-color': [
              'case',
              ['all', ['has', 'free'], ['has', 'total']],
              ['interpolate', ['linear'], ['/', ['to-number', ['get', 'free']], ['max', 1, ['to-number', ['get', 'total']]]],
                0, '#ef4444', 0.0001, '#f59e0b', 1, '#34d399'],
              '#60a5fa'
            ],
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1.2
          }
        })
        this.map.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'parking',
          filter: ['has', 'point_count'],
          layout: { 'text-field': ['concat', ['to-string', ['get', 'free']], '/', ['to-string', ['get', 'total']]], 'text-size': 12 },
          paint: { 'text-color': '#1f2937' }
        })

        // Single bays
        this.map.addLayer({
          id: 'unclustered',
          type: 'circle',
          source: 'parking',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3, 15, 6],
            'circle-color': ['match', ['get', 'status'], 'Unoccupied', '#34d399', 'Occupied', '#ef4444', '#60a5fa'],
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1
          }
        })

        const clickPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: true })
        const hoverPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, anchor: 'bottom-left' })

        // Click cluster -> summary & zoom
        this.map.on('click', 'clusters', (e) => {
          const f = e.features?.[0]; if (!f) return
          const coords = f.geometry.coordinates.slice()
          const free = Number(f.properties.free ?? 0)
          const total = Number(f.properties.total ?? 0)
          const pct = total ? Math.round((free / total) * 100) : 0
          clickPopup.setLngLat(coords).setHTML(`
            <div style="min-width:220px">
              <div><b>Area summary</b></div>
              <div>Free bays: ${free.toLocaleString()}</div>
              <div>Total bays: ${total.toLocaleString()}</div>
              <div>Availability: ${pct}%</div>
              <div class="text-muted" style="font-size:12px">Click again to zoom in</div>
            </div>`).addTo(this.map)
          this.map.getSource('parking').getClusterExpansionZoom(f.properties.cluster_id, (err, zoom) => {
            if (!err) this.map.easeTo({ center: coords, zoom })
          })
        })

        // Hover tooltips
        this.map.on('mousemove', 'clusters', (e) => {
          const f = e.features?.[0]; if (!f) return
          const free = Number(f.properties.free ?? 0)
          const total = Number(f.properties.total ?? 0)
          const pct = total ? Math.round((free / total) * 100) : 0
          hoverPopup.setLngLat(e.lngLat).setHTML(`<b>Available:</b> ${free}/${total} (${pct}%)`).addTo(this.map)
        })
        this.map.on('mouseleave', 'clusters', () => hoverPopup.remove())

        this.map.on('mousemove', 'unclustered', (e) => {
          const p = e.features?.[0]?.properties || {}
          const street = p.street || ''
          const statusText = (p.status === 'Unoccupied') ? '<span style="color:#059669">Available</span>' : '<span style="color:#b91c1c">Occupied</span>'
          hoverPopup.setLngLat(e.lngLat).setHTML(`
            <div><b>${statusText}</b></div>
            ${street ? `<div>${street}</div>` : ''}
            <div>Zone: ${p.zone ?? 'n/a'}</div>
            <div class="text-muted" style="font-size:12px">Kerbside: ${p.kerbside_id ?? 'n/a'}</div>
          `).addTo(this.map)
        })
        this.map.on('mouseleave', 'unclustered', () => hoverPopup.remove())

        // Viewport summary
        const updateSummary = () => {
          let free = 0, total = 0
          const clusters = this.map.queryRenderedFeatures({ layers: ['clusters'] })
          const points   = this.map.queryRenderedFeatures({ layers: ['unclustered'] })
          clusters.forEach(f => { free += Number(f.properties.free || 0); total += Number(f.properties.total || 0) })
          points.forEach(f => { total += 1; if (f.properties?.status === 'Unoccupied') free += 1 })
          this.viewFree = free; this.viewTotal = total
        }
        updateSummary()
        this.map.on('moveend', updateSummary)

        this.initialLoading = false
      })
    },

    // ------- Search controls -------
    async geocode(query) {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=au&q=${encodeURIComponent(query)}`
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
      const data = await res.json()
      const first = data[0]; if (!first) return null
      return [parseFloat(first.lon), parseFloat(first.lat)]
    },
    async searchQuery() {
      if (!this.q || !this.map) return
      this.loading = true
      try {
        const center = await this.geocode(`${this.q}, Victoria, Australia`)
        if (center) this.map.flyTo({ center, zoom: 14 }); else alert('Place not found')
      } finally { this.loading = false }
    },
    async searchPostcode() {
      if (!this.postcode || !this.map) return
      this.loading = true
      try {
        const center = await this.geocode(`${this.postcode}, Victoria, Australia`)
        if (center) this.map.flyTo({ center, zoom: 14 }); else alert('PIN code not found')
      } finally { this.loading = false }
    },
    useMyLocation() {
      if (!this.map || !navigator.geolocation) return
      navigator.geolocation.getCurrentPosition(pos => {
        const { longitude, latitude } = pos.coords
        this.map.flyTo({ center: [longitude, latitude], zoom: 15 })
        new maplibregl.Marker({ color: '#34d399' }).setLngLat([longitude, latitude]).addTo(this.map)
      })
    }
  },
  mounted() { this.initMap() },
  beforeUnmount() { if (this.map) this.map.remove() }
}
</script>

<style scoped>
/* ===== Mint theme (exact mint background) ===== */
:root{
  --mint-500:#ADEBB3;      /* page background mint (from your sample) */
  --mint-600:#7DDFA0;      /* darker mint for accents */
  --mint-700:#4FC784;      /* hover */
  --ink:#0b3b27;
  --soft-shadow: 0 12px 28px rgba(0,0,0,.08);
}

.page-mint{
  background: var(--mint-500);
  min-height: 100svh;
}

/* Title area with subtle glass on mint */
.mint-hero{
  padding: 1rem 0;
  background:
    linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.35));
  backdrop-filter: blur(6px);
  border-bottom: 1px solid rgba(0,0,0,.06);
}

.text-ink{ color: var(--ink); }

/* Cards (glass over mint) */
.glass-card{
  border-radius: 1rem;
  border: 1px solid rgba(0,0,0,.06);
  background: rgba(255,255,255,.85);
  backdrop-filter: blur(6px);
  box-shadow: var(--soft-shadow);
}
.card{ border-radius: 1rem; }

.btn-mint{
  background: var(--mint-600);
  border-color: var(--mint-600);
  color:#0b3b27;
  font-weight: 700;
  border-radius: 999px;
}
.btn-mint:hover{ background: var(--mint-700); border-color: var(--mint-700); color:#08311f; }

.btn-outline-mint{
  border-radius: 999px;
  border:2px solid var(--mint-600);
  color:#08311f;
  font-weight:700;
  background: transparent;
}
.btn-outline-mint:hover{ background: var(--mint-600); color:#08311f; }

/* Map */
.mapbox{
  width:100%;
  height: 70vh;              /* desktop */
  background:#f7fffb;
}

/* Overlays */
.shadow-soft{ box-shadow: var(--soft-shadow); }

.legend, .summary-pill{
  position:absolute;
  background: rgba(255,255,255,.92);
  border:1px solid rgba(0,0,0,.06);
  border-radius:.75rem;
  padding:.4rem .6rem;
  font-size:.9rem;
}
.legend{ left:12px; bottom:12px; }
.summary-pill{ right:12px; top:12px; }

.dot{ display:inline-block; width:.7rem; height:.7rem; border-radius:50%; margin-right:.35rem; vertical-align:middle; }
.dot-green{ background:#34d399; } .dot-orange{ background:#f59e0b; } .dot-red{ background:#ef4444; }

.loading-overlay{
  position:absolute; inset:0;
  display:flex; align-items:center; justify-content:center;
  background: rgba(255,255,255,.65);
}
.spinner-border.text-mint{ color: var(--mint-600); }

/* Responsive tweaks */
@media (max-width: 992px){
  .mapbox{ height: 62vh; }
}
@media (max-width: 576px){
  .mapbox{ height: 56vh; }
  .legend, .summary-pill{ font-size:.85rem; }
}
</style>
