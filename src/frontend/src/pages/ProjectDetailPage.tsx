import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetAllProjects, useGetBidsByProject, useGetUserRole, useSubmitBid } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, DollarSign, User, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ProjectDetailPage() {
  const { id } = useParams({ from: '/projects/$id' });
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetUserRole();
  const { data: projects = [] } = useGetAllProjects();
  const { data: bids = [] } = useGetBidsByProject(BigInt(id));
  const submitBid = useSubmitBid();
  const navigate = useNavigate();

  const [bidAmount, setBidAmount] = useState('');
  const [deliveryTimeline, setDeliveryTimeline] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  const project = projects.find(p => p.id.toString() === id);

  if (!project) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-muted-foreground">Project not found</p>
              <Button onClick={() => navigate({ to: '/projects' })} className="mt-4">
                Back to Projects
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwner = identity && project.owner.toString() === identity.getPrincipal().toString();
  const isFreelancer = userRole === 'freelancer';
  const hasAlreadyBid = identity && bids.some(b => b.freelancer.toString() === identity.getPrincipal().toString());

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount || !deliveryTimeline || !coverLetter) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await submitBid.mutateAsync({
        projectId: project.id,
        amount: BigInt(bidAmount),
        deliveryTimeline,
        coverLetter,
      });
      toast.success('Bid submitted successfully!');
      setBidAmount('');
      setDeliveryTimeline('');
      setCoverLetter('');
    } catch (error: any) {
      console.error('Error submitting bid:', error);
      toast.error(error.message || 'Failed to submit bid');
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl mb-2">{project.title}</CardTitle>
                  <Badge variant="outline">Open</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{project.description}</p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {project.requiredSkills.map((skill: string) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Budget</p>
                    <p className="font-medium">
                      {Number(project.budgetRange[0])} - {Number(project.budgetRange[1])} ICP
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Deadline</p>
                    <p className="font-medium">
                      {new Date(Number(project.deadline) / 1000000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Bids</p>
                    <p className="font-medium">{bids.length}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bids Section (for project owner) */}
          {isOwner && (
            <Card>
              <CardHeader>
                <CardTitle>Bids ({bids.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {bids.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No bids yet</p>
                ) : (
                  <div className="space-y-4">
                    {bids.map((bid, index) => (
                      <div key={index} className="p-4 rounded-lg border">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium text-sm">
                              {bid.freelancer.toString().slice(0, 8)}...
                            </span>
                          </div>
                          <Badge variant="secondary">{Number(bid.amount)} ICP</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {bid.deliveryTimeline}
                        </p>
                        <p className="text-sm">{bid.coverLetter}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Submit Bid Form (for freelancers) */}
          {isFreelancer && !isOwner && !hasAlreadyBid && identity && (
            <Card>
              <CardHeader>
                <CardTitle>Submit a Bid</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitBid} className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Bid Amount (ICP)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter your bid"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="timeline">Delivery Timeline</Label>
                    <Input
                      id="timeline"
                      placeholder="e.g., 2 weeks"
                      value={deliveryTimeline}
                      onChange={(e) => setDeliveryTimeline(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cover">Cover Letter</Label>
                    <Textarea
                      id="cover"
                      placeholder="Explain why you're the best fit..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      rows={6}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={submitBid.isPending}>
                    {submitBid.isPending ? 'Submitting...' : 'Submit Bid'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {hasAlreadyBid && (
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="pt-6">
                <p className="text-sm text-center">You have already submitted a bid for this project</p>
              </CardContent>
            </Card>
          )}

          {!identity && (
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="pt-6">
                <p className="text-sm text-center mb-4">Login to submit a bid</p>
                <Button className="w-full" onClick={() => navigate({ to: '/' })}>
                  Login
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
