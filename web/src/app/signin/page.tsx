import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { SignInForm } from "./SignInForm";

export const metadata = { title: "Sign In — Journee" };

export default function SignInPage() {
  return (
    <AuthCard
      title="Sign In"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-bold text-sun">
            Sign Up
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}
