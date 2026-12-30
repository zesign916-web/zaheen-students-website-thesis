import { useEffect } from "react";
import { useLocation } from "wouter";
import { StudentRegistration } from "@/components/student-registration";
import { useAuth } from "@/hooks/use-auth";
import type { AuthUser } from "@/hooks/use-auth";

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && user) setLocation(location.toLowerCase() === "/ai" ? "/AI" : "/student-portal");
  }, [isLoading, location, setLocation, user]);

  const handleSuccess = (nextUser: unknown) => {
    login(nextUser as AuthUser);
    setLocation(location.toLowerCase() === "/ai" ? "/AI" : "/student-portal");
  };

  return <StudentRegistration onSuccess={handleSuccess} />;
}
