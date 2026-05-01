import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Loader2 } from "lucide-react";
import PostCard from "../components/PostCard";
import { useGetUserFeed } from "../hooks/useQueries";

export default function DashboardPage() {
  const { identity } = useInternetIdentity();
  const { data: posts = [], isLoading } = useGetUserFeed(
    identity?.getPrincipal() || null,
  );

  if (isLoading) {
    return (
      <div className="container max-w-2xl py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-6 space-y-6">
      <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 p-6 md:p-8">
        <div className="absolute inset-0 opacity-15 dark:opacity-10">
          <img
            src="/assets/generated/connecting-hands-communication.dim_700x500.png"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold">My Posts</h2>
          <p className="text-muted-foreground mt-2">
            View and manage all your posts
          </p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12 space-y-6">
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-secondary/10 to-accent/10 p-8 md:p-12">
            <div className="absolute inset-0 opacity-20 dark:opacity-10">
              <img
                src="/assets/generated/people-connecting-network.dim_800x600.png"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="relative z-10 space-y-3">
              <p className="text-lg font-medium">
                You haven't created any posts yet
              </p>
              <p className="text-muted-foreground">
                Go to the Feed to create your first post and start connecting!
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id.toString()} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
