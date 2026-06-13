import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { DATA_CHANGE_EVENT } from '@/lib/localDb';
import { balanceService } from '@/services/api/balances';
import { expenseService } from '@/services/api/expenses';
import { useQuery } from '@tanstack/react-query';

export function useRealTimeBalances() {
  const queryClient = useQueryClient();
  const { data: balances, isLoading, error, refetch } = useQuery({
    queryKey: ['balances', 'overall'],
    queryFn: () => balanceService.getOverallBalance(),
  });

  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener(DATA_CHANGE_EVENT, handler);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handler);
  }, [refetch]);

  return {
    balances: balances
      ? { totalOwed: balances.totalOwed, totalOwe: balances.totalOwe, netBalance: balances.netBalance }
      : null,
    loading: isLoading,
    error: error as Error | null,
    refetch,
  };
}

export function useRealTimeFriendBalances() {
  const { data: balances = [], isLoading, error, refetch } = useQuery({
    queryKey: ['balances', 'friends'],
    queryFn: () => balanceService.getFriendBalances(),
  });

  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener(DATA_CHANGE_EVENT, handler);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handler);
  }, [refetch]);

  return { balances, loading: isLoading, error: error as Error | null, refetch };
}

export function useRealTimeGroupBalances() {
  const { data: balances = [], isLoading, error, refetch } = useQuery({
    queryKey: ['balances', 'groups'],
    queryFn: () => balanceService.getGroupBalances(),
  });

  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener(DATA_CHANGE_EVENT, handler);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handler);
  }, [refetch]);

  return { balances, loading: isLoading, error: error as Error | null, refetch };
}

export function useRealTimeExpenses(groupId?: string) {
  const { data: expenses = [], isLoading, error, refetch } = useQuery({
    queryKey: groupId ? ['expenses', 'group', groupId] : ['expenses'],
    queryFn: () =>
      groupId ? expenseService.getGroupExpenses(groupId) : expenseService.getMyExpenses(),
  });

  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener(DATA_CHANGE_EVENT, handler);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handler);
  }, [refetch]);

  return { expenses, loading: isLoading, error: error as Error | null, refetch };
}
