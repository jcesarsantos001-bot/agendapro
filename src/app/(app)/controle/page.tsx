

'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Appointment as AppointmentType, Client, Service, FinancialSummary, Employee, UserProfile } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format, formatISO, parseISO, startOfMonth, endOfMonth, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc, updateDoc, query, where } from 'firebase/firestore';
import { DollarSign, TrendingUp, TrendingDown, CircleDollarSign, Users, Briefcase } from 'lucide-react';

type EnrichedAppointment = AppointmentType & { clientName?: string, serviceName?: string, employeeName?: string, price?: number };
type FilterType = 'day' | 'month';

const FinancialSummaryCard = ({ summary }: { summary: FinancialSummary }) => {
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">Resumo do Período</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-100 rounded-md">
                        <TrendingUp className="h-5 w-5 text-green-600"/>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Recebido</p>
                        <p className="font-bold">{formatCurrency(summary.received)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-red-100 rounded-md">
                        <TrendingDown className="h-5 w-5 text-red-600"/>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Pendente</p>
                        <p className="font-bold">{formatCurrency(summary.pending)}</p>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
                 <div className="flex items-center gap-2 w-full">
                    <div className="p-2 bg-blue-100 rounded-md">
                        <CircleDollarSign className="h-5 w-5 text-blue-600"/>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Total</p>
                        <p className="font-bold text-lg">{formatCurrency(summary.total)}</p>
                    </div>
                </div>
            </CardFooter>
        </Card>
    )
}

export default function ControlePage() {
  const [filterType, setFilterType] = useState<FilterType>('month');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>('all');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);

  const { firestore } = useFirebase();
  const { user } = useUser();

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileDoc);

  useEffect(() => {
    setDate(new Date());
    setIsClient(true);
  }, []);

  const selectedDateString = useMemo(() => {
    if (!date) return null;
    return formatISO(date, { representation: 'date' });
  }, [date]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile ) return null;
    
    // Query all appointments for the organization
    return query(
        collection(firestore, `organizations/${userProfile.organizationId}/appointments`),
    );
  }, [firestore, userProfile]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<AppointmentType>(appointmentsQuery);

  const clientsCollection = useMemoFirebase(() => {
    if(!firestore || !userProfile) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/clients`);
  }, [firestore, userProfile]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);

  const servicesCollection = useMemoFirebase(() => {
    if(!firestore || !userProfile) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/services`);
  }, [firestore, userProfile]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const employeesCollection = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/employees`);
  }, [firestore, userProfile]);

  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesCollection);

  const handleStatusChange = async (appointmentId: string, newStatus: "Pago" | "Pendente", newMethod: "Pix" | "Dinheiro" | "Cartão" | "Nenhum") => {
    if (!firestore || !userProfile) return;
    const appointmentRef = doc(firestore, `organizations/${userProfile.organizationId}/appointments`, appointmentId);
    try {
      await updateDoc(appointmentRef, { 
        paymentStatus: newStatus,
        paymentMethod: newMethod === "Nenhum" && newStatus === "Pago" ? "Pix" : newMethod
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };
  
  const filteredAppointments = useMemo(() => {
    if (!appointments || !clients || !services || !date || !employees) return [];
    
    let interval;
    if (filterType === 'month') {
        interval = { start: startOfMonth(date), end: endOfMonth(date) };
    } else { // 'day'
        interval = { start: startOfDay(date), end: endOfDay(date) };
    }

    return appointments.filter(appt => {
        const appointmentDate = parseISO(appt.date);
        const inInterval = isWithinInterval(appointmentDate, interval);
        const clientMatches = selectedClientId === 'all' || appt.clientId === selectedClientId;
        return inInterval && clientMatches;

    }).map(appt => {
      const client = clients.find(c => c.id === appt.clientId);
      const service = services.find(s => s.id === appt.serviceId);
      const employee = employees.find(e => e.id === appt.employeeId);
      return { 
        ...appt, 
        clientName: client?.name || 'Cliente desconhecido',
        serviceName: service?.name || 'Serviço desconhecido',
        employeeName: employee?.name,
        price: service?.price || 0,
      };
    }).sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);
        if (dateComparison !== 0) return dateComparison;
        return b.time.localeCompare(a.time);
    });
  }, [filterType, date, selectedClientId, appointments, clients, services, employees]);

  const financialSummary = useMemo(() => {
    const summary: FinancialSummary = { received: 0, pending: 0, total: 0 };
    filteredAppointments.forEach(appt => {
        if (appt.paymentStatus === 'Pago') {
            summary.received += appt.price || 0;
        } else {
            summary.pending += appt.price || 0;
        }
        summary.total += appt.price || 0;
    });
    return summary;
  }, [filteredAppointments]);
  
  if (!isClient || isLoadingAppointments || isLoadingClients || isLoadingServices || isLoadingEmployees || isLoadingProfile) {
    return (
      <div className="p-4 md:p-6">
        <header className="mb-6 space-y-4">
          <div>
            <Skeleton className="h-9 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Card>
            <CardContent className="p-0 flex justify-center">
              <Skeleton className="w-full h-[320px]" />
            </CardContent>
          </Card>
        </header>
         <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
         </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controle de Pagamentos</h1>
          <p className="text-muted-foreground">
            Gerencie o status de pagamento dos seus atendimentos.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select onValueChange={(value: FilterType) => setFilterType(value)} defaultValue={filterType}>
                <SelectTrigger>
                    <SelectValue placeholder="Filtrar por" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="month">Visão Mensal</SelectItem>
                    <SelectItem value="day">Visão Diária</SelectItem>
                </SelectContent>
            </Select>
            <Select onValueChange={setSelectedClientId} defaultValue={selectedClientId}>
                <SelectTrigger>
                    <Users className="h-4 w-4 mr-2 text-muted-foreground"/>
                    <SelectValue placeholder="Filtrar por cliente" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todos os Clientes</SelectItem>
                    {clients?.map(client => (
                        <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
        <Card>
            <CardContent className="p-0 flex justify-center">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="p-0"
                    locale={ptBR}
                     classNames={{
                        months: "w-full",
                        month: "w-full",
                        table: "w-full",
                        head_row: "w-full",
                        row: "w-full justify-around",
                    }}
                />
            </CardContent>
        </Card>
        <FinancialSummaryCard summary={financialSummary} />
      </header>

      <div className="space-y-4">
        {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appt) => {
              const isPaid = appt.paymentStatus === 'Pago';
              return (
                <Card key={appt.id}>
                    <CardHeader className="pb-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                              <CardTitle className="text-base">{appt.clientName}</CardTitle>
                              {appt.employeeName && (
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Briefcase size={12} />
                                    <span>{appt.employeeName}</span>
                                </div>
                              )}
                              <CardDescription>{format(parseISO(appt.date), 'dd/MM/yyyy')} às {appt.time}</CardDescription>
                          </div>
                          <p className="font-bold text-lg">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(appt.price || 0)}</p>
                        </div>
                    </CardHeader>
                    <CardContent className="flex items-center gap-4 text-sm pt-0">
                      <div className="flex-1 space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Forma de Pagamento</p>
                           <Select 
                            value={appt.paymentMethod}
                            onValueChange={(value: "Pix" | "Dinheiro" | "Cartão" | "Nenhum") => handleStatusChange(appt.id, appt.paymentStatus, value)}
                            disabled={!isPaid}
                          >
                            <SelectTrigger className="w-32 h-8 text-xs">
                               <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Nenhum">Nenhum</SelectItem>
                                <SelectItem value="Pix">Pix</SelectItem>
                                <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                                <SelectItem value="Cartão">Cartão</SelectItem>
                            </SelectContent>
                          </Select>
                      </div>
                       <div className="flex-1 space-y-1 text-right">
                          <p className="text-xs font-medium text-muted-foreground">Status</p>
                          <Select 
                            value={appt.paymentStatus}
                            onValueChange={(value: "Pago" | "Pendente") => handleStatusChange(appt.id, value, appt.paymentMethod)}
                          >
                            <SelectTrigger className={cn("w-28 text-xs font-bold ml-auto", isPaid ? 'bg-green-100 text-green-700 border-green-500/30' : 'bg-red-100 text-red-700 border-red-500/20')}>
                               <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pendente">Pendente</SelectItem>
                                <SelectItem value="Pago">Pago</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                    </CardContent>
                </Card>
              );
            })
        ) : (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Nenhum atendimento encontrado para os filtros selecionados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
