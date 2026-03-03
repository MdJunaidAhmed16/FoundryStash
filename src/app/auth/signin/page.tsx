"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Github } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <div className="w-full max-w-sm space-y-6 text-center p-8 rounded-xl border border-border">
        <div>
          <span className="text-4xl">⚡</span>
          <h1 className="text-xl font-bold mt-2">{siteConfig.shortName}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to submit and manage skills
          </p>
        </div>
        <Button
          className="w-full gap-2"
          onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
        >
          <Github className="h-4 w-4" />
          Sign in with GitHub
        </Button>
        <p className="text-xs text-muted-foreground">
          By signing in, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
}
