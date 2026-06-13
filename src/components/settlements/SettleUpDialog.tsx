import { useState } from 'react';
import { settlementService } from '@/services/api/settlements';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avtar';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface SettleUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  person: {
    id: string;
    full_name: string;
    avatar_url: string;
    balance?: number;
  };
  balance: number;
  groupId?: string;
  onSuccess?: () => void;
}

export function SettleUpDialog({
  open,
  onOpenChange,
  person,
  balance,
  groupId,
  onSuccess,
}: SettleUpDialogProps) {
  const [amount, setAmount] = useState(Math.abs(balance).toFixed(2));
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [settleType, setSettleType] = useState<'full' | 'partial'>('full');

  const maxAmount = Math.abs(balance);
  const isOwed = balance > 0; // If positive, they owe you

  const handleSettle = async () => {
    const settlementAmount = parseFloat(amount);
    
    if (isNaN(settlementAmount) || settlementAmount <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid amount greater than 0',
        variant: 'destructive',
      });
      return;
    }

    if (settlementAmount > maxAmount) {
      toast({
        title: 'Invalid Amount',
        description: `Amount cannot exceed ${maxAmount.toFixed(2)}`,
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);

      if (groupId) {
        await settlementService.settleUpInGroup(
          person.id,
          groupId,
          settlementAmount,
          notes || undefined
        );
      } else if (settleType === 'full') {
        await settlementService.settleUpFull(
          person.id,
          settlementAmount,
          notes || undefined
        );
      } else {
        await settlementService.settleUpPartial(
          person.id,
          settlementAmount,
          notes || undefined
        );
      }

      toast({
        title: 'Success',
        description: `Settlement of ₹${settlementAmount.toFixed(2)} recorded`,
      });

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Error settling up:', error);
      toast({
        title: 'Error',
        description: 'Failed to record settlement',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSettleFull = () => {
    setSettleType('full');
    setAmount(maxAmount.toFixed(2));
  };

  const handleSettlePartial = () => {
    setSettleType('partial');
    setAmount('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Settle Up</DialogTitle>
          <DialogDescription>
            Record a payment {isOwed ? 'from' : 'to'} {person.full_name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Person Info */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <Avatar>
              <AvatarImage src={person.avatar_url} />
              <AvatarFallback>{person.full_name?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{person.full_name}</p>
              <p className={`text-sm ${isOwed ? 'text-green-600' : 'text-red-600'}`}>
                {isOwed
                  ? `owes you ₹${maxAmount.toFixed(2)}`
                  : `you owe ₹${maxAmount.toFixed(2)}`}
              </p>
            </div>
          </div>

          {/* Settlement Type */}
          <div className="space-y-3">
            <Label>Settlement Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant={settleType === 'full' ? 'default' : 'outline'}
                className="w-full"
                onClick={handleSettleFull}
              >
                Settle Full Amount
              </Button>
              <Button
                type="button"
                variant={settleType === 'partial' ? 'default' : 'outline'}
                className="w-full"
                onClick={handleSettlePartial}
              >
                Partial Settlement
              </Button>
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              max={maxAmount}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              disabled={settleType === 'full'}
            />
            {settleType === 'partial' && (
              <p className="text-xs text-gray-500">
                Maximum: ₹{maxAmount.toFixed(2)}
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a note about this payment..."
              rows={3}
            />
          </div>

          {/* Summary */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex justify-between items-center">
              <span className="font-medium">Recording payment:</span>
              <span className="text-lg font-bold text-blue-600">
                ₹{parseFloat(amount || '0').toFixed(2)}
              </span>
            </div>
            {parseFloat(amount || '0') < maxAmount && (
              <p className="text-sm text-gray-600 mt-2">
                Remaining balance: ₹{(maxAmount - parseFloat(amount || '0')).toFixed(2)}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button onClick={handleSettle} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Record Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}