"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  ChevronRight,
  LogOut,
  Shield,
  User,
  Bell,
  CreditCard,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function PerfilPage() {
  const router = useRouter();
  const userAvatar =
    PlaceHolderImages.find((img) => img.id === "main-user-avatar")?.imageUrl ||
    "";

  const handleLogout = () => {
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
    router.push("/login");
  };

  const menuItems = [
    { icon: User, text: "Editar Perfil", action: () => {} },
    { icon: Bell, text: "Notificações", action: () => {} },
    { icon: CreditCard, text: "Pagamentos", action: () => {} },
    { icon: Shield, text: "Segurança", action: () => {} },
  ];

  return (
    <div className="bg-muted/20 min-h-full">
      <div className="p-4 md:p-6">
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Seu Perfil</h1>
        </header>
        
        <div className="flex flex-col items-center mb-8">
            <Avatar className="h-24 w-24 mb-4 border-4 border-primary/50 shadow-lg">
                <AvatarImage src={userAvatar} data-ai-hint="person portrait" />
                <AvatarFallback className="text-4xl"><User /></AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-semibold">Maria Silva</h2>
            <p className="text-muted-foreground">maria.silva@email.com</p>
        </div>

        <Card>
            <CardContent className="p-2">
                <ul className="divide-y">
                    {menuItems.map((item, index) => (
                        <li key={index}>
                            <button onClick={item.action} className="flex items-center w-full p-4 text-left hover:bg-accent rounded-lg transition-colors">
                                <item.icon className="h-5 w-5 mr-4 text-primary" />
                                <span className="flex-1 font-medium">{item.text}</span>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                            </button>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>

        <div className="mt-8">
            <Button variant="destructive" className="w-full gap-2 py-6 text-base" onClick={handleLogout}>
                <LogOut size={18} />
                Sair da Conta
            </Button>
        </div>
      </div>
    </div>
  );
}
