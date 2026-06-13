import { User, Bell, Shield, CreditCard, HelpCircle, LogOut, ChevronRight, Moon, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const settingSections = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Edit Profile', description: 'Update your personal information', action: 'arrow' },
        { icon: Bell, label: 'Notifications', description: 'Manage push and email notifications', action: 'arrow' },
        { icon: Shield, label: 'Privacy & Security', description: 'Password, 2FA, and privacy settings', action: 'arrow' },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { icon: Moon, label: 'Dark Mode', description: 'Toggle dark theme', action: 'toggle' },
        { icon: Globe, label: 'Currency', description: 'INR - Indian Rupee', action: 'arrow' },
      ],
    },
    {
      title: 'Payments',
      items: [
        { icon: CreditCard, label: 'Payment Methods', description: 'Add or manage payment methods', action: 'arrow' },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help & Support', description: 'FAQs, contact support', action: 'arrow' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <div className="expense-card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground text-2xl font-bold">
            {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">
              {user?.user_metadata?.full_name || 'User'}
            </h3>
            <p className="text-muted-foreground">{user?.email}</p>
          </div>
          <Button variant="outline" size="sm">
            Edit
          </Button>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingSections.map((section, sectionIndex) => (
          <div key={section.title} className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">
              {section.title}
            </h3>
            <div className="expense-card divide-y divide-border">
              {section.items.map((item, index) => (
                <div
                  key={item.label}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0 cursor-pointer hover:bg-secondary/50 -mx-4 px-4 transition-colors animate-fade-in"
                  style={{ animationDelay: `${(sectionIndex * 3 + index) * 30}ms` }}
                >
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{item.label}</p>
                    <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                  </div>
                  {item.action === 'toggle' ? (
                    <Switch
                      checked={theme === 'dark'}
                      onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sign Out */}
      <Button
        variant="outline"
        className="w-full h-12 text-destructive border-destructive/30 hover:bg-destructive/5"
        onClick={handleSignOut}
      >
        <LogOut className="h-5 w-5 mr-2" />
        Sign Out
      </Button>

      {/* App Info */}
      <div className="text-center text-sm text-muted-foreground">
        <p>Splitwise Clone v2.1.0</p>
      </div>
    </div>
  );
}
