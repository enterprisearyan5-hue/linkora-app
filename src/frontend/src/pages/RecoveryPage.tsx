import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Fingerprint,
  HeadphonesIcon,
  KeyRound,
  Monitor,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface RecoveryStep {
  id: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  details: string[];
  link?: { text: string; href: string };
}

const recoverySteps: RecoveryStep[] = [
  {
    id: 1,
    icon: Monitor,
    title: "Use a Trusted Device",
    description:
      "Authenticate with a mobile device or browser you have previously used.",
    details: [
      "Open Linkora on your previously used device or browser.",
      'Click "Sign In" to trigger Internet Identity.',
      "Verify with your device biometrics (fingerprint, Face ID, or PIN).",
    ],
    link: { text: "Open Internet Identity", href: "https://identity.ic0.app/" },
  },
  {
    id: 2,
    icon: KeyRound,
    title: "Recovery Phrase",
    description:
      "If you set up a recovery phrase during onboarding, you can use it here.",
    details: [
      'Visit identity.ic0.app and choose "Recover account".',
      "Enter your Identity Anchor number.",
      "Enter your recovery phrase when prompted.",
    ],
    link: {
      text: "Recover at identity.ic0.app",
      href: "https://identity.ic0.app/",
    },
  },
  {
    id: 3,
    icon: Fingerprint,
    title: "Device Passkey (If Supported)",
    description:
      "Use your platform's built-in passkey mechanism (FaceID, TouchID, Windows Hello).",
    details: [
      "Ensure you're on the same device where the passkey was registered.",
      "Go to identity.ic0.app and enter your Identity Anchor.",
      "Select the passkey option and authenticate with your device.",
    ],
  },
  {
    id: 4,
    icon: HeadphonesIcon,
    title: "Contact Support",
    description:
      "As a last resort, our team can guide you through verification.",
    details: [
      "Visit the Caffeine support channel at caffeine.ai.",
      "Provide your Identity Anchor and describe your issue.",
      "Our team will help verify your identity through alternative means.",
    ],
    link: { text: "Get support at caffeine.ai", href: "https://caffeine.ai" },
  },
];

function RecoveryStepCard({
  step,
  index,
  expanded,
  onToggle,
}: {
  step: RecoveryStep;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="auth-card"
      data-ocid={`recovery.step.${step.id}`}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm">
          {step.id}
        </div>
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={onToggle}
            data-ocid={`recovery.step_toggle.${step.id}`}
            className="w-full text-left"
            aria-expanded={expanded}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <step.icon className="h-4 w-4 text-primary flex-shrink-0" />
                <h3 className="font-semibold text-base">{step.title}</h3>
              </div>
              <span className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
                {expanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed text-left">
              {step.description}
            </p>
          </button>

          {expanded && (
            <div className="mt-4 space-y-2">
              <ol className="space-y-2">
                {step.details.map((detail) => {
                  const detailKey = `${step.id}-${detail.slice(0, 20)}`;
                  return (
                    <li
                      key={detailKey}
                      className="flex gap-2 text-sm text-foreground"
                    >
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 text-primary text-xs flex items-center justify-center font-medium">
                        {step.details.indexOf(detail) + 1}
                      </span>
                      <span className="leading-relaxed">{detail}</span>
                    </li>
                  );
                })}
              </ol>
              {step.link && (
                <a
                  href={step.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid={`recovery.step_link.${step.id}`}
                  className="auth-link text-sm inline-flex items-center gap-1.5 mt-3"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {step.link.text}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function RecoveryPage() {
  const { login, loginStatus } = useInternetIdentity();
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const isLoggingIn = loginStatus === "logging-in";

  const toggleStep = (id: number) => {
    setExpandedStep(expandedStep === id ? null : id);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Header Hero */}
      <section className="bg-card border-b border-border/40 py-12 md:py-16">
        <div className="container max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex p-4 rounded-full bg-primary/20 mb-5">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <Badge
              variant="secondary"
              className="mb-4 text-xs tracking-wider uppercase"
            >
              Account Help
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Account Recovery &amp; Help
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Regaining access to your Linkora account. Follow the steps below
              to restore access through Internet Identity.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Recovery Steps */}
      <section className="py-12 bg-muted/20">
        <div className="container max-w-3xl">
          <div className="space-y-4">
            {recoverySteps.map((step, i) => (
              <RecoveryStepCard
                key={step.id}
                step={step}
                index={i}
                expanded={expandedStep === step.id}
                onToggle={() => toggleStep(step.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 bg-background border-t border-border/40">
        <div className="container max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold">Ready to Try Again?</h2>
            <p className="text-muted-foreground">
              Once you've recovered your Internet Identity, you can sign back in
              to Linkora.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                data-ocid="recovery.sign_in_button"
                onClick={() => login()}
                disabled={isLoggingIn}
                size="lg"
                className="auth-button-primary gap-2"
              >
                {isLoggingIn ? "Connecting..." : "Sign In to Linkora"}
                {!isLoggingIn && <ArrowRight className="h-4 w-4" />}
              </Button>
              <a
                href="https://identity.ic0.app/"
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="recovery.identity_link"
                className="text-sm auth-link inline-flex items-center gap-1"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Manage Identity at identity.ic0.app
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
