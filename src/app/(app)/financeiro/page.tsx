
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { financialStats, dailyFinancials, weeklyFinancials, monthlyFinancials, mockTransactions } from "@/lib/placeholder-data";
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
} from "recharts";
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";

type RevenuePeriod = "day" | "week" | "month";

export default function FinanceiroPage() {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>("month");
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const now = new Date();
    let interval: Interval;

    switch (revenuePeriod) {
      case "day":
        interval = { start: startOfDay(now), end: endOfDay(now) };
        break;
      case "week":
        interval = { start: startOfWeek(now), end: endOfWeek(now) };
        break;
      case "month":
      default:
        interval = { start: startOfMonth(now), end: endOfMonth(now) };
        break;
    }

    const revenue = mockTransactions
      .filter(t => t.status === 'received' && isWithinInterval(parseISO(t.date), interval))
      .reduce((sum, t) => sum + t.amount, 0);

    setTotalRevenue(revenue);
  }, [revenuePeriod]);

  const chartConfig = {
    received: {
      label: "Recebido",
      color: "hsl(var(--chart-received))",
    },
    pending: {
      label: "Pendente",
      color: "hsl(var(--chart-pending))",
    },
  };

  const chartData = useMemo(() => {
    switch (revenuePeriod) {
      case 'day':
        return dailyFinancials;
      case 'week':
        return weeklyFinancials;
      case 'month':
      default:
        return monthlyFinancials;
    }
  }, [revenuePeriod]);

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
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Visão Financeira</h1>
        <p className="text-muted-foreground">
          Acompanhe suas metas e receitas.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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

      <Card className="mb-6">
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
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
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
                    formatter={(value, name) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, chartConfig[name as keyof typeof chartConfig].label]}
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
    </div>
  );
}
