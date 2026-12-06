import type { Metadata } from "next";
import AuthCard from "@/components/auth/AuthCard";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free Safar account to book cars, or to list your own cars for rent.",
};

export default function RegisterPage() {
  return (
    <AuthCard title="Create your account" subtitle="Book cars in minutes, or list your own car and earn.">
      <RegisterForm />
    </AuthCard>
  );
}
