import Link from "next/link";
import { MODULES } from "@/lib/febria/store";

const marquee = "FEBRIA CORE 3000  /  FASHION ENGINEERING  /  PATTERN DESIGN  /  PRODUCTION INTELLIGENCE  /  ";

export default function HomePage() {
  return (
    <main className="home-shell">
      <div className="cinema-grain" aria-hidden="true" />
      <div className="orb orb-one" aria-hidden="true" />
      <div className="orb orb-two" aria-hidden="true" />

      <nav className="topbar" aria-label="Navigasi utama">
        <Link className="brand" href="/" aria-label="FEBRIA CORE 3000">
          <span className="brand-mark">F</span>
          <span>FEBRIA <b>CORE</b></span>
        </Link>
        <div className="topbar-status">
          <span className="live-dot" />
          <span>LOCAL SYSTEM</span>
          <span className="status-code">3000</span>
        </div>
      </nav>

      <div className="neon-marquee top-marquee" aria-label={marquee}>
        <div className="neon-marquee__track" aria-hidden="true">
          <span className="neon-marquee__text">{marquee}</span>
          <span className="neon-marquee__text">{marquee}</span>
        </div>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span>01</span> NEXT-GENERATION FASHION ENGINEERING</div>
          <h1 className="hero-title">
            <span className="title-line title-reveal">Shape the</span>
            <span className="title-line title-reveal title-delay">future of</span>
            <span className="title-outline title-reveal title-delay-two">fashion.</span>
          </h1>
          <p className="hero-description">
            Dari pengukuran presisi hingga produksi cerdas. Ubah ide menjadi pola,
            visual, dan data manufaktur dalam satu sistem digital.
          </p>
          <div className="hero-actions">
            <Link href="/workspace" className="primary-action">
              <span>Buka Workspace</span><span className="action-arrow">↗</span>
            </Link>
            <Link href="/workspace/dxf-studio" className="ghost-action">
              <span className="action-icon">⌗</span><span>DXF Studio</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual" aria-label="Visualisasi sistem fashion engineering">
          <div className="frame-corners" aria-hidden="true" />
          <div className="scanline" aria-hidden="true" />
          <div className="fashion-form" aria-hidden="true">
            <div className="form-head" /><div className="form-neck" />
            <div className="form-body"><i /><i /><i /></div>
            <div className="form-leg left" /><div className="form-leg right" />
          </div>
          <div className="floating-tag tag-a"><span>01</span> SILHOUETTE</div>
          <div className="floating-tag tag-b"><span>02</span> PATTERN</div>
          <div className="data-card">
            <div className="data-card-head"><span>SYSTEM STATUS</span><b>LIVE</b></div>
            <div className="waveform" aria-hidden="true">
              {[20,38,28,48,32,58,44,72,38,52,64,40,82,54,68,36,48,30].map((height, index) => (
                <i key={index} style={{ height }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-10" aria-labelledby="module-directory">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.28em] text-cyan-400">SYSTEM DIRECTORY / 001—014</p>
            <h2 id="module-directory" className="mt-2 text-2xl font-black text-white md:text-3xl">Pilih fitur FEBRIA CORE</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">Klik kartu untuk membuka halaman fitur. Setiap modul memiliki ruang kerja dan fungsi sesuai kategorinya.</p>
          </div>
          <Link href="/workspace" className="text-sm font-semibold text-cyan-300 hover:text-white">Lihat dashboard →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULES.map((module, index) => (
            <Link key={module.key} href={module.href} className="group rounded-xl border border-cyan-950 bg-slate-950/70 p-4 transition duration-300 hover:-translate-y-1 hover:border-cyan-400 hover:bg-cyan-950/30 hover:shadow-[0_0_28px_#22d3ee18]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[.2em] text-cyan-400">MODULE {(index + 1).toString().padStart(2, "0")}</span>
                <span className="text-cyan-400 transition group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
              </div>
              <h3 className="mt-4 font-bold text-white transition group-hover:text-cyan-200">{module.title}</h3>
              <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">{module.description}</p>
              <p className="mt-4 text-[11px] font-semibold tracking-wider text-cyan-300">BUKA FITUR →</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <p><span>NOTICE</span> Prototype local-first. Validasi unit dan skala di CAD sebelum produksi.</p>
        <div className="coordinates">FEBRIA CORE 3000 <b>·</b> FASHION ENGINEERING</div>
      </footer>
    </main>
  );
}
