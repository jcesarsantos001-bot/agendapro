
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
import { Menu, User, Briefcase, LogOut, ChevronRight, Wallet, Shield, ClipboardCheck, Package, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useUser, useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Separator } from './ui/separator';

export function SideMenu() {
  const { user } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (user) {
      user.getIdTokenResult().then((idTokenResult) => {
        const claims = idTokenResult.claims;
        setIsAdmin(!!claims.admin);
      });
    }
  }, [user]);
  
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
    { icon: Briefcase, text: 'Gerenciar Equipe', href: '/funcionarios' },
    { icon: Wallet, text: 'Cadastro de Serviços', href: '/servicos' },
    { icon: Wallet, text: 'Controle de Pagamentos', href: '/controle' },
    { icon: Share2, text: 'Link de Agendamento', href: '/compartilhar' },
  ];

  const adminMenuItems = [
    { icon: Shield, text: 'Organizações', href: '/admin/organizations' },
    { icon: Package, text: 'Planos', href: '/admin/plans' },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 p-4 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary p-2">
            <ClipboardCheck className="h-6 w-6 text-primary-foreground" />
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

              {isAdmin && (
                <>
                  <Separator className="my-2" />
                  <p className="px-3 text-xs font-semibold text-muted-foreground uppercase">Admin</p>
                  <ul className="flex flex-col gap-1">
                    {adminMenuItems.map((item, index) => (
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
                </>
              )}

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
