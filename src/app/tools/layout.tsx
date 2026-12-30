import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function ToolsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#202124] flex flex-col font-sans selection:bg-[#4468E8]/10 selection:text-[#4468E8]">
      <SiteHeader />
      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
