import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  Shield,
  UserCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface OnboardingModalProps {
  onClose: () => void;
}

const steps = [
  {
    step: 1,
    icon: Shield,
    title: "Create Internet Identity",
    description:
      "Internet Identity is your secure, passwordless key to Linkora. It uses biometrics or a device passkey — no email or password needed.",
    action: "Create Identity",
    link: "https://identity.ic0.app/",
    linkText: "Learn about Internet Identity →",
  },
  {
    step: 2,
    icon: Fingerprint,
    title: "Authenticate with Passkey",
    description:
      'After clicking "Sign In" or "Create Account", your device will ask for biometric verification (fingerprint, Face ID, or PIN). This keeps your account secure.',
    action: null,
    link: null,
    linkText: null,
  },
  {
    step: 3,
    icon: UserCircle,
    title: "Set Up Your Linkora Profile",
    description:
      "Once authenticated, choose a username and add a bio to personalize your profile. You can upload an avatar too!",
    action: null,
    link: null,
    linkText: null,
  },
];

export default function OnboardingModal({ onClose }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const { login, loginStatus } = useInternetIdentity();

  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;
  const isLoggingIn = loginStatus === "logging-in";

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleLogin = async () => {
    await login();
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-md bg-card border-border/60 shadow-xl"
        data-ocid="onboarding.dialog"
      >
        <DialogHeader>
          <div className="flex items-center justify-between mb-1">
            <Badge variant="secondary" className="text-xs">
              Step {currentStep + 1} of {steps.length}
            </Badge>
          </div>
          <DialogTitle className="text-xl font-bold leading-tight">
            Get Started with Linkora
          </DialogTitle>
        </DialogHeader>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mt-1 mb-4">
          {steps.map((s, i) => (
            <div key={s.step} className="flex items-center gap-2">
              <button
                type="button"
                data-ocid={`onboarding.step_indicator.${i + 1}`}
                onClick={() => setCurrentStep(i)}
                className={`step-indicator text-xs w-7 h-7 cursor-pointer transition-all ${
                  i === currentStep
                    ? "active"
                    : i < currentStep
                      ? "completed"
                      : ""
                }`}
                aria-label={`Step ${i + 1}: ${s.title}`}
              >
                {i < currentStep ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  s.step
                )}
              </button>
              {i < steps.length - 1 && (
                <div
                  className={`h-px flex-1 w-8 transition-colors ${
                    i < currentStep ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="onboarding-hero py-8 rounded-xl">
              <div className="inline-flex p-4 rounded-full bg-primary/20 mb-4">
                <step.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                {step.description}
              </p>
              {step.link && (
                <a
                  href={step.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid="onboarding.identity_docs_link"
                  className="auth-link text-sm inline-flex items-center gap-1 mt-3"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {step.linkText}
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2">
          {currentStep === 0 ? (
            <>
              <Button
                data-ocid="onboarding.login_button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="auth-button-primary w-full gap-2"
              >
                {isLoggingIn
                  ? "Connecting..."
                  : "Sign In / Create Account with Internet Identity"}
                {!isLoggingIn && <ArrowRight className="h-4 w-4" />}
              </Button>
              <Button
                data-ocid="onboarding.next_button"
                variant="ghost"
                onClick={handleNext}
                className="w-full text-muted-foreground"
              >
                Learn more first →
              </Button>
            </>
          ) : (
            <div className="flex gap-2">
              <Button
                data-ocid="onboarding.back_button"
                variant="outline"
                onClick={() => setCurrentStep((s) => s - 1)}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                data-ocid={
                  isLast ? "onboarding.finish_button" : "onboarding.next_button"
                }
                onClick={isLast ? onClose : handleNext}
                className="flex-1 gap-2"
              >
                {isLast ? "Got it!" : "Next"}
                {!isLast && <ArrowRight className="h-4 w-4" />}
              </Button>
            </div>
          )}
          <Button
            data-ocid="onboarding.close_button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-xs text-muted-foreground/60 hover:text-muted-foreground"
          >
            Skip for now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
