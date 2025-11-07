

"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Goal, Hourglass, Briefcase, Percent, ArrowRight } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { startOfDay, startOfWeek, startOfMonth, endOfDay, endOfWeek, endOfMonth, isWithinInterval, parseISO, format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import type { Appointment, Service, UserProfile, Employee, Client, FinancialSummary } from "@/lib/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import Link from 'next/link';

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";

type RevenuePeriod = "day" | "week" | "month";
type EnrichedAppointment = Appointment & {
  clientName?: string,
  serviceName?: string,
  price?: number,
}


export default function FinanceiroPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>("month");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);
  const [isPendingSheetOpen, setIsPendingSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);


  const { firestore, user } = useFirebase();

  useEffect(() => {
    setCurrentDate(new Date());
    setIsClient(true);
  }, []);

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

  const timeInterval = useMemo(() => {
    const now = currentDate || new Date(); 
    switch (revenuePeriod) {
      case "day":
        return { start: startOfDay(now), end: endOfDay(now) };
      case "week":
        return { start: startOfWeek(now), end: endOfWeek(now) };
      case "month":
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  }, [revenuePeriod, currentDate]);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile?.organizationId) return null;
    return query(collection(firestore, `organizations/${userProfile.organizationId}/appointments`));
  }, [firestore, userProfile]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);

  const servicesCollection = useMemoFirebase(() => {
    if(!firestore || !userProfile?.organizationId) return null;
    return collection(firestore, `organizations/${userProfile.organizationId}/services`);
  }, [firestore, userProfile]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);
  
  const clientsCollection = useMemoFirebase(() => {
      if(!firestore || !userProfile?.organizationId) return null;
      return collection(firestore, `organizations/${userProfile.organizationId}/clients`);
  }, [firestore, userProfile]);
  const { data: clients, isLoading: isLoadingClients } = useCollection<Client>(clientsCollection);


  const selectedEmployee = useMemo(() => {
    if (selectedEmployeeId === 'all' || !employees) return null;
    return employees.find(e => e.id === selectedEmployeeId);
  }, [selectedEmployeeId, employees]);

  const filteredAppointments = useMemo(() => {
    if (!currentDate || !appointments || !clients || !services) return [];
    
    return appointments.filter(appt => {
      const inInterval = isWithinInterval(parseISO(appt.date), timeInterval);
      const employeeMatches = selectedEmployeeId === 'all' || appt.employeeId === selectedEmployeeId;
      return inInterval && employeeMatches;
    }).map(appt => {
        const client = clients.find(c => c.id === appt.clientId);
        const service = services?.find(s => s.id === appt.serviceId);
        return {
            ...appt,
            clientName: client?.name || 'Cliente desconhecido',
            serviceName: service?.name || 'Serviço desconhecido',
            price: service?.price || 0,
        }
    });
  }, [timeInterval, currentDate, appointments, services, selectedEmployeeId, clients]);


  const { revenue, pending, commission, pendingAppointments } = useMemo(() => {
    const revenue = filteredAppointments
      .filter(t => t.paymentStatus === 'Pago')
      .reduce((sum, t) => sum + t.price, 0);

    const pendingAppointmentsList = filteredAppointments.filter(t => t.paymentStatus === 'Pendente');

    const pending = pendingAppointmentsList.reduce((sum, t) => sum + t.price, 0);

    const commission = selectedEmployee?.commissionPercentage
      ? revenue * (selectedEmployee.commissionPercentage / 100)
      : 0;

    return { revenue, pending, commission, pendingAppointments: pendingAppointmentsList };
  }, [filteredAppointments, selectedEmployee]);

  const barChartConfig = {
    received: { label: "Recebido", color: "hsl(var(--chart-pix))" },
    pending: { label: "Pendente", color: "hsl(var(--chart-pending))" },
    commission: { label: "Comissão", color: "hsl(var(--chart-commission))" },
  };
  
  const chartData = useMemo(() => {
    let dataKey;
    switch (revenuePeriod) {
        case 'day': dataKey = 'Hoje'; break;
        case 'week': dataKey = 'Esta Semana'; break;
        case 'month': dataKey = 'Este Mês'; break;
    }
    const data: {name: string, received: number, pending: number, commission?: number} = { 
      name: dataKey, 
      received: revenue, 
      pending: pending,
    };
    if (selectedEmployeeId !== 'all') {
      data.commission = commission;
    }
    return [data];
  }, [revenuePeriod, revenue, pending, commission, selectedEmployeeId]);


  const getRevenueTitle = () => {
    switch (revenuePeriod) {
      case "day":
        return "Receita Total (Hoje)";
      case "week":
        return "Receita Total (Semana)";
      case "month":
      default:
        return "Receita Total (Mês)";
    }
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };
  
  const yAxisFormatter = (value: number) => {
    if (value >= 1000) {
      return `R$${(value / 1000).toFixed(0)}k`;
    }
    return `R$${value}`;
  }

  const getChartTitle = () => {
     switch (revenuePeriod) {
      case 'day':
        return 'Resumo Financeiro (Hoje)';
      case 'week':
        return 'Resumo Financeiro (Semana)';
      case 'month':
      default:
        return 'Resumo Financeiro (Mês)';
    }
  }
  
  const selectedEmployeeName = useMemo(() => {
    if (selectedEmployeeId === 'all' || !employees) {
        return 'Visão Geral';
    }
    return employees.find(e => e.id === selectedEmployeeId)?.name || 'Visão Geral';
  }, [selectedEmployeeId, employees]);


  const goal = userProfile?.monthlyGoal ?? 10000;
  const progress = Math.min((revenue / goal) * 100, 100);

  const isLoading = isLoadingProfile || isLoadingAppointments || isLoadingServices || isLoadingEmployees || isLoadingClients;

  if (isLoading) {
    return (
       <div className="p-4 md:p-6 space-y-6">
        <header>
          <Skeleton className="h-9 w-3/4 mb-2" />
          <Skeleton className="h-5 w-1/2" />
        </header>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <>
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Visão Financeira</h1>
        <p className="text-muted-foreground">
          Acompanhe as metas e receitas da sua equipe.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select defaultValue="month" onValueChange={(value: RevenuePeriod) => setRevenuePeriod(value)}>
            <SelectTrigger>
            <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
            <SelectItem value="day">Hoje</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
            </SelectContent>
        </Select>
        <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
            <SelectTrigger>
                <Briefcase className="h-4 w-4 mr-2 text-muted-foreground"/>
                <SelectValue placeholder="Filtrar por funcionário" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">Visão Geral</SelectItem>
                {employees?.map(employee => (
                    <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
                ))}
            </SelectContent>
        </Select>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="grid gap-1">
              <CardTitle className="text-sm font-medium">{getRevenueTitle()}</CardTitle>
              <CardDescription className="text-xs">{selectedEmployeeName}</CardDescription>
            </div>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(revenue)}</div>
          </CardContent>
        </Card>
        <Card
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setIsPendingSheetOpen(true)}
          >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <div className="grid gap-1">
                <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
                <CardDescription className="text-xs">{selectedEmployeeName}</CardDescription>
              </div>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(pending)}</div>
          </CardContent>
        </Card>
      </div>

       {selectedEmployeeId !== 'all' && selectedEmployee && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="grid gap-1">
              <CardTitle className="text-sm font-medium">Comissão a Pagar</CardTitle>
              <CardDescription className="text-xs">{selectedEmployeeName} ({selectedEmployee?.commissionPercentage}%)</CardDescription>
            </div>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatCurrency(commission)}</div>
          </CardContent>
        </Card>
      )}

      {selectedEmployeeId === 'all' && (
        <Card>
            <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                <CardTitle className="flex items-center gap-2"><Goal size={20}/> Meta Mensal</CardTitle>
                <CardDescription>
                    Progresso para a meta de {formatCurrency(goal)}
                </CardDescription>
                </div>
                <span className="font-bold text-primary text-lg">{progress.toFixed(0)}%</span>
            </div>
            </CardHeader>
            <CardContent>
            <Progress value={progress} className="h-3" />
            </CardContent>
        </Card>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>{getChartTitle()}</CardTitle>
          <CardDescription>{selectedEmployeeName}</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={barChartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 10, left: -10, bottom: 5 }}
              >
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={yAxisFormatter}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={80}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    formatter={(value, name) => [formatCurrency(Number(value)), barChartConfig[name as keyof typeof barChartConfig].label]}
                    labelFormatter={(label) => label}
                    indicator="dot"
                  />}
                />
                <Legend content={<ChartLegendContent />} />
                <Bar dataKey="received" fill="var(--color-received)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="var(--color-pending)" radius={[4, 4, 0, 0]} />
                {selectedEmployeeId !== 'all' && <Bar dataKey="commission" fill="var(--color-commission)" radius={[4, 4, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

    </div>
    <Sheet open={isPendingSheetOpen} onOpenChange={setIsPendingSheetOpen}>
        <SheetContent>
            <SheetHeader>
                <SheetTitle>Pagamentos Pendentes</SheetTitle>
                <SheetDescription>
                    Lista de todos os agendamentos com pagamento pendente no período selecionado.
                </SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-3 h-[calc(100%-150px)] overflow-y-auto">
                {pendingAppointments.length > 0 ? (
                    pendingAppointments.map(appt => (
                        <Card key={appt.id} className="bg-muted/50">
                            <CardContent className="p-3 flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{appt.clientName}</p>
                                    <p className="text-sm text-muted-foreground">{format(parseISO(appt.date), 'dd/MM/yyyy')} - {appt.time}</p>
                                </div>
                                <p className="font-bold text-destructive">{formatCurrency(appt.price)}</p>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <p className="text-center text-muted-foreground pt-10">
                        Nenhum pagamento pendente encontrado.
                    </p>
                )}
            </div>
            <div className="absolute bottom-6 left-6 right-6">
                <Button asChild className="w-full">
                    <Link href="/controle">
                        Ir para Controle de Pagamentos
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
        </SheetContent>
    </Sheet>
    </>
  );
}

