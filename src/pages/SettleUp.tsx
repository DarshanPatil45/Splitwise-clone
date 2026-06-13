import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, DollarSign } from 'lucide-react';
import { mockBalances } from '@/data/mockdata';
import { useToast } from '@/hooks/use-toast';

const SettleUp = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedFriend, setSelectedFriend] = useState('');
  const [amount, setAmount] = useState('');

  const handleSettleUp = () => {
    if (!selectedFriend || !amount) {
      toast({
        title: 'Error',
        description: 'Please select a friend and enter an amount',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Settlement Recorded',
      description: `Settled ₹${amount} with ${selectedFriend}`,
    });

    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Settle Up</CardTitle>
            <p className="text-muted-foreground">Record a payment to settle balances</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="friend">Select Friend</Label>
              <Select value={selectedFriend} onValueChange={setSelectedFriend}>
                <SelectTrigger id="friend">
                  <SelectValue placeholder="Choose a friend" />
                </SelectTrigger>
                <SelectContent>
                  {mockBalances.map((balance) => (
                    <SelectItem key={balance.id} value={balance.name}>
                      {balance.name} (₹{Math.abs(balance.amount).toFixed(2)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button onClick={handleSettleUp} className="w-full">
              Settle Up
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SettleUp;