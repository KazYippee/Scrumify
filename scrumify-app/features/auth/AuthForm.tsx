// Login and sign up form, both pages share this so they look and behave the same
// On success DJANGO returns a token, which signs the user in and sends them to their chores
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "./useAuth";

type Mode = "login" | "signup";

// Matches Django's MinimumLengthValidator, the server still checks every password rule
const MIN_PASSWORD_LENGTH = 8;

// DJANGO sends errors as { field: ["message", ...] }, this turns them into one list of messages
function errorMessages(data: unknown): string[] {
  if (!data || typeof data !== "object") return [];
  return Object.values(data as Record<string, unknown>).flatMap((value) =>
    Array.isArray(value) ? value.map(String) : typeof value === "string" ? [value] : []);
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { token, signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const signingUp = mode === "signup";

  // Someone who is already signed in goes straight to their chores
  useEffect(() => {
    if (token) router.replace("/");
  }, [token, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    // Prevent the browser from navigating away when the form is submitted
    event.preventDefault();
    if (submitting) return;
    if (signingUp && password !== confirm) {
      setErrors(["The passwords don't match."]);
      return;
    }
    setSubmitting(true);
    setErrors([]);
    try {
      const response = await fetch(signingUp ? "/api/signup/" : "/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status !== 400) throw new Error();
        // A failed login only says the details are wrong, it doesn't reveal which one
        setErrors(signingUp ? errorMessages(data) : ["Wrong username or password."]);
        return;
      }
      if (typeof data?.token !== "string" || !data.token) throw new Error();
      setPassword("");
      setConfirm("");
      signIn(data.token);
      router.replace("/");
    } catch {
      setErrors([`Could not ${signingUp ? "create your account" : "sign in"}. Is the Django server running?`]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <main className="sheet signin-box">
        <h1>Scrumify</h1>
        <p>Lifestyle management</p>
        <h2 className="auth-title">{signingUp ? "Create an account" : "Log in"}</h2>
        {errors.length > 0 && (
          <div className="note" role="alert">
            {errors.length === 1 ? errors[0] : (
              <ul className="auth-errors">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
            )}
          </div>
        )}
        <form onSubmit={submit} className="signin">
          <label>
            Username
            <input
              autoComplete="username"
              required
              maxLength={150}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={signingUp ? "new-password" : "current-password"}
              required
              minLength={signingUp ? MIN_PASSWORD_LENGTH : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {signingUp && (
            <>
              <label>
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </label>
              <p className="auth-hint">
                At least {MIN_PASSWORD_LENGTH} characters, not all numbers, not a common password, and not too close to your username.
              </p>
            </>
          )}
          <button type="submit" disabled={submitting}>
            {submitting
              ? (signingUp ? "Creating account" : "Logging in")
              : (signingUp ? "Create account" : "Log in")}
          </button>
        </form>
        <p className="auth-switch">
          {signingUp ? "Already have an account? " : "New to Scrumify? "}
          <Link href={signingUp ? "/login/" : "/signup/"}>{signingUp ? "Log in" : "Create an account"}</Link>
        </p>
      </main>
    </div>
  );
}
