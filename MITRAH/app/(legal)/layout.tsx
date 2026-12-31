import LegalHeader from "@/components/legal/LegalHeader";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <LegalHeader />
      {children}
    </div>
  );
}
