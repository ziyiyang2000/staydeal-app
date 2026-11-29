"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n/client";
import { registerUser, type RegisterState } from "@/server/actions/auth";

const DEMO = { email: "demo@staydeal.dev", password: "demo1234" };

export function AuthForm() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("callbackUrl");
  // Only follow same-origin relative paths (prevents open redirects).
  const callbackUrl =
    requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard";
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [registerState, registerAction, registering] = useActionState<RegisterState, FormData>(
    registerUser,
    {
      ok: false,
    },
  );

  async function login(email: string, password: string) {
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.ok) {
      router.push(callbackUrl);
      router.refresh();
    } else setError(t.auth.invalid);
  }

  // After a successful registration, sign the new user straight in.
  const [registeredPassword, setRegisteredPassword] = useState("");
  useEffect(() => {
    if (registerState.ok && registerState.email) {
      startTransition(() => login(registerState.email!, registeredPassword));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerState]);

  const busy = pending || registering;
  const registerError =
    registerState.error === "exists"
      ? t.auth.exists
      : registerState.error === "invalid"
        ? t.auth.invalidForm
        : null;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          {mode === "signin" ? t.auth.signInTitle : t.auth.registerTitle}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {mode === "signin" ? t.auth.signInSubtitle : t.auth.registerSubtitle}
        </p>
      </div>

      {mode === "signin" ? (
        <form
          className="space-y-4"
          data-testid="signin-form"
          action={(fd) =>
            startTransition(() =>
              login(String(fd.get("email") ?? ""), String(fd.get("password") ?? "")),
            )
          }
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">{t.auth.email}</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">{t.auth.password}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
            />
          </div>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} {t.auth.signIn}
          </Button>
        </form>
      ) : (
        <form
          className="space-y-4"
          data-testid="register-form"
          action={(fd) => {
            setRegisteredPassword(String(fd.get("password") ?? ""));
            registerAction(fd);
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">{t.auth.name}</Label>
            <Input id="name" name="name" required minLength={2} autoComplete="name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reg-email">{t.auth.email}</Label>
            <Input id="reg-email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reg-password">{t.auth.password}</Label>
            <Input
              id="reg-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          {registerError && (
            <p role="alert" className="text-destructive text-sm">
              {registerError}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} {t.auth.register}
          </Button>
        </form>
      )}

      <div className="text-muted-foreground before:bg-border relative text-center text-xs before:absolute before:inset-x-0 before:top-1/2 before:h-px">
        <span className="bg-card relative px-2">or</span>
      </div>

      <Button
        variant="outline"
        className="w-full"
        disabled={busy}
        data-testid="demo-login"
        onClick={() => startTransition(() => login(DEMO.email, DEMO.password))}
      >
        <Sparkles className="text-primary" /> {t.auth.demo}
      </Button>
      <p className="text-muted-foreground text-center text-xs">{t.auth.demoHint}</p>

      <p className="text-muted-foreground text-center text-sm">
        {mode === "signin" ? t.auth.noAccount : t.auth.haveAccount}{" "}
        <button
          type="button"
          className="text-primary font-medium hover:underline"
          onClick={() => {
            setError(null);
            setMode(mode === "signin" ? "register" : "signin");
          }}
        >
          {mode === "signin" ? t.auth.register : t.auth.signIn}
        </button>
      </p>
    </div>
  );
}
