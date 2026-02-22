import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserRole, useCreateProject } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { toast } from 'sonner';

export default function CreateProjectPage() {
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetUserRole();
  const createProject = useCreateProject();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    } else if (userRole && userRole !== 'client') {
      navigate({ to: '/dashboard/freelancer' });
      toast.error('Only clients can post projects');
    }
  }, [identity, userRole, navigate]);

  if (!identity || !userRole) {
    return null;
  }

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (skills.length === 0) {
      toast.error('Please add at least one required skill');
      return;
    }

    if (Number(minBudget) >= Number(maxBudget)) {
      toast.error('Maximum budget must be greater than minimum budget');
      return;
    }

    try {
      const deadlineDate = new Date(deadline);
      const deadlineNano = BigInt(deadlineDate.getTime()) * BigInt(1000000);

      await createProject.mutateAsync({
        title,
        description,
        budgetRange: [BigInt(minBudget), BigInt(maxBudget)],
        requiredSkills: skills,
        deadline: deadlineNano,
      });

      toast.success('Project created successfully!');
      navigate({ to: '/dashboard/client' });
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast.error(error.message || 'Failed to create project');
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Post a New Project</h1>
          <p className="text-muted-foreground">Fill in the details to find the perfect freelancer</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title">Project Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Build a responsive website"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your project in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={8}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minBudget">Minimum Budget (ICP) *</Label>
                  <Input
                    id="minBudget"
                    type="number"
                    placeholder="100"
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="maxBudget">Maximum Budget (ICP) *</Label>
                  <Input
                    id="maxBudget"
                    type="number"
                    placeholder="500"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="deadline">Deadline *</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div>
                <Label htmlFor="skills">Required Skills *</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    id="skills"
                    placeholder="e.g., React, TypeScript"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddSkill} variant="outline">
                    Add
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="gap-1">
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={createProject.isPending} className="flex-1">
                  {createProject.isPending ? 'Creating...' : 'Post Project'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: '/dashboard/client' })}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
