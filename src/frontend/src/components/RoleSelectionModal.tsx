import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useSetUserRole } from '../hooks/useQueries';
import { Briefcase, Code } from 'lucide-react';
import { toast } from 'sonner';
import { UserRole } from '../backend';

export default function RoleSelectionModal() {
  const [selectedRole, setSelectedRole] = useState<'client' | 'freelancer' | null>(null);
  const setUserRole = useSetUserRole();

  const handleSubmit = async () => {
    if (!selectedRole) return;

    try {
      await setUserRole.mutateAsync(UserRole[selectedRole]);
      toast.success('Role selected successfully!');
    } catch (error) {
      console.error('Error setting role:', error);
      toast.error('Failed to set role. Please try again.');
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[500px]" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl">Welcome to FreelanceHub!</DialogTitle>
          <DialogDescription className="text-base">
            Please select your role to get started. You can choose to be a client who posts projects or a freelancer who bids on them.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <button
            onClick={() => setSelectedRole('client')}
            className={`p-6 rounded-lg border-2 transition-all hover:shadow-md ${
              selectedRole === 'client'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className="flex flex-col items-center gap-3">
              <div className={`p-3 rounded-full ${selectedRole === 'client' ? 'bg-primary/10' : 'bg-muted'}`}>
                <Briefcase className={`h-8 w-8 ${selectedRole === 'client' ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <h3 className="font-semibold text-lg">Client</h3>
              <p className="text-sm text-muted-foreground text-center">
                Post projects and hire talented freelancers
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedRole('freelancer')}
            className={`p-6 rounded-lg border-2 transition-all hover:shadow-md ${
              selectedRole === 'freelancer'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className="flex flex-col items-center gap-3">
              <div className={`p-3 rounded-full ${selectedRole === 'freelancer' ? 'bg-primary/10' : 'bg-muted'}`}>
                <Code className={`h-8 w-8 ${selectedRole === 'freelancer' ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <h3 className="font-semibold text-lg">Freelancer</h3>
              <p className="text-sm text-muted-foreground text-center">
                Find projects and showcase your skills
              </p>
            </div>
          </button>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!selectedRole || setUserRole.isPending}
          className="w-full mt-6"
          size="lg"
        >
          {setUserRole.isPending ? 'Setting role...' : 'Continue'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
