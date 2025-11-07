
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Goal, Hourglass, Briefcase } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { startOfDay, startOfWeek, startOfMonth, endOfDay, endOfWeek, endOfMonth, isWithinInterval, parseISO } from "date-fns";
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import type { Appointment, Service, UserProfile, Employee } from "@/lib/types";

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

export default function FinanceiroPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>("month");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const { firestore, user } = useFirebase();

  useEffect(() => {
    // This effect runs only on the client, after hydration
    setCurrentDate(new Date());
  }, []);

  const userProfileDoc = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userProfileDoc);

  const employeesCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, `users/${user.uid}/employees`);
  }, [firestore, user]);

  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesCollection);

  const timeInterval = useMemo(() => {
    const now = currentDate || new Date(); // Use current date if available, otherwise fallback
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
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/appointments`));
  }, [firestore, user]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);

  const servicesCollection = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'services');
  }, [firestore]);

  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);

  const financialData = useMemo(() => {
    const filteredAppointments = appointments?.filter(appt => {
      const inInterval = currentDate ? isWithinInterval(parseISO(appt.date), timeInterval) : false;
      const employeeMatches = selectedEmployeeId === 'all' || appt.employeeId === selectedEmployeeId;
      return inInterval && employeeMatches;
    }) || [];

    const revenue = filteredAppointments
      .filter(t => t.paymentStatus === 'Pago')
      .reduce((sum, t) => {
          const service = services?.find(s => s.id === t.serviceId);
          return sum + (service?.price || 0);
      }, 0);

    const pending = filteredAppointments
      .filter(t => t.paymentStatus === 'Pendente')
      .reduce((sum, t) => {
          const service = services?.find(s => s.id === t.serviceId);
          return sum + (service?.price || 0);
      }, 0);

    return { revenue, pending };
  }, [timeInterval, currentDate, appointments, services, selectedEmployeeId]);

  const barChartConfig = {
    pix: { label: "Pix", color: "hsl(var(--chart-pix))" },
    dinheiro: { label: "Dinheiro", color: "hsl(var(--chart-dinheiro))" },
    cartao: { label: "Cartão", color: "hsl(var(--chart-cartao))" },
    pending: { label: "Pendente", color: "hsl(var(--chart-pending))" },
  };
  
  const chartData = useMemo(() => {
    if (!appointments || !services || !currentDate) return [];

    const filteredAppointments = appointments.filter(appt => {
        const inInterval = isWithinInterval(parseISO(appt.date), timeInterval);
        const employeeMatches = selectedEmployeeId === 'all' || appt.employeeId === selectedEmployeeId;
        return inInterval && employeeMatches;
    });

    const data = {
        pix: 0,
        dinheiro: 0,
        cartao: 0,
        pending: 0,
    };

    filteredAppointments.forEach(appt => {
        const service = services.find(s => s.id === appt.serviceId);
        if (service) {
            if (appt.paymentStatus === 'Pago') {
                switch(appt.paymentMethod) {
                    case 'Pix':
                        data.pix += service.price;
                        break;
                    case 'Dinheiro':
                        data.dinheiro += service.price;
                        break;
                    case 'Cartão':
                        data.cartao += service.price;
                        break;
                }
            } else {
                data.pending += service.price;
            }
        }
    });

    let dataKey;
    switch (revenuePeriod) {
        case 'day': dataKey = 'Hoje'; break;
        case 'week': dataKey = 'Esta Semana'; break;
        case 'month': dataKey = 'Este Mês'; break;
    }

    return [{ name: dataKey, ...data }];

  }, [revenuePeriod, timeInterval, currentDate, appointments, services, selectedEmployeeId]);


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
        return 'Receita por Pagamento (Hoje)';
      case 'week':
        return 'Receita por Pagamento (Semana)';
      case 'month':
      default:
        return 'Receita por Pagamento (Mês)';
    }
  }
  
  const selectedEmployeeName = useMemo(() => {
    if (selectedEmployeeId === 'all' || !employees) {
        return 'Visão Geral';
    }
    return employees.find(e => e.id === selectedEmployeeId)?.name || 'Visão Geral';
  }, [selectedEmployeeId, employees]);


  const goal = userProfile?.monthlyGoal ?? 10000;
  const progress = Math.min((financialData.revenue / goal) * 100, 100);

  if (!currentDate || isLoadingAppointments || isLoadingServices || isLoadingEmployees) {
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
            <div className="text-2xl font-bold">{formatCurrency(financialData.revenue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <div className="grid gap-1">
                <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
                <CardDescription className="text-xs">{selectedEmployeeName}</CardDescription>
              </div>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialData.pending)}</div>
          </CardContent>
        </Card>
      </div>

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
                <Bar dataKey="pix" stackId="a" fill="var(--color-pix)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="dinheiro" stackId="a" fill="var(--color-dinheiro)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cartao" stackId="a" fill="var(--color-cartao)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" stackId="a" fill="var(--color-pending)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

    </div>
  );
}

