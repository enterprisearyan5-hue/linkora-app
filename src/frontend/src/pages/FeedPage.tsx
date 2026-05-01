import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  ArrowRight,
  Fingerprint,
  HelpCircle,
  Loader2,
  Shield,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import CreatePostCard from "../components/CreatePostCard";
import PostCard from "../components/PostCard";
import { useGetFeed } from "../hooks/useQueries";

interface FeedPageProps {
  onShowOnboarding?: () => void;
}

const features = [
  {
    icon: Shield,
    title: "True Ownership",
    description:
      "Control your data and connections. No corporation owns your identity.",
  },
  {
    icon: Fingerprint,
    title: "Passwordless Access",
    description: "Biometrics and device passkeys for effortless, secure login.",
  },
  {
    icon: Users,
    title: "Secure Community",
    description:
      "Verified identities and enhanced privacy tools for real connections.",
  },
];

export default function FeedPage({ onShowOnboarding }: FeedPageProps) {
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: posts = [], isLoading } = useGetFeed();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  void onShowOnboarding;

  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background pointer-events-none" />
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <img
              src="/assets/generated/people-connecting-network.dim_800x600.png"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative container max-w-5xl py-20 md:py-28">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <Badge
                variant="secondary"
                className="mb-6 text-xs font-semibold tracking-wider uppercase"
              >
                Decentralized Social
              </Badge>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
                Join the Future of{" "}
                <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Connection.
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-4 leading-relaxed">
                Experience a decentralized community without the hassle of
                traditional passwords. Your identity, your control.
              </p>
              <p className="text-sm text-muted-foreground/70 mb-8">
                Linkora uses{" "}
                <a
                  href="https://identity.ic0.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-link"
                >
                  Internet Identity
                </a>{" "}
                — a secure, passwordless login standard. No email or password
                required.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <Button
                  data-ocid="feed.create_account_button"
                  onClick={login}
                  size="lg"
                  disabled={isLoggingIn}
                  className="auth-button-primary text-base px-8 py-6 h-auto gap-2"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      Get Started — Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
                <Button
                  data-ocid="feed.sign_in_button"
                  onClick={login}
                  size="lg"
                  variant="outline"
                  disabled={isLoggingIn}
                  className="text-base px-8 py-6 h-auto"
                >
                  Sign In
                </Button>
              </div>
              <div className="mt-4">
                <a
                  href="/recovery"
                  data-ocid="feed.recovery_link"
                  className="auth-link text-sm inline-flex items-center gap-1.5"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, "", "/recovery");
                    window.dispatchEvent(new PopStateEvent("popstate"));
                  }}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Having trouble signing in?
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Onboarding Steps Banner */}
        <section className="bg-card border-y border-border/40 py-6">
          <div className="container max-w-5xl">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-sm">
              {[
                "Create Internet Identity",
                "Set Up Linkora Profile",
                "Start Posting",
              ].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="flex items-center gap-3"
                >
                  <span className="step-indicator active text-xs w-7 h-7">
                    {i + 1}
                  </span>
                  <span className="font-medium">{step}</span>
                  {i < 2 && (
                    <ArrowRight className="hidden sm:block h-4 w-4 text-muted-foreground/40" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-muted/30 py-16">
          <div className="container max-w-5xl">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-2xl font-bold text-center mb-10"
            >
              Why Linkora?
            </motion.h2>
            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feat, i) => (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="auth-card group"
                  data-ocid={`feed.feature.item.${i + 1}`}
                >
                  <div className="mb-4 inline-flex p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <feat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Visual Sections */}
        <section className="py-16 bg-background">
          <div className="container max-w-5xl">
            <div className="grid md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="rounded-xl overflow-hidden border border-border bg-card"
              >
                <img
                  src="/assets/generated/social-connections-abstract.dim_600x400.png"
                  alt="Share your story"
                  className="w-full h-48 object-cover opacity-80"
                />
                <div className="p-6 space-y-2">
                  <h3 className="text-xl font-semibold">Share Your Story</h3>
                  <p className="text-muted-foreground text-sm">
                    Express yourself through posts, images, and links. Your
                    voice matters on Linkora.
                  </p>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="rounded-xl overflow-hidden border border-border bg-card"
              >
                <img
                  src="/assets/generated/connecting-hands-communication.dim_700x500.png"
                  alt="Build connections"
                  className="w-full h-48 object-cover opacity-80"
                />
                <div className="p-6 space-y-2">
                  <h3 className="text-xl font-semibold">Build Connections</h3>
                  <p className="text-muted-foreground text-sm">
                    Engage with others through likes and comments. Join a
                    verified community.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>
    );
  }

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
      <CreatePostCard />
      {posts.length === 0 ? (
        <div
          data-ocid="feed.empty_state"
          className="text-center py-12 space-y-6"
        >
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-primary/5 to-accent/5 p-8">
            <div className="absolute inset-0 opacity-15 dark:opacity-10">
              <img
                src="/assets/generated/social-connections-abstract.dim_600x400.png"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="relative z-10 space-y-3">
              <p className="text-lg font-medium">No posts yet</p>
              <p className="text-muted-foreground">
                Be the first to share something with the community!
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => (
            <PostCard
              key={post.id.toString()}
              post={post}
              data-ocid={`feed.item.${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
