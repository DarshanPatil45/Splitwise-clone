import { BalanceCard } from './balance';

interface BalanceSummaryProps {
  totalOwed: number;
  totalOwe: number;
  netBalance: number;
  friendCount?: number;
}

export function BalanceSummary({ totalOwed, totalOwe, netBalance, friendCount = 0 }: BalanceSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <BalanceCard
        title="Net Balance"
        amount={netBalance}
        type={netBalance > 0 ? 'positive' : netBalance < 0 ? 'negative' : 'neutral'}
        subtitle={netBalance >= 0 ? 'You are owed overall' : 'You owe overall'}
      />
      <BalanceCard
        title="You are Owed"
        amount={totalOwed}
        type="positive"
        subtitle={`Across ${friendCount} connections`}
      />
      <BalanceCard
        title="You Owe"
        amount={totalOwe}
        type="negative"
        subtitle="Outstanding payments"
      />
    </div>
  );
}
