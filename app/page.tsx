import Link from "next/link";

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
              <span>Buka Workspace</span>
              <span className="action-arrow">↗</span>
            </Link>
            <Link href="/workspace/dxf-studio" className="ghost-action">
              <span className="action-icon">⌗</span>
              <span>DXF Studio</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual" aria-label="Visualisasi sistem fashion engineering">
          <div className="frame-corners" aria-hidden="true" />
          <div className="scanline" aria-hidden="true" />
          <div className="fashion-form" aria-hidden="true">
            <div className="form-head" />
            <div className="form-neck" />
            <div className="form-body"><i /><i /><i /></div>
            <div className="form-leg left" />
            <div className="form-leg right" />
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

      <footer className="site-footer">
        <p><span>NOTICE</span> Prototype local-first. Validasi unit dan skala di CAD sebelum produksi.</p>
        <div className="coordinates">COORD <b>35.6762° N</b> / <b>139.6503° E</b></div>
      </footer>
    </main>
  );
}
