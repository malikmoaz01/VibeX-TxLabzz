import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AuthNav } from "./AuthNav";
import { BrandMark, WorkspaceArtwork } from "./BrandMark";

export function AuthShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="VibeX home" className="rounded-lg transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
            <BrandMark compact />
          </Link>
          <AuthNav />
        </div>
      </header>
      <main className={wide ? "mx-auto w-full max-w-[1280px] animate-[fade-in_180ms_ease-out] px-4 py-6 sm:px-8 sm:py-10 lg:px-10 lg:py-14" : "mx-auto grid w-full max-w-[1280px] animate-[fade-in_180ms_ease-out] lg:min-h-[calc(100vh-64px)] lg:grid-cols-[1fr_1.02fr]"}>
        <div className="contents">{children}</div>
      </main>
      <footer className="border-t border-slate-200 px-5 py-5 text-center font-mono text-[9px] font-medium tracking-[0.13em] text-slate-500 uppercase print:hidden">
        Secure member access <span className="mx-2 text-slate-300">/</span> VibeX by TxLabz
      </footer>
    </div>
  );
}

export function LoginAside() {
  const benefits = [
    ["Your membership", "Keep your plan, access and account details together."],
    ["A clearer workspace", "View the services available to your account at a glance."],
    ["Secure access", "Your account is protected with a private, encrypted session."],
  ];
  return (
    <aside className="relative order-last hidden overflow-hidden bg-slate-950 text-white lg:order-first lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-14 xl:px-20">
      <div className="relative z-10 max-w-[445px]">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.13em] text-lime-300 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
          Member workspace
        </div>
        <h2 className="text-[clamp(2.1rem,3.2vw,3.35rem)] leading-[1.07] font-semibold tracking-[-0.045em] text-white">
          Build your vibe.<br /><span className="text-lime-300">Own your future.</span>
        </h2>
        <p className="mt-5 max-w-[390px] text-[15px] leading-7 text-slate-300">
          A tech garden powered by TxLabz, built for the people growing ideas into products in Lahore.
        </p>
        <div className="mt-10 space-y-5">
          {benefits.map(([title, copy]) => (
            <div key={title} className="flex gap-3.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-300" />
              <p className="text-[13px] leading-6 text-slate-300"><strong className="mb-0.5 block font-semibold text-white">{title}</strong>{copy}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative -mb-12 hidden max-w-[360px] pt-7 opacity-25 xl:block">
        <WorkspaceArtwork />
      </div>
      <div className="absolute -top-[100px] -right-[100px] h-[340px] w-[340px] rounded-full border border-white/10" />
      <div className="absolute top-[30px] right-[-170px] h-[460px] w-[460px] rounded-full border border-white/5" />
    </aside>
  );
}

export function AuthSecurityNote() {
  return (
    <p className="flex items-start justify-center gap-2 text-center text-[11px] leading-5 text-[#8A9790]">
      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6E8E7A]" strokeWidth={1.8} />
      Your information is encrypted and handled securely.
    </p>
  );
}
