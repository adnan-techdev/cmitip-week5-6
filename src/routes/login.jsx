import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
export const Route = createFileRoute("/login")({
  validateSearch: (search) => ({
    redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Trading Simulator" },
      { name: "description", content: "Simulated sign in to the Trading Simulator terminal." },
      { property: "og:title", content: "Sign in — Trading Simulator" },
      { property: "og:description", content: "Simulated sign in to the trading terminal." },
    ],
  }),
  component: LoginPage,
});
function LoginPage() {
  const { login, isAuthenticated, ready } = useAuth();
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const target = redirect ?? "/app/market";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "" } });
  useEffect(() => {
    if (ready && isAuthenticated) navigate({ to: target, replace: true });
  }, [ready, isAuthenticated, navigate, target]);
  const onSubmit = (values) => {
    login(values.name.trim());
    navigate({ to: target, replace: true });
  };
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm rounded-xl border border-border bg-card p-8"
      >
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Simulated auth — any trader name works.
        </p>

        <div className="mt-6 space-y-2">
          <Label htmlFor="name">Trader name</Label>
          <Input
            id="name"
            placeholder="Ada Lovelace"
            autoComplete="name"
            aria-invalid={!!errors.name}
            {...register("name", {
              required: "Trader name is required",
              minLength: { value: 2, message: "Use at least 2 characters" },
            })}
          />
          {errors.name && (
            <p role="alert" className="text-sm text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <Button type="submit" className="mt-6 w-full" disabled={isSubmitting}>
          Enter terminal
        </Button>
      </form>
    </main>
  );
}
