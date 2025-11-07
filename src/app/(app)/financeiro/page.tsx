
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { financialStats, dailyFinancials as initialDaily, weeklyFinancials as initialWeekly, monthlyFinancials as initialMonthly, mockTransactions, mockAppointments } from "@/lib/placeholder-data";
import { DollarSign, Goal, Hourglass } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { startOfDay, startOfWeek, startOfMonth, endOfDay, endOfWeek, endOfMonth, isWithinInterval, parseISO } from "date-fns";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Pie,
  PieChart,
  Cell,
} from "recharts";
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";

type RevenuePeriod = "day" | "week" | "month";

export default function FinanceiroPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>("month");
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const [clientData, setClientData] = useState({
    daily: initialDaily,
    weekly: initialWeekly,
    monthly: initialMonthly,
  });

  useEffect(() => {
    // This effect runs only on the client, after hydration
    setCurrentDate(new Date());

    const generateRandomData = () => {
      return {
        daily: [
            { hour: "08:00", received: 0, pending: 0 },
            { hour: "09:00", received: 75, pending: 0 },
            { hour: "10:00", received: 50, pending: 50 },
            { hour: "11:00", received: 0, pending: 0 },
            { hour: "12:00", received: 0, pending: 0 },
            { hour: "13:00", received: 0, pending: 0 },
            { hour: "14:00", received: 120, pending: 30 },
            { hour: "15:00", received: 0, pending: 0 },
            { hour: "16:00", received: 200, pending: 0 },
            { hour: "17:00", received: 0, pending: 0 },
        ],
        weekly: [
            { day: "Dom", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Seg", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Ter", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Qua", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Qui", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Sex", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
            { day: "Sáb", received: Math.floor(Math.random() * 500), pending: Math.floor(Math.random() * 200) },
        ],
        monthly: [
            { month: "Jan", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
            { month: "Fev", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
            { month: "Mar", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
            { month: "Abr", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
            { month: "Mai", received: Math.floor(Math.random() * 5000) + 1000, pending: Math.floor(Math.random() * 2000) },
            { month: "Jun", received: 8500, pending: 1200 },
        ]
      };
    };
    setClientData(generateRandomData());
  }, []);

  const timeInterval = useMemo(() => {
    if (!currentDate) {
      const now = new Date();
       return { start: startOfMonth(now), end: endOfMonth(now) };
    }
    switch (revenuePeriod) {
      case "day":
        return { start: startOfDay(currentDate), end: endOfDay(currentDate) };
      case "week":
        return { start: startOfWeek(currentDate), end: endOfWeek(currentDate) };
      case "month":
      default:
        return { start: startOfMonth(currentDate), end: endOfMonth(currentDate) };
    }
  }, [revenuePeriod, currentDate]);

  const paymentMethodData = useMemo(() => {
    const filteredAppointments = mockAppointments.filter(appt => 
      isWithinInterval(parseISO(appt.date), timeInterval)
    );

    const totals = filteredAppointments.reduce((acc, appt) => {
      const servicePrice = 75; // Assuming a fixed price for now as it's not in the data
      if (appt.paymentStatus === 'Pago') {
        if (appt.paymentMethod === 'Pix') {
          acc.pix += servicePrice;
        } else if (appt.paymentMethod === 'Dinheiro') {
          acc.dinheiro += servicePrice;
        } else if (appt.paymentMethod === 'Cartão') {
          acc.cartao += servicePrice;
        }
      }
      return acc;
    }, { pix: 0, dinheiro: 0, cartao: 0 });

    return [
      { method: 'Pix', value: totals.pix, fill: 'var(--color-pix)' },
      { method: 'Papel', value: totals.dinheiro, fill: 'var(--color-dinheiro)' },
      { method: 'Cartão', value: totals.cartao, fill: 'var(--color-cartao)' },
    ].filter(item => item.value > 0);
  }, [timeInterval]);

  useEffect(() => {
    const revenue = mockTransactions
      .filter(t => t.status === 'received' && isWithinInterval(parseISO(t.date), timeInterval))
      .reduce((sum, t) => sum + t.amount, 0);

    setTotalRevenue(revenue);
  }, [timeInterval]);

  const barChartConfig = {
    received: {
      label: "Recebido",
      color: "hsl(var(--chart-received))",
    },
    pending: {
      label: "Pendente",
      color: "hsl(var(--chart-pending))",
    },
  };
  
  const pieChartConfig = {
    pix: { label: 'Pix', color: 'hsl(var(--chart-pix))' },
    papel: { label: 'Papel', color: 'hsl(var(--chart-dinheiro))' },
    cartao: { label: 'Cartão', color: 'hsl(var(--chart-cartao))' },
  };

  const chartData = useMemo(() => {
    switch (revenuePeriod) {
      case 'day':
        return clientData.daily;
      case 'week':
        return clientData.weekly;
      case 'month':
      default:
        return clientData.monthly;
    }
  }, [revenuePeriod, clientData]);

  const xAxisDataKey = useMemo(() => {
    switch (revenuePeriod) {
      case 'day':
        return 'hour';
      case 'week':
        return 'day';
      case 'month':
      default:
        return 'month';
    }
  }, [revenuePeriod]);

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
    if (revenuePeriod === 'month') {
      return `R$${Number(value) / 1000}k`;
    }
    return `R$${value}`;
  }

  const getChartTitle = () => {
     switch (revenuePeriod) {
      case 'day':
        return 'Receita e Pendências (Hoje)';
      case 'week':
        return 'Receita e Pendências (Semana)';
      case 'month':
      default:
        return 'Receita e Pendências (Últimos Meses)';
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Visão Financeira</h1>
        <p className="text-muted-foreground">
          Acompanhe suas metas e receitas.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="grid gap-1">
              <CardTitle className="text-sm font-medium">{getRevenueTitle()}</CardTitle>
            </div>
            <Select defaultValue="month" onValueChange={(value: RevenuePeriod) => setRevenuePeriod(value)}>
              <SelectTrigger className="w-24 h-8 text-xs">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Hoje</SelectItem>
                <SelectItem value="week">Semana</SelectItem>
                <SelectItem value="month">Mês</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{financialStats.pending}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2"><Goal size={20}/> Meta Mensal</CardTitle>
              <CardDescription>
                Progresso para a meta de {financialStats.goal}
              </CardDescription>
            </div>
            <span className="font-bold text-primary text-lg">{financialStats.progress}%</span>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={financialStats.progress} className="h-3" />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>{getChartTitle()}</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={barChartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={chartData}
                margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
              >
                <XAxis
                  dataKey={xAxisDataKey}
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={yAxisFormatter}
                />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    formatter={(value, name) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, barChartConfig[name as keyof typeof barChartConfig].label]}
                    labelFormatter={(label) => {
                      if (revenuePeriod === 'month') return `Em ${label}`;
                      return label;
                    }}
                  />}
                />
                <Legend content={<ChartLegendContent />} />
                <Bar
                  dataKey="received"
                  fill="var(--color-received)"
                  radius={4}
                />
                <Bar
                  dataKey="pending"
                  fill="var(--color-pending)"
                  radius={4}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Receita por Forma de Pagamento</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pieChartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel formatter={(value, name) => {
                    const config = pieChartConfig[name.toLowerCase() as keyof typeof pieChartConfig];
                    return [`${formatCurrency(Number(value))}`, config?.label];
                  }}/>}
                />
                <Pie
                  data={paymentMethodData}
                  dataKey="value"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  labelLine={false}
                  label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                    return (
                      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                        {`${(percent * 100).toFixed(0)}%`}
                      </text>
                    );
                  }}
                >
                  {paymentMethodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey="method" />}
                  verticalAlign="bottom"
                  align="center"
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
