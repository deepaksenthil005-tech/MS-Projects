import AuthShowcase from "@/components/AuthShowcase";
import AuthMobileBrand from "@/components/AuthMobileBrand";
import Footer from "@/components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "Mitrah Career Labs",
    default: "Mitrah Career Labs",
  },
  description:
    "Join Mitrah Career Labs – the smart way to learn, grow, and advance your skills.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    /* On desktop/tablet (md+): lock the whole page to the viewport — no page-level scroll.
       On mobile: allow natural vertical flow. */
    <div className="flex flex-col md:flex-row bg-slate-50 min-h-screen md:h-screen md:overflow-hidden">
      {/* Shared keyframes (fadeSlideIn is used by the forms) */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
            @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
          `,
        }}
      />

      {/* ── Left Panel: two-slide showcase ── */}
      <AuthShowcase />

      {/* ── Right Panel ── */}
      <main
        className="flex-1 flex flex-col relative
          bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950
          min-h-screen md:min-h-0 md:h-full overflow-hidden"
      >
        {/* Soft background glow */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-200/50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-24 w-80 h-80 rounded-full bg-violet-200/40 blur-3xl pointer-events-none" />

        {/* Mobile logo */}
        <AuthMobileBrand />

        {/* Page content in a card */}
        <div
          className="relative flex-1 flex items-center justify-center min-h-0
            px-3 sm:px-6 py-2 sm:py-4 overflow-y-auto"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-slate-200/70 bg-white/90 backdrop-blur p-4 sm:p-5 lg:p-6 shadow-xl shadow-indigo-900/5 my-auto">
            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="relative shrink-0">
          <Footer />
        </div>
      </main>
    </div>
  );
}
