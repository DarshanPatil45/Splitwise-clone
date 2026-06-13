-- Activity Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN (
    'expense_created',
    'expense_updated',
    'expense_deleted',
    'settlement_created',
    'friend_added',
    'friend_removed',
    'group_created',
    'group_updated',
    'group_member_added',
    'group_member_removed'
  )),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('expense', 'settlement', 'friend', 'group', 'group_member')),
  entity_id UUID,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_group_id ON activity_logs(group_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

-- Enable Row Level Security
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for activity_logs
CREATE POLICY "Users can view their own activity logs"
  ON activity_logs
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view activity logs for groups they belong to"
  ON activity_logs
  FOR SELECT
  USING (
    group_id IN (
      SELECT group_id FROM group_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own activity logs"
  ON activity_logs
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Function to automatically log expense activities
CREATE OR REPLACE FUNCTION log_expense_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      NEW.paid_by,
      'expense_created',
      'expense',
      NEW.id,
      NEW.group_id,
      jsonb_build_object(
        'description', NEW.description,
        'amount', NEW.amount,
        'category', NEW.category
      )
    );
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      NEW.paid_by,
      'expense_updated',
      'expense',
      NEW.id,
      NEW.group_id,
      jsonb_build_object(
        'description', NEW.description,
        'amount', NEW.amount,
        'category', NEW.category,
        'old_amount', OLD.amount
      )
    );
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      OLD.paid_by,
      'expense_deleted',
      'expense',
      OLD.id,
      OLD.group_id,
      jsonb_build_object(
        'description', OLD.description,
        'amount', OLD.amount
      )
    );
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for expense activities
DROP TRIGGER IF EXISTS expense_activity_trigger ON expenses;
CREATE TRIGGER expense_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION log_expense_activity();

-- Function to log settlement activities
CREATE OR REPLACE FUNCTION log_settlement_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, metadata)
    VALUES (
      NEW.paid_by,
      'settlement_created',
      'settlement',
      NEW.id,
      jsonb_build_object(
        'amount', NEW.amount,
        'paid_to', NEW.paid_to,
        'notes', NEW.notes
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for settlement activities
DROP TRIGGER IF EXISTS settlement_activity_trigger ON settlements;
CREATE TRIGGER settlement_activity_trigger
  AFTER INSERT ON settlements
  FOR EACH ROW
  EXECUTE FUNCTION log_settlement_activity();

-- Function to log group activities
CREATE OR REPLACE FUNCTION log_group_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      NEW.created_by,
      'group_created',
      'group',
      NEW.id,
      NEW.id,
      jsonb_build_object(
        'name', NEW.name,
        'description', NEW.description
      )
    );
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      NEW.created_by,
      'group_updated',
      'group',
      NEW.id,
      NEW.id,
      jsonb_build_object(
        'name', NEW.name,
        'old_name', OLD.name
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for group activities
DROP TRIGGER IF EXISTS group_activity_trigger ON groups;
CREATE TRIGGER group_activity_trigger
  AFTER INSERT OR UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION log_group_activity();

-- Function to log group member activities
CREATE OR REPLACE FUNCTION log_group_member_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      NEW.user_id,
      'group_member_added',
      'group_member',
      NEW.id,
      NEW.group_id,
      jsonb_build_object(
        'user_id', NEW.user_id
      )
    );
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO activity_logs (user_id, action_type, entity_type, entity_id, group_id, metadata)
    VALUES (
      OLD.user_id,
      'group_member_removed',
      'group_member',
      OLD.id,
      OLD.group_id,
      jsonb_build_object(
        'user_id', OLD.user_id
      )
    );
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for group member activities
DROP TRIGGER IF EXISTS group_member_activity_trigger ON group_members;
CREATE TRIGGER group_member_activity_trigger
  AFTER INSERT OR DELETE ON group_members
  FOR EACH ROW
  EXECUTE FUNCTION log_group_member_activity();

-- Enable realtime for activity_logs
ALTER PUBLICATION supabase_realtime ADD TABLE activity_logs;

COMMENT ON TABLE activity_logs IS 'Tracks all user activities for audit and activity feed';
COMMENT ON COLUMN activity_logs.action_type IS 'Type of action performed';
COMMENT ON COLUMN activity_logs.entity_type IS 'Type of entity affected';
COMMENT ON COLUMN activity_logs.entity_id IS 'ID of the affected entity';
COMMENT ON COLUMN activity_logs.metadata IS 'Additional context about the activity';