"use client";

import { useEffect, useMemo, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type Point = { x: number; y: number };
type Shape = {
  id: string;
  kind: "line" | "polyline" | "polygon";
  points: Point[];
  stroke: string;
  strokeWidth: number;
  closed?: boolean;
};
type Props = { svg: string; onSave: (svg: string, width: number, height: number) => void };

const btn = "rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 disabled:opacity-40";
const activeBtn = "rounded-lg border border-cyan-400 bg-cyan-950 px-3 py-2 text-xs font-semibold text-cyan-200";

function parseSvg(source: string): { shapes: Shape[]; viewBox: [number, number, number, number] } {
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
  if (parsed.querySelector("parsererror")) throw new Error("Draft SVG tidak dapat dibaca.");
  const root = parsed.documentElement;
  const raw = (root.getAttribute("viewBox") || "0 0 800 600").trim().split(/[ ,]+/).map(Number);
  const viewBox: [number, number, number, number] = raw.length === 4 && raw.every(Number.isFinite) ? [raw[0], raw[1], Math.max(1, raw[2]), Math.max(1, raw[3])] : [0, 0, 800, 600];
  const shapes: Shape[] = [];
  root.querySelectorAll("line,polyline,polygon").forEach((node, index) => {
    const tag = node.tagName.toLowerCase();
    let points: Point[] = [];
    if (tag === "line") {
      points = [{ x: Number(node.getAttribute("x1") || 0), y: Number(node.getAttribute("y1") || 0) }, { x: Number(node.getAttribute("x2") || 0), y: Number(node.getAttribute("y2") || 0) }];
    } else {
      const values = (node.getAttribute("points") || "").trim().split(/[ ,]+/).filter(Boolean).map(Number);
      for (let i = 0; i + 1 < values.length; i += 2) points.push({ x: values[i], y: values[i + 1] });
    }
    if (points.length >= 2 && points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) {
      shapes.push({ id: `shape-${index + 1}`, kind: tag as Shape["kind"], points, stroke: node.getAttribute("stroke") || "#111827", strokeWidth: Number(node.getAttribute("stroke-width") || 2), closed: tag === "polygon" });
    }
  });
  if (!shapes.length) throw new Error("Draft ini belum memiliki geometri yang dapat diedit. Buat ulang draft melalui AI Pattern Generator versi terbaru.");
  return { shapes, viewBox };
}

function boundsOf(shapes: Shape[]) {
  const points = shapes.flatMap(shape => shape.points);
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}


function offsetPolygon(points: Point[], distance: number): Point[] {
  if (points.length < 3 || distance <= 0) return [];
  const area = points.reduce((sum, p, i) => {
    const next = points[(i + 1) % points.length];
    return sum + p.x * next.y - next.x * p.y;
  }, 0);
  const orientation = area >= 0 ? 1 : -1;
  return points.map((point, i) => {
    const prev = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const lenA = Math.hypot(point.x - prev.x, point.y - prev.y) || 1;
    const lenB = Math.hypot(next.x - point.x, next.y - point.y) || 1;
    const n1 = { x: orientation * (point.y - prev.y) / lenA, y: -orientation * (point.x - prev.x) / lenA };
    const n2 = { x: orientation * (next.y - point.y) / lenB, y: -orientation * (next.x - point.x) / lenB };
    const nx = n1.x + n2.x, ny = n1.y + n2.y;
    const length = Math.hypot(nx, ny) || 1;
    const ux = nx / length, uy = ny / length;
    const dot = Math.max(0.25, ux * n1.x + uy * n1.y);
    const amount = Math.min(distance / dot, distance * 4);
    return { x: point.x + ux * amount, y: point.y + uy * amount };
  });
}
function notchSegments(points: Point[], depth: number): Array<[Point, Point]> {
  return points.map((point, i) => {
    const prev = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const ax = point.x - prev.x, ay = point.y - prev.y;
    const bx = point.x - next.x, by = point.y - next.y;
    const al = Math.hypot(ax, ay) || 1, bl = Math.hypot(bx, by) || 1;
    const x = ax / al + bx / bl, y = ay / al + by / bl;
    const len = Math.hypot(x, y) || 1;
    return [point, { x: point.x - x / len * depth, y: point.y - y / len * depth }] as [Point, Point];
  });
}

export default function PatternEditor({ svg, onSave }: Props) {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [viewBox, setViewBox] = useState<[number, number, number, number]>([0, 0, 800, 600]);
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [scale, setScale] = useState(100);
  const [seamMm, setSeamMm] = useState(10);
  const [showNotches, setShowNotches] = useState(true);
  const [showGrainline, setShowGrainline] = useState(true);

  useEffect(() => {
    try {
      const result = parseSvg(svg);
      setShapes(result.shapes);
      setViewBox(result.viewBox);
      setSelectedId(result.shapes[0]?.id || "");
      setScale(100);
      setError("");
      setNotice("Draft dimuat. Pilih garis atau titik untuk mulai mengedit.");
    } catch (cause) {
      setShapes([]);
      setError(cause instanceof Error ? cause.message : "Gagal membaca SVG.");
    }
  }, [svg]);

  const selected = shapes.find(shape => shape.id === selectedId) || null;
  const bounds = useMemo(() => shapes.length ? boundsOf(shapes) : null, [shapes]);
  const closedSelected = selected?.closed ? selected.points : null;
  const allowancePoints = closedSelected ? offsetPolygon(closedSelected, seamMm * 0.8) : [];
  const notches = closedSelected && showNotches ? notchSegments(closedSelected, 9) : [];
  const toPoint = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return { x: 0, y: 0 };
    const point = svg.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    return { x: local.x, y: local.y };
  };
  const movePoint = (event: ReactPointerEvent<SVGSVGElement>) => {
    const target = event.target as SVGElement;
    const shapeId = target.getAttribute("data-shape");
    const pointIndex = Number(target.getAttribute("data-point"));
    if (!shapeId || !Number.isInteger(pointIndex) || !target.hasPointerCapture?.(event.pointerId)) return;
    const point = toPoint(event);
    setShapes(current => current.map(shape => shape.id === shapeId ? { ...shape, points: shape.points.map((p, i) => i === pointIndex ? point : p) } : shape));
  };
  const scalePattern = (next: number) => {
    const factor = next / scale;
    if (!bounds || !Number.isFinite(factor) || factor <= 0) return;
    const cx = (bounds.minX + bounds.maxX) / 2, cy = (bounds.minY + bounds.maxY) / 2;
    setShapes(current => current.map(shape => ({ ...shape, points: shape.points.map(p => ({ x: cx + (p.x - cx) * factor, y: cy + (p.y - cy) * factor })) })));
    setScale(next);
    setNotice(`Skala geometri diubah menjadi ${next}%.`);
  };
  const deleteSelected = () => {
    if (!selected) return;
    const next = shapes.filter(shape => shape.id !== selected.id);
    setShapes(next);
    setSelectedId(next[0]?.id || "");
    setNotice("Elemen terpilih dihapus. Simpan perubahan untuk memperbarui draft.");
  };
  const save = () => {
    if (!shapes.length || !bounds) return;
    const pad = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY, 40) * 0.08;
    const minX = bounds.minX - pad, minY = bounds.minY - pad;
    const width = Math.max(1, bounds.maxX - bounds.minX + pad * 2), height = Math.max(1, bounds.maxY - bounds.minY + pad * 2);
    const elements = shapes.map(shape => {
      const points = shape.points.map(p => `${Number(p.x.toFixed(3))},${Number(p.y.toFixed(3))}`).join(" ");
      if (shape.kind === "line") return `<line x1="${shape.points[0].x}" y1="${shape.points[0].y}" x2="${shape.points[1].x}" y2="${shape.points[1].y}" fill="none" stroke="${shape.stroke}" stroke-width="${shape.strokeWidth}"/>`;
      return `<${shape.kind} points="${points}" fill="none" stroke="${shape.stroke}" stroke-width="${shape.strokeWidth}"/>`;
    }).join("\n");
    const selectedClosed = shapes.find(shape => shape.id === selectedId && shape.closed);
    const allowance = selectedClosed && seamMm > 0 ? offsetPolygon(selectedClosed.points, seamMm * 0.8) : [];
    const allowanceSvg = allowance.length >= 3 ? `<polygon points="${allowance.map(p=>`${p.x},${p.y}`).join(" ")}" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="7 5"/>` : "";
    const notchSvg = selectedClosed && showNotches ? notchSegments(selectedClosed.points, 9).map(([a,b])=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#a855f7" stroke-width="3"/>`).join("") : "";
    const grainX = (bounds.minX + bounds.maxX) / 2;
    const grainSvg = showGrainline ? `<line x1="${grainX}" y1="${bounds.minY+12}" x2="${grainX}" y2="${bounds.maxY-12}" stroke="#0284c7" stroke-width="2" stroke-dasharray="8 5"/>` : "";
    const result = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" width="${(width / 8).toFixed(2)}cm" height="${(height / 8).toFixed(2)}cm"><rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="#fff"/>\\n${elements}\\n${allowanceSvg}${notchSvg}${grainSvg}\\n</svg>`;
    onSave(result, width / 8, height / 8);
    setNotice("Perubahan tersimpan ke draft lokal. Buka Export Center untuk mengunduh SVG.");
  };

  if (error) return <div className="space-y-4"><div role="alert" className="rounded-lg border border-amber-700 bg-amber-950/30 p-4 text-sm text-amber-200">{error}</div><a href="/workspace/generator" className={btn}>Buka Pattern Generator</a></div>;

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-300">Pilih bentuk untuk mengaktifkan titik kontrol. Seret titik pada kanvas untuk mengubah geometri.</p><p className="mt-1 text-xs text-slate-500">{shapes.length} elemen · {shapes.reduce((n, s) => n + s.points.length, 0)} titik kontrol</p></div><div className="flex flex-wrap gap-2"><button className={btn} onClick={() => setShapes(current => current.map(shape => ({ ...shape, points: shape.points.map(p => ({ x: p.x, y: p.y })) })))}>Refresh</button><button className={btn} disabled={!selected} onClick={deleteSelected}>Hapus elemen</button><button className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300" disabled={!shapes.length} onClick={save}>Simpan perubahan</button></div></div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="overflow-hidden rounded-xl border border-slate-700 bg-white">
        <svg viewBox={viewBox.join(" ")} className="h-[520px] w-full touch-none" onPointerMove={movePoint} onPointerUp={event => { const target = event.target as SVGElement; if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId); }} onPointerCancel={event => { const target = event.target as SVGElement; if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId); }}>
          <rect x={viewBox[0]} y={viewBox[1]} width={viewBox[2]} height={viewBox[3]} fill="#fff"/>
          {shapes.map(shape => <g key={shape.id} onClick={() => setSelectedId(shape.id)} className="cursor-pointer">
            {shape.kind === "line" ? <line x1={shape.points[0].x} y1={shape.points[0].y} x2={shape.points[1].x} y2={shape.points[1].y} stroke={shape.id === selectedId ? "#0891b2" : shape.stroke} strokeWidth={shape.id === selectedId ? 4 : 2} /> : shape.kind === "polygon" ? <polygon points={shape.points.map(p => `${p.x},${p.y}`).join(" ")} fill="none" stroke={shape.id === selectedId ? "#0891b2" : shape.stroke} strokeWidth={shape.id === selectedId ? 4 : 2} /> : <polyline points={shape.points.map(p => `${p.x},${p.y}`).join(" ")} fill="none" stroke={shape.id === selectedId ? "#0891b2" : shape.stroke} strokeWidth={shape.id === selectedId ? 4 : 2} />}
            {shape.id === selectedId && shape.points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={Math.max(viewBox[2] / 120, 3)} fill="#06b6d4" stroke="#083344" strokeWidth={1} className="cursor-move" data-shape={shape.id} data-point={index} onPointerDown={event => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); }} />)}
          </g>)}
          {allowancePoints.length >= 3 && <polygon points={allowancePoints.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="7 5" pointerEvents="none"/>}
          {notches.map(([a,b],i)=><line key={`notch-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a855f7" strokeWidth="3" pointerEvents="none"/>)}
          {showGrainline && bounds && <g pointerEvents="none"><line x1={(bounds.minX+bounds.maxX)/2} y1={bounds.minY+12} x2={(bounds.minX+bounds.maxX)/2} y2={bounds.maxY-12} stroke="#0284c7" strokeWidth="2" strokeDasharray="8 5"/><path d={`M ${(bounds.minX+bounds.maxX)/2-6} ${bounds.minY+22} L ${(bounds.minX+bounds.maxX)/2} ${bounds.minY+10} L ${(bounds.minX+bounds.maxX)/2+6} ${bounds.minY+22}`} fill="none" stroke="#0284c7" strokeWidth="2"/></g>}
        </svg>
      </div>
      <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div><h3 className="text-sm font-bold text-white">Elemen pola</h3><div className="mt-2 space-y-1">{shapes.map((shape, index) => <button key={shape.id} className={shape.id === selectedId ? activeBtn + " w-full text-left" : btn + " w-full text-left"} onClick={() => setSelectedId(shape.id)}> {index + 1}. {shape.kind.toUpperCase()} · {shape.points.length} titik</button>)}</div></div>
        {selected && <div className="space-y-2 border-t border-slate-800 pt-3"><h3 className="text-sm font-bold text-white">Titik kontrol</h3>{selected.points.map((point, index) => <div key={index} className="grid grid-cols-2 gap-2 text-xs text-slate-400"><span>Titik {index + 1} X</span><span>Titik {index + 1} Y</span><input className="min-w-0 rounded border border-slate-700 bg-slate-900 p-1 text-white" type="number" step="0.1" value={point.x.toFixed(1)} onChange={e => { const x = Number(e.target.value); setShapes(current => current.map(s => s.id === selected.id ? { ...s, points: s.points.map((p, i) => i === index ? { ...p, x } : p) } : s)); }}/><input className="min-w-0 rounded border border-slate-700 bg-slate-900 p-1 text-white" type="number" step="0.1" value={point.y.toFixed(1)} onChange={e => { const y = Number(e.target.value); setShapes(current => current.map(s => s.id === selected.id ? { ...s, points: s.points.map((p, i) => i === index ? { ...p, y } : p) } : s)); }}/></div>)}</div>}
        <div className="border-t border-slate-800 pt-3 space-y-3"><label className="block text-xs text-slate-400">Seam allowance / kampuh (mm)<input className="mt-2 w-full rounded border border-slate-700 bg-slate-900 p-2 text-white" type="number" min="0" max="30" step="1" value={seamMm} onChange={e=>setSeamMm(Math.max(0,Math.min(30,Number(e.target.value)||0)))}/></label><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={showNotches} onChange={e=>setShowNotches(e.target.checked)}/> Tampilkan notch pada sudut</label><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={showGrainline} onChange={e=>setShowGrainline(e.target.checked)}/> Tampilkan grainline</label><p className="text-[10px] text-slate-500">Kampuh dihitung untuk poligon tertutup terpilih. Kurva dan sudut cekung kompleks perlu pemeriksaan manual.</p></div>
        <div className="border-t border-slate-800 pt-3"><label className="block text-xs text-slate-400">Skala seluruh pola: {scale}%<input className="mt-2 w-full accent-cyan-400" type="range" min="50" max="150" step="1" value={scale} onChange={e => scalePattern(Number(e.target.value))}/></label><p className="mt-1 text-[10px] text-slate-500">Perubahan skala diterapkan relatif dari ukuran geometri saat ini.</p></div>
      </aside>
    </div>
    {notice && <p role="status" className="rounded-lg border border-cyan-900 bg-cyan-950/40 p-3 text-xs text-cyan-200">{notice}</p>}
    <p className="text-[11px] leading-5 text-amber-300">Catatan: editor ini mengubah geometri 2D SVG yang didukung. Periksa ukuran, garis jahit, kelonggaran, dan skala 1:1 di CAD sebelum produksi.</p>
  </div>;
}
