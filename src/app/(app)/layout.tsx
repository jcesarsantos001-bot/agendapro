import BottomNav from '@/components/bottom-nav';
import { SideMenu } from '@/components/side-menu';

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-muted/40">
      <main className="relative mx-auto flex min-h-screen w-full max-w-lg flex-col border-x border-border bg-background shadow-2xl">
        <SideMenu />
        <div className="flex-1 pb-24 pt-2">{children}</div>
        <BottomNav />
      </main>
    </div>
  );
}
