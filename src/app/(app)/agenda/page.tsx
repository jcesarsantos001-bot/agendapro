
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Clock, Plus, User, Calendar as CalendarIcon, History, Edit, Trash, Save, FileText, Tag, Users, Hourglass, Briefcase } from "lucide-react";
import Link from 'next/link';
import { Calendar } from '@/components/ui/calendar';
import { format, formatISO, parse, parseISO, isBefore } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Appointment, Client, Service, Employee, UserProfile } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateTimeSlots } from '@/lib/utils';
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


type EnrichedAppointment = Appointment & {
  clientName: string;
  clientAvatar: string;
  serviceName: string;
  employeeName?: string;
  duration: string;
  lastVisitDate: string | null;
  price: number;
};

export default function AgendaPage() {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<EnrichedAppointment | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<EnrichedAppointment | null>(null);
  
  const [editedDate, setEditedDate] = useState<Date | undefined>();
  const [editedTime, setEditedTime] = useState<string | undefined>();
  const [editedServiceId, setEditedServiceId] = useState<string | undefined>();
  const [editedEmployeeId, setEditedEmployeeId] = useState<string | undefined>();
  const [editedDescription, setEditedDescription] = useState<string>('');

  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  useEffect(() => {
    // Set the initial date and isClient only on the client to avoid hydration mismatch
    setDate(new Date());
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (selectedAppointment) {
        setEditedDate(parseISO(selectedAppointment.date));
        setEditedTime(selectedAppointment.time);
        setEditedServiceId(selectedAppointment.serviceId);
        setEditedEmployeeId(selectedAppointment.employeeId);
        setEditedDescription(selectedAppointment.description || '');
        setIsSheetOpen(true);
    } else {
        setIsSheetOpen(false);
    }
  }, [selectedAppointment]);


  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);
  
  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId || !selectedDateString) return null;
    return query(
        collection(firestore, `organizations/${userProfile.organizationId}/appointments`),
        where('date', '==', selectedDateString)
    );
  }, [firestore, userProfile, selectedDateString]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  
  const allAppointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return query(collection(firestore, `organizations/${userProfile.organizationId}/appointments`));
  }, [firestore, userProfile]);
  
  const { data: allAppointments, isLoading: isLoadingAllAppointments } = useCollection<Appointment>(allAppointmentsQuery);

  const clientsCollection = useMemoFirebase(() => {
    if(!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/clients`);
  }, [firestore, userProfile]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

  const servicesCollection = useMemoFirebase(() => {
    if(!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/services`);
  }, [firestore, userProfile]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const employeesCollection = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/employees`);
  }, [firestore, userProfile]);

  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesCollection);

  const filteredAppointments = useMemo(() => {
    if (!appointments || !clients || !services || !allAppointments || !date || !employees) return [];
    
    return appointments.map(appt => {
        const client = clients.find(c => c.id === appt.clientId);
        const service = services.find(s => s.id === appt.serviceId);
        const employee = employees.find(e => e.id === appt.employeeId);

        const clientAppointments = allAppointments.filter(a => a.clientId === appt.clientId);
        const lastVisit = clientAppointments
          .filter(a => isBefore(parseISO(a.date), parseISO(appt.date)))
          .sort((a, b) => b.date.localeCompare(a.date))
          [0];

        return {
          ...appt,
          clientName: client?.name || 'Cliente desconhecido',
          clientAvatar: client?.avatar || '',
          serviceName: service?.name || 'Serviço desconhecido',
          employeeName: employee?.name,
          duration: service?.durationMinutes ? `${service.durationMinutes} min` : 'N/A',
          price: service?.price || 0,
          lastVisitDate: lastVisit ? format(parseISO(lastVisit.date), 'dd/MM/yyyy') : null,
        };
      }).sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, clients, services, allAppointments, date, employees]);

  const editedService = useMemo(() => {
    return services?.find(s => s.id === editedServiceId);
  }, [editedServiceId, services]);

  const timeSlots = useMemo(() => {
    if (!editedService) return [];
    const duration = editedService.durationMinutes as 30 | 60;
    return generateTimeSlots(duration);
  }, [editedService]);

  const handleUpdateAppointment = async () => {
    if (!firestore || !userProfile?.organizationId || !selectedAppointment || !editedDate || !editedTime || !editedServiceId) {
        toast({ title: "Erro", description: "Dados inválidos para atualizar.", variant: "destructive" });
        return;
    }
    const appointmentRef = doc(firestore, `organizations/${userProfile.organizationId}/appointments`, selectedAppointment.id);
    try {
        await updateDoc(appointmentRef, {
            date: formatISO(editedDate, { representation: 'date' }),
            time: editedTime,
            serviceId: editedServiceId,
            employeeId: editedEmployeeId || null,
            description: editedDescription,
        });
        toast({ title: "Sucesso!", description: "Agendamento atualizado." });
        setSelectedAppointment(null);
    } catch (error) {
        console.error("Error updating appointment:", error);
        toast({ title: "Erro", description: "Não foi possível atualizar o agendamento.", variant: "destructive" });
    }
  };

  const handleDeleteAppointment = async () => {
    if (!firestore || !userProfile?.organizationId || !appointmentToDelete) return;
    const appointmentRef = doc(firestore, `organizations/${userProfile.organizationId}/appointments`, appointmentToDelete.id);
    try {
        await deleteDoc(appointmentRef);
        toast({ title: "Agendamento Excluído", description: "O compromisso foi removido da sua agenda." });
    } catch (error) {
        console.error("Error deleting appointment:", error);
        toast({ title: "Erro", description: "Não foi possível excluir o agendamento.", variant: "destructive" });
    } finally {
        setAppointmentToDelete(null); // Close confirmation dialog
        setSelectedAppointment(null); // Close edit sheet if open
    }
  };
  
  const handleOpenDeleteDialog = () => {
    if (selectedAppointment) {
      setAppointmentToDelete(selectedAppointment);
      setIsSheetOpen(false); // Close sheet to show alert dialog
    }
  };


  const formattedSelectedDate = useMemo(() => {
    if (!date) return "Carregando...";
    return format(date, "EEEE, dd 'de' MMMM", { locale: ptBR });
  }, [date]);

  const isLoading = isLoadingProfile || isLoadingAppointments || isLoadingClients || isLoadingServices || isLoadingAllAppointments || isLoadingEmployees;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton className="h-5 w-48 mb-2" />
              <Skeleton className="h-9 w-64" />
            </div>
            <Skeleton className="h-12 w-12 rounded-full" />
          </div>
        </header>
        <Card className="mb-6">
          <CardContent className="p-0">
             <Skeleton className="w-full h-[320px]" />
          </CardContent>
        </Card>
        <section>
          <Skeleton className="h-7 w-48 mb-4" />
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </section>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground capitalize">
                {formattedSelectedDate}
              </p>
              <h1 className="text-3xl font-bold tracking-tight">Sua Agenda</h1>
            </div>
            <Button asChild size="icon" className="rounded-full h-12 w-12">
              <Link href="/agendamento">
                <Plus className="h-6 w-6" />
                <span className="sr-only">Novo Agendamento</span>
              </Link>
            </Button>
          </div>
        </header>

        <Card className="mb-6">
          <CardContent className="p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="p-0"
              locale={ptBR}
              classNames={{
                root: "w-full",
                months: "w-full",
                month: "w-full",
                table: "w-full",
                head_row: "w-full",
                row: "w-full justify-around",
              }}
            />
          </CardContent>
        </Card>

        <section>
          <h2 className="text-lg font-semibold mb-4 text-primary flex items-center gap-2">
            <CalendarIcon size={20} />
            Agendamentos do Dia
          </h2>
          <div className="space-y-4">
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appt) => (
                <Card 
                    key={appt.id} 
                    className="overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedAppointment(appt)}
                >
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <p className="font-bold text-lg">{appt.time}</p>
                      <Separator orientation="vertical" className="h-full my-1 bg-primary/20 w-[2px]" />
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-base">{appt.serviceName}</h3>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-accent px-2 py-1 rounded-full">
                              <Clock size={12}/>
                              <span>{appt.duration}</span>
                          </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={appt.clientAvatar} alt={appt.clientName} data-ai-hint="person portrait" />
                          <AvatarFallback><User size={16}/></AvatarFallback>
                        </Avatar>
                        <p className="text-sm">{appt.clientName}</p>
                      </div>

                      {appt.employeeName && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Briefcase size={12} />
                            <span>{appt.employeeName}</span>
                        </div>
                      )}
                      
                      {appt.lastVisitDate && (
                         <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <History size={12} />
                            <span>Última visita: {appt.lastVisitDate}</span>
                         </div>
                      )}

                      {appt.description && <p className="text-sm text-muted-foreground mt-2">{appt.description}</p>}
                    </div>

                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">Nenhum agendamento encontrado para este dia.</p>
                <Button asChild variant="link" className="mt-2">
                  <Link href="/agendamento">Agendar um novo compromisso</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>

       {selectedAppointment && (
        <Sheet open={isSheetOpen} onOpenChange={(open) => { if (!open) setSelectedAppointment(null); }}>
            <SheetContent className="flex flex-col">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2"><Edit size={20}/> Editar Agendamento</SheetTitle>
                    <SheetDescription>Altere os detalhes do agendamento de {selectedAppointment.clientName}.</SheetDescription>
                </SheetHeader>
                <div className="flex-1 space-y-4 py-4 overflow-y-auto">
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <CalendarIcon size={16} /> Data
                        </label>
                        <div className="flex justify-center rounded-lg border">
                            <Calendar mode="single" selected={editedDate} onSelect={setEditedDate} locale={ptBR} disabled={(day) => day < new Date(new Date().setDate(new Date().getDate() - 1))}/>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <Tag size={16} /> Serviço
                        </label>
                        <Select onValueChange={setEditedServiceId} value={editedServiceId}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {services?.map(service => <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                     {editedService && (
                        <div className="flex justify-between items-center text-sm text-muted-foreground bg-accent/50 p-3 rounded-lg">
                            <div className="flex items-center gap-2"><Hourglass size={14}/><span>Duração: <strong>{editedService.durationMinutes} min</strong></span></div>
                            <div className="flex items-center gap-2"><span className="font-semibold text-primary">Valor: <strong>R$ {editedService.price.toFixed(2)}</strong></span></div>
                        </div>
                    )}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <Briefcase size={16} /> Funcionário
                        </label>
                        <Select onValueChange={setEditedEmployeeId} value={editedEmployeeId}>
                            <SelectTrigger><SelectValue placeholder="Selecione o funcionário"/></SelectTrigger>
                            <SelectContent>
                                {employees?.map(employee => <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <Clock size={16} /> Horário
                        </label>
                        <Select onValueChange={setEditedTime} value={editedTime} disabled={!editedService}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {timeSlots.map(slot => <SelectItem key={slot} value={slot}>{slot}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                            <FileText size={16} /> Descrição (Opcional)
                        </label>
                        <Textarea placeholder="Detalhes sobre o agendamento..." value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} />
                    </div>
                </div>
                <SheetFooter className="grid grid-cols-2 gap-2 pt-4">
                    <Button variant="destructive" onClick={handleOpenDeleteDialog}><Trash className="mr-2 h-4 w-4"/>Excluir</Button>
                    <Button onClick={handleUpdateAppointment}><Save className="mr-2 h-4 w-4"/>Salvar</Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
      )}

      <AlertDialog open={!!appointmentToDelete} onOpenChange={(open) => !open && setAppointmentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem certeza que deseja excluir este agendamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    