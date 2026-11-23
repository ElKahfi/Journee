import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { SignUpForm } from "./SignUpForm";

export const metadata = { title: "Sign Up — Journee" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ career?: string }> }) {
  const { career } = await searchParams;
  return (
    <AuthCard
      title="Sign Up"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="font-bold text-sun">
            Sign In
          </Link>
        </>
      }
    >
      <SignUpForm career={career ?? ""} />
    </AuthCard>
  );
}
