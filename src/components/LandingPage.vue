<template>
  <div class="landing page-mint container-fluid px-0">
    <!-- NAV -->
    <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top shadow-sm-sm">
      <div class="container">
        <!-- Brand: bigger, bold, takes more space -->
        <a class="navbar-brand brand-mint fw-bold me-4 flex-grow-1" href="#">
          <span class="brand-badge">Ease Parking</span>
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <!-- Button-like nav items (routing unchanged) -->
            <li class="nav-item">
              <a class="nav-link btn-like active" href="#">Home</a>
            </li>
            <li class="nav-item">
              <router-link to="/insights" class="nav-link btn-like">Insights</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/live-parking" class="nav-link btn-like">Live Parking</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/green-choices" class="nav-link btn-like">Green Choices</router-link>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- SLOGAN / HERO -->
    <section class="slogan-band d-flex align-items-center text-center">
      <div class="container">
        <h1 class="display-6 fw-bold mb-2 text-mint-900">Less Circling, More Living</h1>
        <p class="text-mint-800 mb-0">Find, decide, and park faster — with real-time availability.</p>
      </div>
    </section>

    <!-- FEATURE TILES -->
    <section class="container py-4 py-md-5">
      <div class="row g-4">
        <!-- Car Ownership Trends -->
        <div class="col-12 col-md-6 col-lg-4">
          <div class="tile card h-100 shadow-soft">
            <div class="card-header bg-white d-flex align-items-center justify-content-between">
              <h2 class="h6 mb-0 text-uppercase fw-bold">Car Ownership Trends</h2>
              <span class="chip chip-mint">Insights</span>
            </div>
            <div class="card-body p-0">
              <div class="media-cover">
                <img :src="pub('ownership-trend.png.webp')" loading="lazy" alt="Car ownership trends" />
              </div>
            </div>
          </div>
        </div>

        <!-- Live Parking Map -->
        <div class="col-12 col-md-6 col-lg-4">
          <div class="tile card h-100 shadow-soft">
            <div class="card-header bg-white d-flex align-items-center justify-content-between">
              <h2 class="h6 mb-0 text-uppercase fw-bold">Live Parking Map</h2>
              <span class="chip chip-amber">Live</span>
            </div>
            <div class="card-body p-0">
              <div class="media-cover">
                <img :src="pub('heatmap.png')" loading="lazy" alt="Parking heatmap" />
              </div>
            </div>
          </div>
        </div>

        <!-- CO₂ Emission -->
        <div class="col-12 col-lg-4">
          <div class="tile card h-100 shadow-soft">
            <div class="card-header bg-white d-flex align-items-center justify-content-between">
              <h2 class="h6 mb-0 text-uppercase fw-bold">CO₂ Emission</h2>
              <span class="chip chip-slate">Sustainability</span>
            </div>
            <div class="card-body p-0">
              <div class="media-cover">
                <img :src="pub('ev-charging.jpg')" loading="lazy" alt="EV charging bays" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- BRIEF -->
      <div class="row g-4 mt-1">
        <div class="col-12">
          <div class="card shadow-soft">
            <div class="card-header bg-white d-flex align-items-center justify-content-between">
              <h2 class="h5 mb-0">Brief</h2>
              <span class="chip chip-outline">About</span>
            </div>
            <div class="card-body">
              <p class="mb-2">
                Our platform is designed for urban commuters who face the daily challenges of traffic congestion,
                limited parking availability, and high parking costs. These users often balance demanding work
                schedules with personal commitments, requiring efficient, reliable solutions to simplify their journeys.
              </p>
              <p class="mb-0">
                The platform delivers real-time and predictive parking availability, enabling users to locate
                convenient parking spots quickly and reduce time spent searching. By incorporating cost, proximity,
                and time-saving factors, it helps minimize travel stress, lower expenses, and improve overall
                commuting efficiency.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer glassy border-top">
      <div class="container py-4">
        <div class="row align-items-center gy-2">
          <div class="col-12 col-md">
            <strong>Ease Parking</strong> · Melbourne, Australia.
          </div>
          <div class="col-12 col-md text-md-end">
            Team Members: <span class="text-secondary">Neeraj · Payal · Anthony · Ying · Suleiman · Tian</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
// Build a URL to files under /public/img without triggering Vue's asset transform
const pub = (file) => `${import.meta.env.BASE_URL}img/${file}`;
</script>

<style scoped>
/* Mint palette tuned for good contrast and Aussie design sensibilities */
:root{
  --mint-25:#f6fffb;
  --mint-50:#ecfdf5;
  --mint-100:#d1fae5;
  --mint-200:#a7f3d0;
  --mint-600:#10b981;
  --mint-700:#059669;
  --mint-800:#047857;
  --mint-900:#065f46;

  --amber-500:#f59e0b;
  --slate-600:#475569;

  --ink:#0f172a;
  --card:#ffffff;
  --ring:#84e1bc;
}

.text-mint-800{ color:var(--mint-800); }
.text-mint-900{ color:var(--mint-900); }

/* 1) WHOLE PAGE MINT GREEN */
.page-mint{
  min-height: 100svh;
  background:
    radial-gradient(1200px 600px at 80% -10%, rgba(16,185,129,.12), transparent 60%),
    linear-gradient(180deg, var(--mint-50), var(--mint-25));
}

/* 2) Modern nav with button-like links */
.brand-badge{
  display:inline-block;
  padding:.45rem 1rem;
  background: linear-gradient(90deg, var(--mint-200), var(--mint-100));
  color:#0f5132;
  border-radius:.9rem;
  border:1px solid rgba(4,120,87,.12);
  letter-spacing:.2px;
  font-size:1.1rem;
}
.navbar .btn-like{
  border-radius: .7rem;
  padding: .45rem .85rem !important;
  line-height: 1.1;
  background: rgba(16,185,129,.10);
  border: 1px solid rgba(16,185,129,.20);
  color: var(--mint-900);
  transition: background .2s ease, transform .08s ease;
  margin-inline: .1rem;
}
.navbar .btn-like:hover{ background: rgba(16,185,129,.18); transform: translateY(-1px); color: var(--ink); }
.navbar .btn-like.active{ background: var(--mint-100); border-color: var(--mint-200); }
.navbar .btn-like:focus-visible{
  outline: 3px solid var(--ring);
  outline-offset: 2px;
}

/* 3) Slogan band */
.slogan-band{
  min-height: 28vh;
  background:
    linear-gradient(180deg, rgba(16,185,129,.10), rgba(16,185,129,0) 60%),
    transparent;
  border-bottom: 1px solid rgba(4,120,87,.12);
}

/* 4) Cards */
.card{ border-radius: 1rem; background: var(--card); }
.shadow-soft{ box-shadow: 0 12px 24px rgba(0,0,0,.05); }
.card-header{
  border-bottom: 1px solid #eef1f4;
  padding-block: .75rem;
}

/* 5) Small chips for labels */
.chip{
  display:inline-flex; align-items:center; gap:.4rem;
  padding:.2rem .6rem; border-radius: 999px; font-size:.72rem; font-weight:600;
  border:1px solid rgba(0,0,0,.06);
  user-select:none;
}
.chip-mint{ background: rgba(16,185,129,.10); color: var(--mint-900); border-color: rgba(16,185,129,.25);}
.chip-amber{ background: rgba(245,158,11,.10); color: #92400e; border-color: rgba(245,158,11,.25);}
.chip-slate{ background: rgba(71,85,105,.08); color: var(--slate-600); }

/* 6) Media boxes (fully responsive) */
.media-cover{
  position: relative; width: 100%; padding-top: 56.25%;
  overflow: hidden; border-bottom-left-radius: 1rem; border-bottom-right-radius: 1rem;
}
.media-cover > img{
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
  transition: transform .35s ease;
}
@media (hover:hover){
  .media-cover:hover > img{ transform: scale(1.03); }
}

/* 7) Footer with glassy look on mint background */
.footer.glassy{
  background: rgba(255,255,255,.7);
  backdrop-filter: saturate(140%) blur(6px);
}

/* 8) Small tweaks */
.tile .card-body{ padding: 0; }
.shadow-sm-sm{ box-shadow: 0 2px 10px rgba(0,0,0,.05); }

/* Accessibility: motion preference */
@media (prefers-reduced-motion: reduce){
  .media-cover > img{ transition: none; }
  .navbar .btn-like{ transition: none; }
}
</style>
