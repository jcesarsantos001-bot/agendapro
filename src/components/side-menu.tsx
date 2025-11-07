
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu, User, Briefcase, LogOut, ChevronRight, Wallet } from 'lucide-react';
import { Waves } from 'lucide-react';
import Link from 'next/link';
import { useUser, useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SideMenu() {
  const { user } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      toast({
        title: 'Logout realizado',
        description: 'Você foi desconectado com sucesso.',
      });
      setOpen(false);
      router.push('/login');
    }
  };

  const menuItems = [
    { icon: User, text: 'Meu Perfil', href: '/perfil' },
    { icon: Briefcase, text: 'Cadastro de Serviços', href: '/servicos' },
    { icon: Wallet, text: 'Controle de Pagamentos', href: '/controle' },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 p-4 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary p-2">
            <Waves className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold text-primary">AgendaPro</h1>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Abrir menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>
                <div className="flex flex-col items-center gap-4 text-center">
                  <Avatar className="h-20 w-20 border-2 border-primary">
                    <AvatarImage src={user?.photoURL || ''} />
                    <AvatarFallback className="text-2xl">
                      <User />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-semibold">
                      {user?.displayName || 'Usuário'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-8 flex flex-col gap-2">
              <ul className="flex flex-col gap-1">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center w-full p-3 text-left hover:bg-accent rounded-lg transition-colors"
                    >
                      <item.icon className="h-5 w-5 mr-4 text-primary" />
                      <span className="flex-1 font-medium">{item.text}</span>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>

              <Button
                variant="destructive"
                className="w-full gap-2 mt-8"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                Sair da Conta
              </Button>
            </nav>
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}
