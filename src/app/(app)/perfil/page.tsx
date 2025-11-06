
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  ChevronRight,
  LogOut,
  Shield,
  User,
  Bell,
  CreditCard,
  Palette,
  Upload,
  Save,
  Briefcase,
  DollarSign,
  Clock,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection } from "firebase/firestore";

export default function PerfilPage() {
  const router = useRouter();
  const { firestore } = useFirebase();
  const userAvatar =
    PlaceHolderImages.find((img) => img.id === "main-user-avatar")?.imageUrl ||
    "";
  const [activeTheme, setActiveTheme] = useState("purple");
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);


  const handleLogout = () => {
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
    router.push("/login");
  };

  const handleSaveChanges = () => {
    toast({
        title: "Alterações Salvas!",
        description: "Suas novas configurações de aparência foram aplicadas."
    })
  }

  const handleSaveService = () => {
    if (!newServiceName || !newServiceDuration || !newServicePrice || !firestore) {
        toast({
            title: "Erro",
            description: "Por favor, preencha todos os campos do serviço.",
            variant: "destructive"
        })
        return;
    };
    
    const servicesCollection = collection(firestore, 'services');
    addDocumentNonBlocking(servicesCollection, {
        name: newServiceName,
        durationMinutes: Number(newServiceDuration),
        price: Number(newServicePrice)
    });

    toast({
      title: "Serviço Salvo!",
      description: `O serviço "${newServiceName}" foi adicionado com sucesso.`,
    });
    
    setNewServiceName("");
    setNewServiceDuration("");
    setNewServicePrice("");
    setIsServiceDialogOpen(false);
  };

  const menuItems = [
    { icon: User, text: "Editar Perfil", action: () => {} },
    { 
      icon: Briefcase, 
      text: "Cadastro de Serviços", 
      action: null,
      dialog: (
        <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
            <DialogTrigger asChild>
                <button className="flex items-center w-full p-4 text-left hover:bg-accent rounded-lg transition-colors">
                    <Briefcase className="h-5 w-5 mr-4 text-primary" />
                    <span className="flex-1 font-medium">Cadastro de Serviços</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><Briefcase size={20} /> Cadastrar Novo Serviço</DialogTitle>
                    <DialogDescription>
                        Adicione as informações do novo serviço que você deseja oferecer.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="service-name" className="text-right">
                            Serviço
                        </Label>
                        <Input 
                            id="service-name" 
                            value={newServiceName}
                            onChange={(e) => setNewServiceName(e.target.value)}
                            className="col-span-3" 
                            placeholder="Ex: Corte de Cabelo"
                        />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="service-duration" className="text-right">
                            Duração
                        </Label>
                        <Input 
                            id="service-duration" 
                            type="number"
                            value={newServiceDuration}
                            onChange={(e) => setNewServiceDuration(e.target.value)}
                            className="col-span-3" 
                            placeholder="minutos"
                        />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="service-price" className="text-right">
                            Preço (R$)
                        </Label>
                        <Input 
                            id="service-price"
                            type="number" 
                            value={newServicePrice}
                            onChange={(e) => setNewServicePrice(e.target.value)}
                            className="col-span-3" 
                            placeholder="Ex: 50.00"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={handleSaveService} disabled={!newServiceName || !newServiceDuration || !newServicePrice}>Salvar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )
    },
    { icon: Users, text: "Cadastro de Funcionários", action: () => {} },
    { icon: Bell, text: "Notificações", action: () => {} },
    { icon: CreditCard, text: "Pagamentos", action: () => {} },
    { icon: Shield, text: "Segurança", action: () => {} },
  ];

  const themes = [
    { name: "purple", label: "Púrpura", color: "bg-purple-500" },
    { name: "blue", label: "Azul", color: "bg-blue-500" },
    { name: "green", label: "Verde", color: "bg-green-500" },
    { name: "black", label: "Preto", color: "bg-gray-800" },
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

        <Card className="mb-6">
            <CardContent className="p-2">
                <ul className="divide-y">
                    {menuItems.map((item, index) => (
                        <li key={index}>
                            {item.dialog ? item.dialog : (
                                <button onClick={item.action || undefined} className="flex items-center w-full p-4 text-left hover:bg-accent rounded-lg transition-colors">
                                    <item.icon className="h-5 w-5 mr-4 text-primary" />
                                    <span className="flex-1 font-medium">{item.text}</span>
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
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

    