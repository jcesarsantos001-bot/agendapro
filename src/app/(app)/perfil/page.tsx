

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronRight,
  LogOut,
  User,
  Palette,
  Upload,
  Save,
  Briefcase,
  Clock,
  Users,
  Goal
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from 'next/link';
import { useUser, useAuth, useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import type { UserProfile } from "@/lib/types";

export default function PerfilPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTheme, setActiveTheme] = useState("purple");
  const auth = useAuth();
  const { user } = useUser();
  const { firestore } = useFirebase();

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileDoc);

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso.",
      });
      router.push("/login");
    }
  };

  const handleSaveChanges = () => {
    toast({
        title: "Alterações Salvas!",
        description: "Suas novas configurações de aparência foram aplicadas."
    })
  }

  const menuItems = [
    { icon: User, text: "Editar Perfil", href: "#" },
    { icon: Briefcase, text: "Cadastro de Serviços", href: "/servicos" },
    { icon: Clock, text: "Tempo de Serviço", href: "#" },
    { icon: Users, text: "Cadastro de Funcionários", href: "#" },
  ];

  const themes = [
    { name: "purple", label: "Púrpura", color: "bg-purple-500" },
    { name: "blue", label: "Azul", color: "bg-blue-500" },
    { name: "green", label: "Verde", color: "bg-green-500" },
    { name: "black", label: "Preto", color: "bg-gray-800" },
  ];
  
  const formatCurrency = (value?: number) => {
    if (value === undefined) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="bg-muted/20 min-h-full">
      <div className="p-4 md:p-6">
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Seu Perfil</h1>
        </header>
        
        <div className="flex flex-col items-center mb-8">
            <Avatar className="h-24 w-24 mb-4 border-4 border-primary/50 shadow-lg">
                <AvatarImage src={user?.photoURL || ''} data-ai-hint="person portrait" />
                <AvatarFallback className="text-4xl"><User /></AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-semibold">{user?.displayName || 'Usuário'}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
        </div>

        <Card className="mb-6">
            <CardContent className="p-2">
                <ul className="divide-y">
                    {menuItems.map((item, index) => (
                        <li key={index}>
                            <Link href={item.href} className="flex items-center w-full p-4 text-left hover:bg-accent rounded-lg transition-colors">
                                <item.icon className="h-5 w-5 mr-4 text-primary" />
                                <span className="flex-1 font-medium">{item.text}</span>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>

        <Card className="mb-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <Goal size={20} />
                    Meta Mensal
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold text-center p-4">
                    {formatCurrency(userProfile?.monthlyGoal)}
                </p>
            </CardContent>
        </Card>
        
        <Card className="mb-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <Upload size={20} />
                    Logo da Empresa
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Faça o upload da logo que será exibida no topo do app.</p>
                <Button variant="outline" className="w-full">
                    <Upload className="mr-2 h-4 w-4" />
                    Enviar Imagem
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <Palette size={20} />
                    Aparência
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Escolha a cor principal do aplicativo.</p>
                <div className="flex justify-around">
                    {themes.map((theme) => (
                        <div key={theme.name} className="flex flex-col items-center gap-2">
                            <button
                                onClick={() => setActiveTheme(theme.name)}
                                className={`h-10 w-10 rounded-full ${theme.color} border-2 ${
                                    activeTheme === theme.name ? 'border-primary ring-2 ring-primary/50' : 'border-transparent'
                                } transition-all`}
                                aria-label={`Mudar para tema ${theme.label}`}
                            />
                            <span className={`text-xs font-medium ${activeTheme === theme.name ? 'text-primary' : 'text-muted-foreground'}`}>{theme.label}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>

        <div className="mt-8 space-y-4">
            <Button className="w-full gap-2 py-6 text-base" onClick={handleSaveChanges}>
                <Save size={18} />
                Salvar Alterações
            </Button>
            <Button variant="destructive" className="w-full gap-2 py-6 text-base" onClick={handleLogout}>
                <LogOut size={18} />
                Sair da Conta
            </Button>
        </div>
      </div>
    </div>
  );
}
