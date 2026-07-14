import { Card, CardContent } from "@/components/ui/card";
import { AuthShowcase, LoginForm } from "../components";

export function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6 md:max-w-4xl">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2 min-h-[500px]">
            <LoginForm />
            <AuthShowcase />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
