"use client";

import { Eye, EyeOff, Leaf, Loader2, Lock, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

function getDashboardPath(role?: string) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";

    case "manager":
      return "/dashboard/manager";

    case "customer":
    default:
      return "/dashboard/customer";
  }
}

function getSafeRedirect(callbackUrl: string | null, role?: string) {
  if (
    callbackUrl &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//") &&
    !callbackUrl.includes("\\")
  ) {
    return callbackUrl;
  }

  return getDashboardPath(role);
}

function LoginForm() {
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const intendedRoute = searchParams.get("callbackUrl");

  // Email and password login
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || googleLoading) return;

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Login failed.");
        setLoading(false);
        return;
      }

      if (!data?.user) {
        toast.error("Unable to retrieve account information.");
        setLoading(false);
        return;
      }

      const role = data.user.role as string | undefined;
      const destination = getSafeRedirect(intendedRoute, role);

      toast.success("Login successful!");

      // Force a full-page navigation
      window.location.replace(destination);
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please try again.");
      setLoading(false);
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: getSafeRedirect(intendedRoute),
      });

      if (error) {
        toast.error(error.message || "Google login failed.");
        setGoogleLoading(false);
      }
    } catch (error) {
      console.error("Google login error:", error);

      toast.error("Google login failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-green-50/60 px-4 py-10 dark:bg-background">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-background shadow-xl md:grid-cols-2">
        {/* Left Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-green-700 p-10 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-green-500/30 blur-2xl" />

          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-lime-400/20 blur-2xl" />

          <Link href="/" className="relative flex items-center gap-3">
            <Image
              src="/images/hero/greenBasket.png"
              alt="GreenBasket"
              width={48}
              height={48}
              priority
              className="rounded-lg bg-white p-1"
            />

            <span className="text-2xl font-bold">GreenBasket</span>
          </Link>

          <div className="relative space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-200">
              Freshness at your doorstep
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Welcome back to a healthier way of shopping.
            </h1>

            <p className="max-w-sm text-green-100">
              Sign in to discover fresh groceries, manage your orders, and enjoy
              convenient shopping.
            </p>
          </div>

          <p className="relative text-sm text-green-200">
            © {new Date().getFullYear()} GreenBasket. All rights reserved.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md space-y-7">
            <div className="space-y-2 text-center md:text-left">
              <Link
                href="/"
                className="mb-4 gap-2 md:hidden">
                <div className="mx-auto flex  items-center justify-center">
                  <Image
                    src="/images/hero/greenBasket.png"
                    alt="GreenBasket"
                    width={38}
                    height={38}
                  />
                  <span className="text-xl font-bold text-green-600">
                    GreenBasket
                  </span>
                </div>
              </Link>
              <h2 className="text-3xl font-bold tracking-tight">
                Welcome Back!
              </h2>

              <p className="text-sm text-muted-foreground">
                Sign in to your GreenBasket account.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 pl-10"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>

                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-green-700 hover:underline dark:text-green-400">
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 pl-10 pr-12"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }>
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading || googleLoading}
                className="h-12 w-full bg-green-700 text-base font-semibold hover:bg-green-800">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>

              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-3 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Google Login */}
            <Button
              type="button"
              variant="outline"
              disabled={loading || googleLoading}
              onClick={handleGoogleLogin}
              className="h-12 w-full gap-3">
              {googleLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <FcGoogle className="h-5 w-5" />
              )}
              Continue with Google
            </Button>

            {/* Register */}
            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href={
                  intendedRoute
                    ? `/register?callbackUrl=${encodeURIComponent(intendedRoute)}`
                    : "/register"
                }
                className="font-semibold text-green-700 hover:underline dark:text-green-400">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-700" />
        </div>
      }>
      <LoginForm />
    </Suspense>
  );
}
