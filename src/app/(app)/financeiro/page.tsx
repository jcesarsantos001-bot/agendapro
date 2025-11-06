
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { financialStats, monthlyFinancials } from "@/lib/placeholder-data";
import { DollarSign, Goal, Hourglass } from "lucide-react";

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

export default function FinanceiroPage() {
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total (Mês)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{financialStats.revenue}</div>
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
          <CardTitle>Receita e Pendências nos Últimos Meses</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={monthlyFinancials}
                layout="vertical"
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <YAxis
                  dataKey="month"
                  type="category"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <XAxis
                  type="number"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `R$${Number(value) / 1000}k`}
                />
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    formatter={(value, name) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, chartConfig[name as keyof typeof chartConfig].label]}
                    labelFormatter={(label) => label}
                  />}
                />
                <Legend content={<ChartLegendContent />} />
                <Bar
                  dataKey="received"
                  stackId="a"
                  fill="var(--color-received)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  stackId="a"
                  fill="var(--color-pending)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
