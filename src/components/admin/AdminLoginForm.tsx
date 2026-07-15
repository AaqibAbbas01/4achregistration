"use client";

import Image from "next/image";
import { useFormState, useFormStatus } from "react-dom";
import { LockKeyhole, LogIn } from "lucide-react";
import { loginAdmin, type AdminLoginState } from "@/actions/admin-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialState: AdminLoginState = { error: "" };

function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full gap-2" isLoading={pending}>
      {!pending && <LogIn className="h-4 w-4" />}
      {pending ? "Signing in..." : "Sign in"}
    </Button>
  );
}

export function AdminLoginForm() {
  const [state, formAction] = useFormState(loginAdmin, initialState);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 flex items-center justify-center">
      <Card className="w-full max-w-sm rounded-lg">
        <CardHeader className="items-center text-center">
          <Image
            src="/4achievers-logo.png"
            alt="4Achievers"
            width={170}
            height={51}
            className="mb-4 object-contain"
            priority
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-700">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <CardTitle className="pt-2 text-lg">Admin Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <Input
              label="Username"
              name="username"
              autoComplete="username"
              required
              autoFocus
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {state.error && (
              <p role="alert" className="text-sm text-red-600">
                {state.error}
              </p>
            )}
            <LoginButton />
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
