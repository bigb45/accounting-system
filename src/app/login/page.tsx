import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { LoginForm } from "@/components/auth/LoginForm";
import { t } from "@/lib/i18n";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background-soft p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t("auth.loginTitle")}</CardTitle>
          <p className="text-sm text-gray-500">{t("auth.loginSubtitle")}</p>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
