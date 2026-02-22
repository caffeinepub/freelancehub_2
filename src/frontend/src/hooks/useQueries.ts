import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Project, Bid, Message, Review, FreelancerProfile, UserRole } from '../backend';
import { Principal } from '@dfinity/principal';

// User Role Queries
export function useGetUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery<UserRole | null>({
    queryKey: ['userRole'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserRole();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useSetUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (role: UserRole) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setUserRole(role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRole'] });
    },
  });
}

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<FreelancerProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetUserProfile(userId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<FreelancerProfile | null>({
    queryKey: ['userProfile', userId],
    queryFn: async () => {
      if (!actor) return null;
      const principal = Principal.fromText(userId);
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: FreelancerProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Project Queries
export function useGetAllProjects() {
  const { actor, isFetching } = useActor();

  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProjects();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProjectsBySkill(skill: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Project[]>({
    queryKey: ['projects', 'skill', skill],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProjectsBySkill(skill);
    },
    enabled: !!actor && !isFetching && !!skill,
  });
}

export function useCreateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      budgetRange: [bigint, bigint];
      requiredSkills: string[];
      deadline: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProject(
        data.title,
        data.description,
        data.budgetRange,
        data.requiredSkills,
        data.deadline
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// Bid Queries
export function useGetBidsByProject(projectId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Bid[]>({
    queryKey: ['bids', projectId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBidsByProject(projectId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBidsByProjectSorted(projectId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Bid[]>({
    queryKey: ['bids', projectId.toString(), 'sorted'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBidsByProjectSortedByAmount(projectId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitBid() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      projectId: bigint;
      amount: bigint;
      deliveryTimeline: string;
      coverLetter: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitBid(
        data.projectId,
        data.amount,
        data.deliveryTimeline,
        data.coverLetter
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bids', variables.projectId.toString()] });
    },
  });
}

// Message Queries
export function useGetMessages(projectId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['messages', projectId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessages(projectId);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { projectId: bigint; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendMessage(data.projectId, data.content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.projectId.toString()] });
    },
  });
}

// Review Queries
export function useGetReviews(revieweeId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Review[]>({
    queryKey: ['reviews', revieweeId],
    queryFn: async () => {
      if (!actor) return [];
      const principal = Principal.fromText(revieweeId);
      return actor.getReviews(principal);
    },
    enabled: !!actor && !isFetching && !!revieweeId,
  });
}

export function useSubmitReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      reviewee: Principal;
      rating: bigint;
      comment: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitReview(data.reviewee, data.rating, data.comment);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.reviewee.toString()] });
    },
  });
}
