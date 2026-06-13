import { useState, useEffect } from 'react';
import { expenseServiceEnhanced, SplitType, SplitParticipant } from '@/services/api/expenses.enhanced';
import { groupService } from '@/services/api/groups';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avtar';
import { Calendar } from '@/components/ui/calendor';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toast } from '@/hooks/use-toast';
import { CalendarIcon, Loader2, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface AddExpenseFormProps {
  groupId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Rent',
  'Healthcare',
  'Travel',
  'Other',
];

export function AddExpenseForm({ groupId, onSuccess, onCancel }: AddExpenseFormProps) {
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [participants, setParticipants] = useState<SplitParticipant[]>([]);
  const [availableMembers, setAvailableMembers] = useState<any[]>([]);

  useEffect(() => {
    loadGroupMembers();
  }, [groupId]);

  const loadGroupMembers = async () => {
    if (!groupId) return;

    try {
      const members = await groupService.getGroupMembers(groupId);
      setAvailableMembers(members);
      
      // Auto-add all members as participants
      const initialParticipants: SplitParticipant[] = members.map((m: any) => ({
        userId: m.user.id,
        userName: m.user.full_name,
        userAvatar: m.user.avatar_url,
        amount: 0,
        percentage: 0,
        shares: 1,
      }));
      setParticipants(initialParticipants);
    } catch (error) {
      console.error('Error loading members:', error);
    }
  };

  const addParticipant = (memberId: string) => {
    const member = availableMembers.find((m: any) => m.user.id === memberId);
    if (!member) return;

    const exists = participants.find(p => p.userId === memberId);
    if (exists) {
      toast({
        title: 'Already added',
        description: 'This person is already in the split',
        variant: 'destructive',
      });
      return;
    }

    setParticipants([
      ...participants,
      {
        userId: member.user.id,
        userName: member.user.full_name,
        userAvatar: member.user.avatar_url,
        amount: 0,
        percentage: 0,
        shares: 1,
      },
    ]);
  };

  const removeParticipant = (userId: string) => {
    setParticipants(participants.filter(p => p.userId !== userId));
  };

  const updateParticipant = (userId: string, field: keyof SplitParticipant, value: any) => {
    setParticipants(
      participants.map(p =>
        p.userId === userId ? { ...p, [field]: value } : p
      )
    );
  };

  const calculatePreview = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0 || participants.length === 0) return [];

    try {
      return expenseServiceEnhanced.calculateSplits(amt, splitType, participants);
    } catch (error) {
      return [];
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid amount greater than 0',
        variant: 'destructive',
      });
      return;
    }

    if (!description.trim()) {
      toast({
        title: 'Missing Description',
        description: 'Please enter a description',
        variant: 'destructive',
      });
      return;
    }

    if (participants.length === 0) {
      toast({
        title: 'No Participants',
        description: 'Please add at least one participant',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);

      await expenseServiceEnhanced.createExpense({
        description: description.trim(),
        amount: amt,
        category,
        groupId,
        notes: notes.trim() || undefined,
        expenseDate: date,
        splitType,
        participants,
      });

      toast({
        title: 'Success',
        description: 'Expense added successfully',
      });

      onSuccess?.();
    } catch (error: any) {
      console.error('Error creating expense:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create expense',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const preview = calculatePreview();
  const totalAmount = parseFloat(amount) || 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Input
              id="description"
              placeholder="What was this expense for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Split Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Split Between</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={splitType} onValueChange={(v) => setSplitType(v as SplitType)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="equal">Equal</TabsTrigger>
              <TabsTrigger value="exact">Exact</TabsTrigger>
              <TabsTrigger value="percentage">%</TabsTrigger>
              <TabsTrigger value="shares">Shares</TabsTrigger>
            </TabsList>

            {/* Equal Split */}
            <TabsContent value="equal" className="space-y-3">
              <p className="text-sm text-gray-600">
                Split equally among all participants
              </p>
              {participants.map((participant) => {
                const splitAmount = totalAmount / participants.length;
                return (
                  <div
                    key={participant.userId}
                    className="flex items-center justify-between p-3 border rounded"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={participant.userAvatar} />
                        <AvatarFallback>
                          {participant.userName?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{participant.userName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">
                        ₹{splitAmount.toFixed(2)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeParticipant(participant.userId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </TabsContent>

            {/* Exact Amounts */}
            <TabsContent value="exact" className="space-y-3">
              <p className="text-sm text-gray-600">
                Enter exact amount for each person
              </p>
              {participants.map((participant) => (
                <div
                  key={participant.userId}
                  className="flex items-center justify-between p-3 border rounded"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={participant.userAvatar} />
                      <AvatarFallback>
                        {participant.userName?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{participant.userName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={participant.amount || ''}
                      onChange={(e) =>
                        updateParticipant(
                          participant.userId,
                          'amount',
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-24"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeParticipant(participant.userId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="text-sm text-right">
                Total: ₹{participants.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2)} / ₹{totalAmount.toFixed(2)}
              </div>
            </TabsContent>

            {/* Percentage */}
            <TabsContent value="percentage" className="space-y-3">
              <p className="text-sm text-gray-600">
                Enter percentage for each person (must add up to 100%)
              </p>
              {participants.map((participant) => (
                <div
                  key={participant.userId}
                  className="flex items-center justify-between p-3 border rounded"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={participant.userAvatar} />
                      <AvatarFallback>
                        {participant.userName?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{participant.userName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="0"
                      value={participant.percentage || ''}
                      onChange={(e) =>
                        updateParticipant(
                          participant.userId,
                          'percentage',
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-20"
                    />
                    <span className="text-sm">%</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeParticipant(participant.userId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="text-sm text-right">
                Total: {participants.reduce((sum, p) => sum + (p.percentage || 0), 0).toFixed(1)}%
              </div>
            </TabsContent>

            {/* Shares */}
            <TabsContent value="shares" className="space-y-3">
              <p className="text-sm text-gray-600">
                Enter number of shares for each person
              </p>
              {participants.map((participant) => (
                <div
                  key={participant.userId}
                  className="flex items-center justify-between p-3 border rounded"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={participant.userAvatar} />
                      <AvatarFallback>
                        {participant.userName?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{participant.userName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="1"
                      placeholder="1"
                      value={participant.shares || ''}
                      onChange={(e) =>
                        updateParticipant(
                          participant.userId,
                          'shares',
                          parseInt(e.target.value) || 1
                        )
                      }
                      className="w-20"
                    />
                    <span className="text-sm">shares</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeParticipant(participant.userId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Preview */}
      {preview.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {preview.map((split) => {
                const participant = participants.find(p => p.userId === split.userId);
                return (
                  <div
                    key={split.userId}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm">{participant?.userName}</span>
                    <span className="font-semibold">₹{split.amount.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Expense
        </Button>
      </div>
    </form>
  );
}