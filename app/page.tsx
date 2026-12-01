import Link from "next/link";

const headline = "FEBRIA CORE 3000  /  FASHION ENGINEERING  /  PATTERN DESIGN  /  PRODUCTION INTELLIGENCE  /  ";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#050b12] px-5 py-8 text-white md:py-12">
      <header className="mx-auto mb-8 w-full max-w-6xl overflow-hidden rounded-full border border-cyan-400/25 bg-slate-950/70 py-3 shadow-[0_0_30px_rgba(34,211,238,0.12)]" aria-label="FEBRIA CORE 3000">
        <div className="neon-marquee" role="text" aria-label={headline}>
          <div className="neon-marquee__track" aria-hidden="true">
            <span className="neon-marquee__text">{headline}</span>
            <span className="neon-marquee__text">{headline}</span>
          </div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl rounded-3xl border border-cyan-900/60 bg-gradient-to-br from-[#0d2938] via-[#0a1a29] to-[#08131e] p-8 shadow-2xl shadow-cyan-950/30 md:p-14">
        <p className="text-xs font-bold tracking-[.3em] text-cyan-400">FEBRIA CORE 3000 / FASHION ENGINEERING</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight md:text-6xl">From pattern design to production intelligence.</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300">Ruang kerja untuk pengukuran, draft pola, visualisasi fashion, pertukaran DXF, dan alur produksi. Fitur teknis masih berupa prototipe dan terus dikembangkan.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/workspace" className="rounded-lg bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 hover:shadow-[0_0_24px_rgba(34,211,238,0.4)]">Buka Workspace</Link>
          <Link href="/workspace/dxf-studio" className="rounded-lg border border-cyan-800 px-5 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-950/60">DXF Import / Export</Link>
        </div>
        <p className="mt-8 text-xs leading-5 text-slate-500">Prototype local-first. Draft dan hasil DXF bukan pola produksi tervalidasi. Periksa unit dan skala di aplikasi CAD sebelum digunakan.</p>
      </section>
    </main>
  );
}
