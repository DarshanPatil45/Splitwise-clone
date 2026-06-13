import { useMemo } from 'react';
import { Bar, BarChart, XAxis, YAxis, Cell, Pie, PieChart } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Expense } from '@/types/expense';
import { formatCurrency } from '@/lib/format';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  food: 'hsl(var(--destructive))',
  transport: 'hsl(217 91% 60%)',
  utilities: 'hsl(45 93% 47%)',
  entertainment: 'hsl(280 65% 60%)',
  shopping: 'hsl(330 80% 60%)',
  rent: 'hsl(var(--success))',
  travel: 'hsl(190 80% 50%)',
  other: 'hsl(var(--muted-foreground))',
};

const CATEGORY_LABELS: Record<string, string> = {
  food: 'Food',
  transport: 'Transport',
  utilities: 'Utilities',
  entertainment: 'Entertainment',
  shopping: 'Shopping',
  rent: 'Rent',
  travel: 'Travel',
  other: 'Other',
};

interface AnalyticsChartProps {
  expenses: Expense[];
}

export function AnalyticsChart({ expenses }: AnalyticsChartProps) {
  const categoryData = useMemo(() => {
    const totals: Record<string, number> = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return Object.entries(totals)
      .map(([category, amount]) => ({
        category,
        label: CATEGORY_LABELS[category] || category,
        amount,
        fill: CATEGORY_COLORS[category] || CATEGORY_COLORS.other,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const months: Record<string, number> = {};
    expenses.forEach((e) => {
      const key = e.createdAt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      months[key] = (months[key] || 0) + e.amount;
    });
    return Object.entries(months)
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));
  }, [expenses]);

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  if (expenses.length === 0) return null;

  const chartConfig = {
    amount: { label: 'Amount', color: 'hsl(var(--primary))' },
  };

  return (
    <div className="expense-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Spending Analytics
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Total tracked: {formatCurrency(totalSpent, true)}
          </p>
        </div>
      </div>

      <Tabs defaultValue="monthly">
        <TabsList className="mb-4">
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="category">By Category</TabsTrigger>
        </TabsList>

        <TabsContent value="monthly">
          <ChartContainer config={chartConfig} className="h-[200px] w-full">
            <BarChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </TabsContent>

        <TabsContent value="category">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ChartContainer config={chartConfig} className="h-[180px] w-[180px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={categoryData}
                  dataKey="amount"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="flex-1 space-y-2 w-full">
              {categoryData.slice(0, 5).map((item) => (
                <div key={item.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: item.fill }} />
                    <span className="text-foreground">{item.label}</span>
                  </div>
                  <span className="font-medium text-muted-foreground">
                    {formatCurrency(item.amount, true)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
