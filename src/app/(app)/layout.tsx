import BottomNav from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Home, Waves, User } from 'lucide-react';
import Link from 'next/link';

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-muted/30 dark:bg-gray-900">
      <main className="relative mx-auto flex min-h-screen w-full max-w-lg flex-col bg-background shadow-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 p-4 backdrop-blur-lg">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary p-2">
              <Waves className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-primary">AgendaPro</h1>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/perfil">
              <User className="h-5 w-5" />
              <span className="sr-only">Perfil</span>
            </Link>
          </Button>
        </header>
        <div className="flex-1 pb-24 pt-2">{children}</div>
        <BottomNav />
      </main>
    </div>
  );
}
