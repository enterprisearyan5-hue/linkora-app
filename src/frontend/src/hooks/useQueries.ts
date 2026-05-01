import { createActor } from "@/backend";
import type {
  Comment,
  ExternalBlob,
  Post,
  PostId,
  UserId,
  UserProfile,
} from "@/backend";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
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

export function useGetUserProfile(userId: UserId | null) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// Feed Queries
export function useGetFeed() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Post[]>({
    queryKey: ["feed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeed();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserFeed(userId: UserId | null) {
  const { actor, isFetching } = useActor(createActor);
  const { identity } = useInternetIdentity();

  return useQuery<Post[]>({
    queryKey: ["userFeed", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getUserFeed(userId);
    },
    enabled: !!actor && !isFetching && !!userId && !!identity,
  });
}

// Post Mutations
export function useCreatePost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      content,
      link,
      image,
    }: {
      content: string;
      link: string | null;
      image: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createPost(content, link, image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
    },
  });
}

export function useUpdatePost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      content,
      link,
      image,
    }: {
      postId: PostId;
      content: string;
      link: string | null;
      image: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updatePost(postId, content, link, image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
      queryClient.invalidateQueries({ queryKey: ["postComments"] });
    },
  });
}

export function useDeletePost() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: PostId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deletePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
    },
  });
}

// Likes
export function useGetPostLikes(postId: PostId) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<UserId[]>({
    queryKey: ["postLikes", postId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPostLikes(postId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useToggleLike() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: PostId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.toggleLike(postId);
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({
        queryKey: ["postLikes", postId.toString()],
      });
    },
  });
}

// Comments
export function useGetPostComments(postId: PostId) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Comment[]>({
    queryKey: ["postComments", postId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPostComments(postId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddComment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      content,
    }: { postId: PostId; content: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addComment(postId, content);
    },
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({
        queryKey: ["postComments", postId.toString()],
      });
    },
  });
}
