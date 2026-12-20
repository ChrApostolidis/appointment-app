"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { RolePick } from "@/app/authPage/components/RolePick";
import { Logo } from "@/app/components/ui/Logo";
import {
  Alert,
  Field,
  PasswordInput,
  SegmentedControl,
  Spinner,
} from "@/app/components/ui/extra";
import { Button, Input } from "@/app/components/ui/ui";
import { useAuthForms } from "../hooks/useAuthForms";

export type Role = "user" | "provider";

/** Auth Card (X1): one card that flips between sign in and create account. */
const AuthSwitcher = ({ signUpAs }: { signUpAs?: Role }) => {
  const {
    isSignUp,
    setIsSignUp,
    error,
    setError,
    handleSignIn,
    handleSignUp,
    signInHandler,
    signUpHandler,
  } = useAuthForms(signUpAs);

  // Card height follows its content: measured with a ResizeObserver, animated by framer-motion.
  const reduceMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    setHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  const switchMode = (up: boolean) => {
    setIsSignUp(up);
    setError(undefined);
  };

  const inErrors = handleSignIn.formState.errors;
  const upErrors = handleSignUp.formState.errors;
  const inBusy = handleSignIn.formState.isSubmitting;
  const upBusy = handleSignUp.formState.isSubmitting;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <Link
        href="/"
        aria-label="AppointMe home"
        className="mb-6 rounded text-foreground"
      >
        <Logo className="h-8 w-auto" />
      </Link>

      <div className="w-full max-w-sm rounded-t-xl rounded-b-md border border-border bg-surface-raised p-6 shadow-[0_4px_0_2px_var(--shadow-hard)]">
        <motion.div
          initial={false}
          animate={{ height: height ?? "auto" }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            ease: [0.2, 0.9, 0.3, 1],
          }}
          onAnimationStart={() => setAnimating(true)}
          onAnimationComplete={() => setAnimating(false)}
          style={{ overflow: animating ? "hidden" : "visible" }}
        >
          <div ref={innerRef}>
            <div className="mb-5 flex justify-center">
              <SegmentedControl
                id="auth-mode"
                value={isSignUp ? "up" : "in"}
                onChange={(v) => switchMode(v === "up")}
                options={[
                  { value: "in", label: "Sign in" },
                  { value: "up", label: "Sign up" },
                ]}
              />
            </div>

            <motion.div
              key={isSignUp ? "up" : "in"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-5 text-center">
                <h1 className="text-lg font-medium text-foreground">
                  {isSignUp ? "Create your account" : "Welcome back"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {isSignUp
                    ? "It takes less than a minute."
                    : "Sign in to manage your bookings."}
                </p>
              </div>

              {error && (
                <div className="mb-4" role="alert">
                  <Alert variant="danger">{error}</Alert>
                </div>
              )}

              {!isSignUp ? (
                <form
                  onSubmit={handleSignIn.handleSubmit(signInHandler)}
                  className="space-y-4"
                  noValidate
                >
                  <Field
                    label="Email"
                    htmlFor="signin-email"
                    error={inErrors.email?.message}
                  >
                    <Input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...handleSignIn.register("email")}
                    />
                  </Field>
                  <Field
                    label="Password"
                    htmlFor="signin-password"
                    error={inErrors.password?.message}
                  >
                    <PasswordInput
                      id="signin-password"
                      autoComplete="current-password"
                      placeholder="Your password"
                      {...handleSignIn.register("password")}
                    />
                  </Field>
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={inBusy}
                    className="w-full"
                  >
                    {inBusy ? (
                      <span className="inline-flex items-center gap-2">
                        <Spinner size={14} />
                        Signing in...
                      </span>
                    ) : (
                      "Sign in"
                    )}
                  </Button>
                </form>
              ) : (
                <form
                  onSubmit={handleSignUp.handleSubmit(signUpHandler)}
                  className="space-y-4"
                  noValidate
                >
                  <Field
                    label="Full name"
                    htmlFor="signup-name"
                    error={upErrors.name?.message}
                  >
                    <Input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Mary Parker"
                      {...handleSignUp.register("name")}
                    />
                  </Field>
                  <Field
                    label="Email"
                    htmlFor="signup-email"
                    error={upErrors.email?.message}
                  >
                    <Input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...handleSignUp.register("email")}
                    />
                  </Field>
                  <Field
                    label="Password"
                    htmlFor="signup-password"
                    help="At least 8 characters."
                    error={upErrors.password?.message}
                  >
                    <PasswordInput
                      id="signup-password"
                      autoComplete="new-password"
                      placeholder="Choose a password"
                      {...handleSignUp.register("password")}
                    />
                  </Field>
                  <RolePick
                    value={handleSignUp.watch("role")}
                    onChange={(role: Role) =>
                      handleSignUp.setValue("role", role)
                    }
                  />
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={upBusy}
                    className="w-full"
                  >
                    {upBusy ? (
                      <span className="inline-flex items-center gap-2">
                        <Spinner size={14} />
                        Creating account...
                      </span>
                    ) : (
                      "Create account"
                    )}
                  </Button>
                </form>
              )}
            </motion.div>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              {isSignUp ? "Already have an account? " : "New here? "}
              <button
                type="button"
                onClick={() => switchMode(!isSignUp)}
                className="cursor-pointer rounded font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
              >
                {isSignUp ? "Sign in" : "Create an account"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default AuthSwitcher;
