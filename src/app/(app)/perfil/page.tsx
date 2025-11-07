

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut,
  User,
  Palette,
  Upload,
  Save,
  Goal,
  Camera,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useUser, useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc, updateDoc } from "firebase/firestore";
import type { UserProfile } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PerfilPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTheme, setActiveTheme] = useState("purple");
  const { user } = useUser();
  const { firestore } = useFirebase();
  const [monthlyGoal, setMonthlyGoal] = useState<string>('');

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  useEffect(() => {
    // Load theme from local storage on mount and apply it ONLY on the client.
    const savedTheme = localStorage.getItem('app-theme') || 'purple';
    setActiveTheme(savedTheme);
    document.body.className = ''; // Clear existing classes
    document.body.classList.add(`theme-${savedTheme}`, 'font-body', 'antialiased');


    if (userProfile?.monthlyGoal !== undefined) {
      setMonthlyGoal(userProfile.monthlyGoal.toString());
    }
  }, [userProfile]);

  const handleThemeChange = (themeName: string) => {
    setActiveTheme(themeName);
    document.body.className = ''; // Clear existing classes
    document.body.classList.add(`theme-${themeName}`, 'font-body', 'antialiased');
    localStorage.setItem('app-theme', themeName);
  };

  const handleSaveChanges = async () => {
    if (!userProfileDoc) {
      toast({
        variant: 'destructive',
        title: "Erro",
        description: "Não foi possível encontrar o perfil do usuário."
      });
      return;
    }

    try {
      await updateDoc(userProfileDoc, {
        monthlyGoal: Number(monthlyGoal)
      });

      toast({
          title: "Alterações Salvas!",
          description: "Sua meta mensal foi atualizada."
      })
    } catch(error) {
       toast({
          variant: 'destructive',
          title: "Erro ao salvar",
          description: "Não foi possível atualizar sua meta mensal."
      });
      console.error("Error updating monthly goal: ", error);
    }
  }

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
            <div className="relative group">
                <Avatar className="h-24 w-24 mb-4 border-4 border-primary/50 shadow-lg">
                    <AvatarImage src={user?.photoURL || ''} data-ai-hint="person portrait" />
                    <AvatarFallback className="text-4xl"><User /></AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="h-8 w-8 text-white" />
                </div>
            </div>
            <h2 className="text-2xl font-semibold">{user?.displayName || 'Usuário'}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
        </div>

        <Card className="mb-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <Goal size={20} />
                    Definir Meta Mensal
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="monthlyGoal" className="sr-only">Meta Mensal</Label>
                 <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                    <Input 
                        id="monthlyGoal"
                        type="number"
                        placeholder="Ex: 10000"
                        value={monthlyGoal}
                        onChange={(e) => setMonthlyGoal(e.target.value)}
                        className="pl-8 text-lg font-bold"
                    />
                 </div>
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
              <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-border border-dashed rounded-lg cursor-pointer bg-card hover:bg-accent">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-10 h-10 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Clique para enviar</span> ou arraste e solte</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG (MAX. 800x400px)</p>
                    </div>
                    <input id="dropzone-file" type="file" className="hidden" />
                </label>
            </div> 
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
                                onClick={() => handleThemeChange(theme.name)}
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
        </div>
      </div>
    </div>
  );
}
