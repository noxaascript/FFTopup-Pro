import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || (user.role !== "admin" && user.role !== "superadmin")) {
    return <Redirect to="/" />;
  }

  return <>{children}</>;
}
