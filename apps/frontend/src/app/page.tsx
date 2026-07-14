import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center gap-4 p-24">
      <h1 className="text-2xl font-semibold">FleetOS</h1>
      <p className="text-muted-foreground">
        Driver Settlement Platform — app shell scaffolded, features coming in Phase 1.
      </p>
      <Button>Shadcn UI is wired up</Button>
    </main>
  );
}
