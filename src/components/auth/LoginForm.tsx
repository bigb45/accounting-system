"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { login } from "@/lib/actions/auth";
import { t } from "@/lib/i18n";

export function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    try {
      const result = await login(formData);

      if (result?.error) {
        setError(t("auth.invalidCredentials"));
      }
    } catch (err) {
      console.error(err);
      setError(t("auth.invalidCredentials"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4" data-testid="login-form">
      <div>
        <label className="block text-sm font-medium mb-1">{t("auth.username")}</label>
        <Input
          name="username"
          autoComplete="username"
          defaultValue="admin"
          required
          data-testid="login-username"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t("auth.password")}</label>
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          data-testid="login-password"
        />
      </div>
      {error && (
        <p className="text-sm text-danger-text" data-testid="login-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={loading} className="w-full" data-testid="login-submit">
        {loading ? t("auth.signingIn") : t("auth.signIn")}
      </Button>
    </form>
  );
}
