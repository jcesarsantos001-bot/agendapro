
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, User, Briefcase, MoreHorizontal, Edit, Trash, Percent } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import type { Employee, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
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
import { useToast } from '@/hooks/use-toast';


export default function FuncionariosPage() {
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const employeesCollection = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/employees`);
  }, [firestore, userProfile]);

  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesCollection);

  const handleEdit = (employeeId: string) => {
    router.push(`/funcionarios/editar/${employeeId}`);
  };

  const handleDeleteEmployee = async () => {
    if (!firestore || !userProfile?.organizationId || !employeeToDelete) return;

    try {
      const employeeRef = doc(firestore, `organizations/${userProfile.organizationId}/employees`, employeeToDelete.id);
      await deleteDoc(employeeRef);
      toast({
        title: "Funcionário Excluído",
        description: `${employeeToDelete.name} foi removido(a) com sucesso.`,
      });
    } catch (error) {
      console.error("Error deleting employee: ", error);
      toast({
        variant: "destructive",
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o funcionário.",
      });
    } finally {
      setEmployeeToDelete(null);
    }
  };

  const isLoading = isLoadingProfile || isLoadingEmployees;


  return (
    <>
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Sua Equipe</h1>
              <p className="text-muted-foreground">Gerencie seus funcionários.</p>
            </div>
            <Button asChild size="icon" className="rounded-full h-12 w-12">
              <Link href="/funcionarios/novo">
                <Plus className="h-6 w-6" />
                <span className="sr-only">Novo Funcionário</span>
              </Link>
            </Button>
          </div>
        </header>

        <section>
          <div className="space-y-4">
            {isLoading && (
              <>
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </>
            )}
            {employees && employees.length > 0 ? (
              employees.map((employee) => (
                <Card key={employee.id} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <Avatar className="h-12 w-12 border-2 border-primary/20">
                      <AvatarImage src={employee.avatar} alt={employee.name} data-ai-hint="person portrait" />
                      <AvatarFallback>
                        <User size={24} />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-base">{employee.name}</h3>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2">
                                    <MoreHorizontal className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(employee.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    <span>Editar</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setEmployeeToDelete(employee)} className="text-destructive focus:text-destructive">
                                    <Trash className="mr-2 h-4 w-4" />
                                    <span>Excluir</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Briefcase size={14} />
                          <span>{employee.role}</span>
                      </div>
                       {employee.commissionPercentage !== undefined && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <Percent size={14} />
                            <span>Comissão: <strong>{employee.commissionPercentage}%</strong></span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : !isLoading && (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                  <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Nenhum funcionário encontrado</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                      Comece adicionando um novo membro à sua equipe.
                  </p>
                  <Button asChild className="mt-4">
                      <Link href="/funcionarios/novo">Adicionar Funcionário</Link>
                  </Button>
              </div>
            )}
          </div>
        </section>
      </div>

       <AlertDialog open={!!employeeToDelete} onOpenChange={(open) => !open && setEmployeeToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o funcionário "{employeeToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEmployee} className="bg-destructive hover:bg-destructive/90">
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    