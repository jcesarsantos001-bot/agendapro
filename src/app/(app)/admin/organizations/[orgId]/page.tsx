
'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building, Users, Mail, User, Package, Calendar, Edit, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useDoc, useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection, updateDoc } from 'firebase/firestore';
import type { Organization, UserProfile, Plan } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useMemo, useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

function DetailsSkeleton() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-48" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-8 w-full" />
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <Skeleton className="h-6 w-32" />
                </CardHeader>
                 <CardContent>
                    <Skeleton className="h-20 w-full" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-4 w-56" />
                        </div>
                    </div>
                     <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-4 w-56" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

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

export default function OrganizationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { orgId } = params;
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    user.getIdTokenResult(true).then((idTokenResult) => {
      const claims = idTokenResult.claims;
      const userIsAdmin = !!claims.admin;
      setIsAdmin(userIsAdmin);
      if (!userIsAdmin) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para ver esta página.",
          variant: "destructive"
        });
        router.replace('/dashboard');
      }
      setAuthChecked(true);
    });
  }, [user, isUserLoading, router, toast]);

  const orgIdString = Array.isArray(orgId) ? orgId[0] : orgId;

  // Fetch organization details
  const orgDocRef = useMemoFirebase(() => {
    if (!firestore || !orgIdString) return null;
    return doc(firestore, 'organizations', orgIdString);
  }, [firestore, orgIdString]);
  const { data: organization, isLoading: isLoadingOrg, error: orgError } = useDoc<Organization>(orgDocRef);
  
  // Fetch all users only if admin check has passed
  const usersCollectionRef = useMemoFirebase(() => {
      if(!firestore || !authChecked || !isAdmin) return null;
      return collection(firestore, 'users');
  }, [firestore, authChecked, isAdmin]);
  const { data: allUsers, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersCollectionRef);

  // Fetch all plans
  const plansCollectionRef = useMemoFirebase(() => {
      if(!firestore) return null;
      return collection(firestore, 'plans');
  }, [firestore]);
  const { data: allPlans, isLoading: isLoadingPlans } = useCollection<Plan>(plansCollectionRef);

  // Filter users for the current organization
  const organizationUsers = useMemo(() => {
      if (!allUsers || !orgIdString) return [];
      return allUsers.filter(user => user.organizationId === orgIdString);
  }, [allUsers, orgIdString]);
  
  // Find the organization's current plan
  const currentPlan = useMemo(() => {
      if (!organization || !allPlans) return null;
      return allPlans.find(plan => plan.id === organization.planId);
  }, [organization, allPlans]);

  const handleOpenChangeSheet = () => {
    setSelectedPlanId(organization?.planId);
    setIsSheetOpen(true);
  }

  const handleSavePlan = async () => {
      if (!orgDocRef || !selectedPlanId || isSaving) return;
      setIsSaving(true);
      try {
        await updateDoc(orgDocRef, { planId: selectedPlanId });
        toast({
            title: "Plano Alterado!",
            description: "O plano da organização foi atualizado com sucesso."
        });
        setIsSheetOpen(false);
      } catch (error) {
          console.error("Error updating plan:", error);
          toast({
              title: "Erro",
              description: "Não foi possível alterar o plano da organização.",
              variant: "destructive"
          })
      } finally {
        setIsSaving(false);
      }
  }

  const isLoading = isUserLoading || !authChecked || isLoadingOrg || isLoadingUsers || isLoadingPlans;
  
  if (isLoading) {
      return (
        <div className="p-4 md:p-6">
            <header className="mb-6 flex items-center gap-4">
                <Skeleton className="h-10 w-10" />
                <div>
                    <Skeleton className="h-8 w-64 mb-2" />
                    <Skeleton className="h-5 w-80" />
                </div>
            </header>
            <DetailsSkeleton />
        </div>
      )
  }

  if (orgError || !organization) {
    return (
        <div className="p-4 md:p-6 text-center">
            <h2 className="text-xl font-semibold">Organização não encontrada</h2>
            <p className="text-muted-foreground">Não foi possível carregar os detalhes da organização.</p>
            <Button asChild className="mt-4">
                <Link href="/admin/organizations">Voltar</Link>
            </Button>
        </div>
    )
  }

  return (
    <>
    <div className="p-4 md:p-6">
        <header className="mb-6 flex items-center gap-4">
            <Button asChild variant="ghost" size="icon">
            <Link href="/admin/organizations">
                <ArrowLeft className="h-5 w-5" />
            </Link>
            </Button>
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Detalhes da Organização</h1>
            <p className="text-muted-foreground">
                Informações sobre a organização selecionada.
            </p>
            </div>
        </header>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Building />
                        {organization.name}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">ID da Organização</p>
                    <p className="text-base font-mono bg-muted p-2 rounded-md break-all">{orgIdString}</p>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="flex items-center gap-2">
                            <Package />
                            Plano Atual
                        </CardTitle>
                        <Button variant="outline" size="sm" onClick={handleOpenChangeSheet}>
                            <Edit size={14} className="mr-2"/>
                            Alterar Plano
                        </Button>
                    </div>
                    {currentPlan ? (
                        <CardDescription className="flex items-center gap-2 pt-2">
                            <span className="text-base font-bold text-primary">{currentPlan.name} - {formatCurrency(currentPlan.price)}{getDurationSuffix(currentPlan.duration)}</span>
                        </CardDescription>
                    ) : (
                         <CardDescription>Nenhum plano associado.</CardDescription>
                    )}
                </CardHeader>
                {currentPlan && (
                    <CardContent className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar size={14} />
                            <span>Agendamentos: <strong>{currentPlan.appointmentLimit} /mês</strong></span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Users size={14} />
                            <span>Clientes: <strong>{currentPlan.clientLimit}</strong></span>
                        </div>
                    </CardContent>
                )}
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users />
                        Usuários ({organizationUsers.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {organizationUsers.length > 0 ? (
                            <div className="space-y-4">
                            {organizationUsers.map(user => (
                                <div key={user.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent">
                                    <Avatar>
                                        <AvatarImage src={user.photoURL || undefined} data-ai-hint="person portrait"/>
                                        <AvatarFallback><User size={16}/></AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-semibold">{user.name}</p>
                                        <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                                            <Mail size={12}/>
                                            <span>{user.email}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhum usuário encontrado para esta organização.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
     <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="flex flex-col">
          <SheetHeader>
            <SheetTitle>Alterar Plano de Assinatura</SheetTitle>
            <SheetDescription>
              Selecione o novo plano para a organização <span className="font-semibold">{organization.name}</span>.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 py-4">
            <RadioGroup 
              value={selectedPlanId} 
              onValueChange={setSelectedPlanId}
              className="space-y-3"
            >
              {allPlans?.map(plan => (
                <Label 
                  key={plan.id}
                  htmlFor={plan.id}
                  className={cn(
                      "flex flex-col rounded-lg border-2 p-4 transition-colors cursor-pointer",
                      selectedPlanId === plan.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"
                  )}
                >
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <RadioGroupItem value={plan.id} id={plan.id} />
                            <span className="font-bold text-base">{plan.name}</span>
                        </div>
                        <span className="font-semibold text-primary">{formatCurrency(plan.price)}{getDurationSuffix(plan.duration)}</span>
                    </div>
                    <div className="pl-8 pt-2 text-xs text-muted-foreground grid grid-cols-2 gap-x-4">
                         <p>Até {plan.appointmentLimit} agendamentos/mês</p>
                         <p>Até {plan.clientLimit} clientes</p>
                    </div>
                </Label>
              ))}
            </RadioGroup>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setIsSheetOpen(false)}>Cancelar</Button>
            <Button onClick={handleSavePlan} disabled={isSaving || selectedPlanId === organization.planId}>
                {isSaving ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
