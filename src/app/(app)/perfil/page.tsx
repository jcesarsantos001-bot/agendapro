

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut,
  User,
  Palette,
  Upload,
  Save,
  Goal,
  Camera,
  Package,
  Clock
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useUser, useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, updateDoc, collection } from "firebase/firestore";
import type { UserProfile, Organization, Plan } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isFuture, parseISO } from "date-fns";
import { ptBR } from 'date-fns/locale';

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const getDurationSuffix = (duration: Plan['duration'] | undefined) => {
    switch (duration) {
        case 'Mensal': return '/mês';
        case 'Trimestral': return '/trimestre';
        case 'Semestral': return '/semestre';
        case 'Anual': return '/ano';
        default: return '';
    }
}


export default function PerfilPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTheme, setActiveTheme] = useState("pink");
  const { user } = useUser();
  const { firestore } = useFirebase();
  const [monthlyGoal, setMonthlyGoal] = useState<string>('');

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  // Fetch organization
  const orgDocRef = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return doc(firestore, 'organizations', userProfile.organizationId);
  }, [firestore, userProfile]);
  const { data: organization, isLoading: isLoadingOrg } = useDoc<Organization>(orgDocRef);
  
  // Fetch all plans
  const plansCollectionRef = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'plans');
  }, [firestore]);
  const { data: allPlans, isLoading: isLoadingPlans } = useCollection<Plan>(plansCollectionRef);

  // Find the organization's current plan
  const currentPlan = useMemo(() => {
      if (!organization || !allPlans) return null;
      return allPlans.find(plan => plan.id === organization.planId);
  }, [organization, allPlans]);

  const isTrialActive = useMemo(() => {
    if (!organization?.trialEndsAt) return false;
    return isFuture(parseISO(organization.trialEndsAt));
  }, [organization]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme') || 'pink';
    setActiveTheme(savedTheme);
    // document.documentElement.className is set in a script in the root layout
    // to avoid a flash of the default theme.

    if (userProfile?.monthlyGoal !== undefined) {
      setMonthlyGoal(userProfile.monthlyGoal.toString());
    }
  }, [userProfile]);

  const handleThemeChange = (themeName: string) => {
    setActiveTheme(themeName);
    document.documentElement.className = 'theme-' + themeName;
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
    { name: "pink", label: "Rosa", color: "bg-pink-500" },
    { name: "blue", label: "Azul", color: "bg-blue-500" },
    { name: "green", label: "Verde", color: "bg-green-500" },
    { name: "black", label: "Preto", color: "bg-gray-800" },
  ];
  
  const isLoading = isLoadingProfile || isLoadingOrg || isLoadingPlans;
  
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

        {isLoading ? (
            <Card className="mb-6">
                <CardHeader>
                  <Skeleton className="h-5 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-48" />
                </CardContent>
            </Card>
        ) : (
          currentPlan && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <Package size={20} />
                  Meu Plano
                </CardTitle>
                <CardDescription>
                  Plano de assinatura atual da sua organização.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center bg-accent/50 p-4 rounded-lg">
                    <span className="font-bold text-lg text-primary">{currentPlan.name}</span>
                    <span className="font-semibold">{formatCurrency(currentPlan.price)}{getDurationSuffix(currentPlan.duration)}</span>
                </div>
              </CardContent>
              {isTrialActive && (
                <CardFooter className="pt-4 border-t">
                  <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                    <Clock size={16} />
                    <span>Seu período de teste termina em: <strong>{format(parseISO(organization.trialEndsAt!), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</strong></span>
                  </div>
                </CardFooter>
              )}
            </Card>
          )
        )}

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
