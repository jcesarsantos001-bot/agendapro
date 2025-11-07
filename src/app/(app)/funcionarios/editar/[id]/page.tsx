
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, User, Briefcase, Loader2, Percent } from 'lucide-react';
import Link from 'next/link';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { Employee, UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditarFuncionarioPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [commission, setCommission] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const employeeId = Array.isArray(id) ? id[0] : id;

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  const employeeDocRef = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId || !employeeId) return null;
    return doc(firestore, `organizations/${userProfile.organizationId}/employees`, employeeId);
  }, [firestore, userProfile, employeeId]);

  const { data: employee, isLoading: isLoadingEmployee } = useDoc<Employee>(employeeDocRef);

  useEffect(() => {
    if (employee) {
      setName(employee.name);
      setRole(employee.role);
      setCommission(employee.commissionPercentage?.toString() || '');
    }
  }, [employee]);

  const handleSave = async () => {
    if (!firestore || !userProfile?.organizationId || !employeeDocRef || isSaving) return;

    if (!name.trim() || !role.trim()) {
        toast({
            variant: "destructive",
            title: 'Campos obrigatórios',
            description: 'Por favor, insira o nome e o cargo.',
        });
        return;
    }

    const commissionPercentage = commission ? Number(commission) : 0;
    if (commissionPercentage < 0 || commissionPercentage > 100) {
        toast({
            variant: "destructive",
            title: 'Comissão Inválida',
            description: 'A porcentagem de comissão deve ser entre 0 e 100.',
        });
        return;
    }

    setIsSaving(true);
    try {
      await updateDoc(employeeDocRef, {
        name,
        role,
        commissionPercentage: commissionPercentage,
      });

      toast({
        title: 'Funcionário Atualizado!',
        description: `${name} foi atualizado(a) com sucesso.`,
      });

      router.push('/funcionarios');
    } catch (error) {
      console.error("Erro ao atualizar funcionário: ", error);
      toast({
        variant: "destructive",
        title: 'Erro ao Salvar',
        description: 'Não foi possível atualizar o funcionário.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = name && role;
  
  const isLoading = isLoadingProfile || isLoadingEmployee;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <header className="mb-6 flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-md" />
            <div>
                <Skeleton className="h-9 w-48 mb-2" />
                <Skeleton className="h-5 w-64" />
            </div>
        </header>
        <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
             <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <Skeleton className="h-14 w-full rounded-md" />
        </div>
      </div>
    );
  }

  if (!employee) {
      return (
        <div className="p-4 md:p-6 text-center">
            <h1 className="text-2xl font-bold">Funcionário não encontrado</h1>
            <p className="text-muted-foreground">O funcionário que você está tentando editar não existe.</p>
             <Button asChild className="mt-4">
                <Link href="/funcionarios">Voltar para Equipe</Link>
            </Button>
        </div>
      )
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/funcionarios">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Funcionário</h1>
          <p className="text-muted-foreground">
            Altere as informações do membro da equipe.
          </p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center gap-2 text-muted-foreground">
            <User size={16} />
            Nome do Funcionário
          </Label>
          <Input
            id="name"
            placeholder="Nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role" className="flex items-center gap-2 text-muted-foreground">
            <Briefcase size={16} />
            Cargo
          </Label>
          <Input
            id="role"
            placeholder="Ex: Cabeleireiro(a)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="commission" className="flex items-center gap-2 text-muted-foreground">
            <Percent size={16} />
            Comissão por Serviço (%)
          </Label>
          <Input
            id="commission"
            type="number"
            placeholder="Ex: 50"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} className="w-full py-6 text-lg" disabled={!isFormValid || isSaving}>
          {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
}

    