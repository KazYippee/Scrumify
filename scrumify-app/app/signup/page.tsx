// Sign up page, the form is in features/auth
import type { Metadata } from "next";
import AuthForm from "@/features/auth/AuthForm";

export const metadata: Metadata = { title: "Create an account | Scrumify" };

export default function SignUpPage() {
  return <AuthForm mode="signup" />;
}
