import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetUserProfile, useSaveCallerUserProfile, useGetUserRole } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, User } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { userId } = useParams({ strict: false });
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetUserRole();
  const navigate = useNavigate();

  const isViewingOwnProfile = !userId;
  const { data: ownProfile, isLoading: ownLoading } = useGetCallerUserProfile();
  const { data: viewedProfile, isLoading: viewLoading } = useGetUserProfile(userId || '');
  const saveProfile = useSaveCallerUserProfile();

  const profile = isViewingOwnProfile ? ownProfile : viewedProfile;
  const isLoading = isViewingOwnProfile ? ownLoading : viewLoading;

  const [isEditing, setIsEditing] = useState(false);
  const [summary, setSummary] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [portfolio, setPortfolio] = useState<string[]>([]);
  const [portfolioInput, setPortfolioInput] = useState('');
  const [pastProjects, setPastProjects] = useState<string[]>([]);
  const [pastProjectInput, setPastProjectInput] = useState('');

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    }
  }, [identity, navigate]);

  useEffect(() => {
    if (profile) {
      setSummary(profile.summary);
      setHourlyRate(profile.hourlyRate.toString());
      setSkills(profile.skills);
      setPortfolio(profile.portfolio);
      setPastProjects(profile.pastProjects);
    }
  }, [profile]);

  if (!identity) {
    return null;
  }

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleAddPortfolio = () => {
    if (portfolioInput.trim() && !portfolio.includes(portfolioInput.trim())) {
      setPortfolio([...portfolio, portfolioInput.trim()]);
      setPortfolioInput('');
    }
  };

  const handleAddPastProject = () => {
    if (pastProjectInput.trim() && !pastProjects.includes(pastProjectInput.trim())) {
      setPastProjects([...pastProjects, pastProjectInput.trim()]);
      setPastProjectInput('');
    }
  };

  const handleSave = async () => {
    try {
      await saveProfile.mutateAsync({
        summary,
        hourlyRate: BigInt(hourlyRate || 0),
        skills,
        portfolio,
        pastProjects,
      });
      toast.success('Profile saved successfully!');
      setIsEditing(false);
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast.error(error.message || 'Failed to save profile');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12 text-muted-foreground">Loading profile...</div>
      </div>
    );
  }

  const canEdit = isViewingOwnProfile && userRole === 'freelancer';

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">
            {isViewingOwnProfile ? 'Your Profile' : 'Freelancer Profile'}
          </h1>
          {canEdit && !isEditing && (
            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
          )}
        </div>

        {!profile && canEdit ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">You haven't set up your profile yet</p>
                <Button onClick={() => setIsEditing(true)}>Create Profile</Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
                    <AvatarFallback>
                      <User className="h-10 w-10" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-1">
                      {userId ? `${userId.slice(0, 8)}...` : 'Your Profile'}
                    </CardTitle>
                    {profile && (
                      <p className="text-muted-foreground">
                        {Number(profile.hourlyRate)} ICP/hour
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>

            {isEditing ? (
              <Card>
                <CardHeader>
                  <CardTitle>Edit Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="summary">Summary</Label>
                    <Textarea
                      id="summary"
                      placeholder="Tell clients about yourself..."
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="rate">Hourly Rate (ICP)</Label>
                    <Input
                      id="rate"
                      type="number"
                      placeholder="50"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="skills">Skills</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        id="skills"
                        placeholder="e.g., React"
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
                              onClick={() => setSkills(skills.filter(s => s !== skill))}
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="portfolio">Portfolio Links</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        id="portfolio"
                        placeholder="https://..."
                        value={portfolioInput}
                        onChange={(e) => setPortfolioInput(e.target.value)}
                      />
                      <Button type="button" onClick={handleAddPortfolio} variant="outline">
                        Add
                      </Button>
                    </div>
                    {portfolio.length > 0 && (
                      <div className="space-y-2">
                        {portfolio.map((link, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <a href={link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex-1 truncate">
                              {link}
                            </a>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setPortfolio(portfolio.filter((_, idx) => idx !== i))}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="projects">Past Projects</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        id="projects"
                        placeholder="Project description"
                        value={pastProjectInput}
                        onChange={(e) => setPastProjectInput(e.target.value)}
                      />
                      <Button type="button" onClick={handleAddPastProject} variant="outline">
                        Add
                      </Button>
                    </div>
                    {pastProjects.length > 0 && (
                      <div className="space-y-2">
                        {pastProjects.map((proj, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <p className="text-sm flex-1">{proj}</p>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setPastProjects(pastProjects.filter((_, idx) => idx !== i))}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button onClick={handleSave} disabled={saveProfile.isPending} className="flex-1">
                      {saveProfile.isPending ? 'Saving...' : 'Save Profile'}
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : profile ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>About</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {profile.summary || 'No summary provided'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profile.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <Badge key={skill} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No skills listed</p>
                    )}
                  </CardContent>
                </Card>

                {profile.portfolio.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Portfolio</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {profile.portfolio.map((link, i) => (
                          <a
                            key={i}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-primary hover:underline truncate"
                          >
                            {link}
                          </a>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {profile.pastProjects.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Past Projects</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {profile.pastProjects.map((proj, i) => (
                          <li key={i} className="text-muted-foreground">
                            • {proj}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="py-12">
                  <p className="text-center text-muted-foreground">Profile not found</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
