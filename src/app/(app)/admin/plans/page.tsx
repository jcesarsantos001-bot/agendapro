
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Package, Plus, DollarSign, Calendar, Users, Edit, Trash, MoreHorizontal } from 'lucide-react';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import type { Plan } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminPlansPage() {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);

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

  const plansCollection = useMemoFirebase(() => {
    if (!firestore || !authChecked || !isAdmin) return null;
    return collection(firestore, 'plans');
  }, [firestore, authChecked, isAdmin]);

  const { data: plans, isLoading: isLoadingPlans } = useCollection<Plan>(plansCollection);

  const isLoading = isUserLoading || !authChecked || isLoadingPlans;

  const handleDeletePlan = async () => {
    if (!firestore || !planToDelete) return;
    try {
      const planRef = doc(firestore, 'plans', planToDelete.id);
      await deleteDoc(planRef);
      toast({
        title: "Plano Excluído",
        description: `O plano "${planToDelete.name}" foi removido com sucesso.`,
      });
    } catch (error) {
      console.error("Error deleting plan: ", error);
      toast({
        variant: "destructive",
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o plano.",
      });
    } finally {
      setPlanToDelete(null);
    }
  };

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

  return (
    <>
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
              <div>
                  <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Planos</h1>
                  <p className="text-muted-foreground">Crie e gerencie os planos de assinatura.</p>
              </div>
              <Button asChild size="icon" className="rounded-full h-12 w-12">
                <Link href="/admin/plans/novo">
                  <Plus className="h-6 w-6" />
                  <span className="sr-only">Novo Plano</span>
                </Link>
              </Button>
          </div>
        </header>

        <section>
          <div className="space-y-4">
            {isLoading && (
              <>
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-36 w-full" />
              </>
            )}
            {!isLoading && plans && plans.length > 0 ? (
              plans.map((plan) => (
                <Card key={plan.id} className="shadow-sm">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <Package size={22} className="text-primary" />
                        {plan.name}
                      </CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                <MoreHorizontal className="h-5 w-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem disabled>
                                <Edit className="mr-2 h-4 w-4" />
                                <span>Editar</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setPlanToDelete(plan)} className="text-destructive focus:text-destructive">
                                <Trash className="mr-2 h-4 w-4" />
                                <span>Excluir</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                     <CardDescription className="flex items-center gap-2 pt-2">
                        <DollarSign size={16} />
                        <span className="text-base font-bold text-primary">{formatCurrency(plan.price)}{getDurationSuffix(plan.duration)}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar size={14} />
                        <span>Agendamentos: <strong>{plan.appointmentLimit}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Users size={14} />
                        <span>Clientes: <strong>{plan.clientLimit}</strong></span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : !isLoading && (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Nenhum plano encontrado</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Crie o primeiro plano de assinatura para suas organizações.
                </p>
                 <Button asChild className="mt-4">
                  <Link href="/admin/plans/novo">Criar Plano</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>

      <AlertDialog open={!!planToDelete} onOpenChange={(open) => !open && setPlanToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o plano "{planToDelete?.name}". Organizações neste plano precisarão ser migradas manualmente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePlan} className="bg-destructive hover:bg-destructive/90">
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    