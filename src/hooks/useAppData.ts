import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DATA_CHANGE_EVENT } from '@/lib/localDb';
import { groupService } from '@/services/api/groups';
import { expenseService } from '@/services/api/expenses';
import { balanceService } from '@/services/api/balances';
import { activityService } from '@/services/api/activity';

export const queryKeys = {
  groups: ['groups'] as const,
  expenses: ['expenses'] as const,
  groupExpenses: (id: string) => ['expenses', 'group', id] as const,
  overallBalance: ['balances', 'overall'] as const,
  friendBalances: ['balances', 'friends'] as const,
  groupBalances: ['balances', 'groups'] as const,
  activity: ['activity'] as const,
};

const STALE_TIME = 30_000;

export function useGroups() {
  return useQuery({
    queryKey: queryKeys.groups,
    queryFn: () => groupService.getMyGroups(),
    staleTime: STALE_TIME,
  });
}

export function useExpenses() {
  return useQuery({
    queryKey: queryKeys.expenses,
    queryFn: () => expenseService.getMyExpenses(),
    staleTime: STALE_TIME,
  });
}

export function useGroupExpenses(groupId: string) {
  return useQuery({
    queryKey: queryKeys.groupExpenses(groupId),
    queryFn: () => expenseService.getGroupExpenses(groupId),
    enabled: !!groupId,
    staleTime: STALE_TIME,
  });
}

export function useOverallBalance() {
  return useQuery({
    queryKey: queryKeys.overallBalance,
    queryFn: () => balanceService.getOverallBalance(),
    staleTime: STALE_TIME,
  });
}

export function useFriendBalances() {
  return useQuery({
    queryKey: queryKeys.friendBalances,
    queryFn: () => balanceService.getFriendBalances(),
    staleTime: STALE_TIME,
  });
}

export function useGroupBalances() {
  return useQuery({
    queryKey: queryKeys.groupBalances,
    queryFn: () => balanceService.getGroupBalances(),
    staleTime: STALE_TIME,
  });
}

export function useActivity(limit = 50) {
  return useQuery({
    queryKey: queryKeys.activity,
    queryFn: () => activityService.getAllVisibleActivity(limit),
    staleTime: STALE_TIME,
  });
}

export function useRealtimeSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidate = () => {
      queryClient.invalidateQueries();
    };
    window.addEventListener(DATA_CHANGE_EVENT, invalidate);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, invalidate);
  }, [queryClient]);
}
