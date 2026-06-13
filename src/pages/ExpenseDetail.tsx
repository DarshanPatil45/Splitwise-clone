import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Users, DollarSign } from 'lucide-react';
import { mockExpenses } from '@/data/mockdata';

const ExpenseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const expense = mockExpenses.find(e => e.id === id);

  if (!expense) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Expense not found</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            <CardTitle className="text-2xl">{expense.description}</CardTitle>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{new Date(expense.date).toLocaleDateString()}</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground">Amount</span>
              </div>
              <span className="text-2xl font-bold">₹{expense.amount.toFixed(2)}</span>
            </div>

            {expense.groupName && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span className="text-muted-foreground">Group</span>
                </div>
                <Badge variant="secondary">{expense.groupName}</Badge>
              </div>
            )}

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Paid by</h3>
              <p className="text-muted-foreground">{expense.paidBy}</p>
            </div>

            {expense.category && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Category</h3>
                <Badge>{expense.category}</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExpenseDetail;