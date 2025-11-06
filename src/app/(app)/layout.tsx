import BottomNav from '@/components/bottom-nav';

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-muted/30 dark:bg-gray-900">
      <main className="relative mx-auto flex min-h-screen w-full max-w-lg flex-col bg-background shadow-2xl">
        <div className="flex-1 pb-24">{children}</div>
        <BottomNav />
      </main>
    </div>
  );
}
