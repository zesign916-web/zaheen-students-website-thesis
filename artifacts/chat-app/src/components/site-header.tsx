import { useState } from "react";
import { Link, useLocation } from "wouter";
import { brandAsset } from "@/lib/brand-assets";

const services = [
  ["Creative Writing", "/creative-writing"],
  ["Literary Criticism", "/literary-criticism"],
  ["Academic Guidance", "/academic-guidance"],
  ["Zaheen Student.ai", "/AI"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  return <header className="site-header sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
    <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
      <Link href="/" aria-label="Zaheen Student home" className="flex shrink-0 items-center gap-3">
        <img src={brandAsset("zei-mark.png")} alt="" className="h-10 w-10 object-contain" />
        <span><strong className="block text-lg leading-tight text-neutral-900">Zaheen Student</strong><span className="hidden text-xs text-neutral-500 sm:block">Academic Literary Platform</span></span>
      </Link>
      <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
        <Link href="/" className={`text-sm font-semibold ${location === "/" ? "text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}`}>Home</Link>
        <Link href="/about" className={`text-sm font-semibold ${location === "/about" ? "text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}`}>About Us</Link>
        <div className="site-services group relative py-5">
          <button type="button" aria-haspopup="true" className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-neutral-600 hover:text-neutral-950">Services <span aria-hidden="true">⌄</span></button>
          <div className="invisible absolute left-1/2 top-[calc(100%-8px)] z-50 w-56 -translate-x-1/2 translate-y-1 rounded-xl border border-neutral-200 bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
            {services.map(([label, href]) => <Link key={href} href={href} className="block rounded-lg px-3 py-2 text-sm text-neutral-700 hover:bg-stone-100 hover:text-neutral-950">{label}</Link>)}
          </div>
        </div>
        <Link href="/contact" className={`text-sm font-semibold ${location === "/contact" ? "text-neutral-950" : "text-neutral-600 hover:text-neutral-950"}`}>Contact Us</Link>
      </nav>
      <div className="flex items-center gap-2">
        <Link href="/login" className="hidden rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 lg:inline-flex">Login / Register</Link>
        <button type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-neutral-800 lg:hidden">☰</button>
      </div>
    </div>
    {open && <nav aria-label="Mobile navigation" className="flex flex-col gap-1 border-t border-stone-200 bg-white px-5 py-4 lg:hidden">
      <Link href="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold">Home</Link>
      <Link href="/about" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold">About Us</Link>
      <details className="rounded-lg px-3 py-2"><summary className="cursor-pointer text-sm font-semibold">Services</summary><div className="mt-2 flex flex-col gap-1 border-l border-stone-200 pl-3">{services.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-sm text-neutral-600">{label}</Link>)}</div></details>
      <Link href="/contact" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold">Contact Us</Link>
      <Link href="/login" onClick={() => setOpen(false)} className="mt-2 rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-semibold text-white">Login / Register</Link>
    </nav>}
  </header>;
}
