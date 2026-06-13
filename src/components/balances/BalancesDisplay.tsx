import { useEffect, useState } from 'react';
import { balanceService, Balance, GroupBalance, OverallBalance } from '@/services/api/balances';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avtar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { SettleUpDialog } from '@/components/settlements/SettleUpDialog';

export function BalancesDisplay() {
  const [overallBalance, setOverallBalance] = useState<OverallBalance | null>(null);
  const [friendBalances, setFriendBalances] = useState<Balance[]>([]);
  const [groupBalances, setGroupBalances] = useState<GroupBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState<Balance | null>(null);
  const [settleUpOpen, setSettleUpOpen] = useState(false);

  useEffect(() => {
    loadBalances();
  }, []);

  const loadBalances = async () => {
    try {
      setLoading(true);
      const [overall, friends, groups] = await Promise.all([
        balanceService.getOverallBalance(),
        balanceService.getFriendBalances(),
        balanceService.getGroupBalances(),
      ]);

      setOverallBalance(overall);
      setFriendBalances(friends);
      setGroupBalances(groups);
    } catch (error) {
      console.error('Error loading balances:', error);
      toast({
        title: 'Error',
        description: 'Failed to load balances',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${Math.abs(amount).toFixed(2)}`;
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading balances...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Overall Balance Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="text-2xl">Overall Balance</CardTitle>
          <CardDescription>Your total balance across all expenses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <TrendingUp className="h-5 w-5" />
                <span className="font-semibold">You Are Owed</span>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(overallBalance?.totalOwed || 0)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-red-600 mb-2">
                <TrendingDown className="h-5 w-5" />
                <span className="font-semibold">You Owe</span>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(overallBalance?.totalOwe || 0)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5" />
                <span className="font-semibold">Net Balance</span>
              </div>
              <p className={`text-3xl font-bold ${(overallBalance?.netBalance || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {(overallBalance?.netBalance || 0) >= 0 ? '+' : '-'}{formatCurrency(overallBalance?.netBalance || 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Balances */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="friends" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="friends">By Friend</TabsTrigger>
              <TabsTrigger value="groups">By Group</TabsTrigger>
            </TabsList>

            {/* Friend-wise Balances */}
            <TabsContent value="friends" className="space-y-4">
              {friendBalances.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No outstanding balances with friends
                </div>
              ) : (
                <div className="space-y-3">
                  {friendBalances.map((balance) => (
                    <div
                      key={balance.userId}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={balance.userAvatar} />
                          <AvatarFallback>
                            {balance.userName?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{balance.userName}</p>
                          <p className={`text-sm ${balance.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {balance.amount > 0
                              ? `owes you ${formatCurrency(balance.amount)}`
                              : `you owe ${formatCurrency(balance.amount)}`}
                          </p>
                        </div>
                      </div>
                      {balance.amount < 0 && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedPerson(balance);
                            setSettleUpOpen(true);
                          }}
                        >
                          <DollarSign className="h-4 w-4 mr-1" />
                          Settle Up
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Group-wise Balances */}
            <TabsContent value="groups" className="space-y-4">
              {groupBalances.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No outstanding balances in groups
                </div>
              ) : (
                <div className="space-y-6">
                  {groupBalances.map((group) => (
                    <div key={group.groupId} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{group.groupName}</h3>
                        <div className="text-sm text-gray-600">
                          <span className="text-green-600">+{formatCurrency(group.totalOwed)}</span>
                          {' / '}
                          <span className="text-red-600">-{formatCurrency(group.totalOwe)}</span>
                        </div>
                      </div>
                      <div className="space-y-2 pl-4">
                        {group.balances.map((balance) => (
                          <div
                            key={balance.userId}
                            className="flex items-center justify-between p-3 border rounded hover:bg-gray-50"
                          >
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={balance.userAvatar} />
                                <AvatarFallback className="text-xs">
                                  {balance.userName?.[0] || 'U'}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{balance.userName}</p>
                                <p className={`text-xs ${balance.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {balance.amount > 0
                                    ? `owes you ${formatCurrency(balance.amount)}`
                                    : `you owe ${formatCurrency(balance.amount)}`}
                                </p>
                              </div>
                            </div>
                            {balance.amount < 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedPerson(balance);
                                  setSettleUpOpen(true);
                                }}
                              >
                                Settle
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Settle Up Dialog */}
      {selectedPerson && (
        <SettleUpDialog
          open={settleUpOpen}
          onOpenChange={setSettleUpOpen}
          person={{
            id: selectedPerson.userId,
            full_name: selectedPerson.userName,
            avatar_url: selectedPerson.userAvatar,
            balance: selectedPerson.amount,
          }}
          balance={selectedPerson.amount}
          onSuccess={() => {
            loadBalances();
            setSettleUpOpen(false);
          }}
        />
      )}
    </div>
  );
}