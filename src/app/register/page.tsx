"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "@/lib/auth-client";
import {
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Leaf,
  Loader2,
  Lock,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

type UserRole = "customer" | "manager";

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("customer");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const passwordRules = [
    {
      label: "At least 6 characters",
      valid: password.length >= 6,
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter",
      valid: /[a-z]/.test(password),
    },
  ];

  const isPasswordValid = passwordRules.every((rule) => rule.valid);

  // Email and password registration
  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    if (!isPasswordValid) {
      toast.error("Please fix the password requirements.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photoURL.trim() || undefined,
        requestedRole: role,
      });

      if (error) {
        toast.error(error.message || "Registration failed.");
        return;
      }

      toast.success("Registration successful! Please log in.");
      router.replace("/login");
    } catch {
      toast.error("Something went wrong during registration.");
    } finally {
      setLoading(false);
    }
  };

  // Google registration
  const handleGoogleRegister = async () => {
    try {
      setGoogleLoading(true);

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        toast.error(error.message || "Google registration failed.");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google registration failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-muted/30 px-3 py-6 sm:px-6 sm:py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border bg-background shadow-xl md:grid-cols-2">
        {/* Left Banner */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-green-700 p-8 text-white md:flex lg:p-10">
          <div className="absolute -right-24 -top-24 size-80 rounded-full bg-green-500/30 blur-2xl" />
          <div className="absolute -bottom-24 -left-20 size-80 rounded-full bg-lime-400/20 blur-2xl" />

          <div className="relative z-10">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/images/hero/greenbasket.png"
                alt="GreenBasket"
                width={48}
                height={48}
                priority
                className="rounded-lg bg-white p-1"
              />
              <span className="text-2xl font-bold">GreenBasket</span>
            </Link>

            <div className="mt-20 space-y-5 lg:mt-24">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
                <Leaf size={16} />
                Freshness delivered daily
              </span>

              <h1 className="text-3xl font-bold leading-tight lg:text-4xl">
                Fresh groceries,
                <br />
                better living.
              </h1>

              <p className="max-w-sm text-sm leading-relaxed text-green-50 lg:text-base">
                Join GreenBasket and enjoy a smarter, easier way to shop for
                your everyday groceries.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-green-100">
            © 2026 GreenBasket. All rights reserved.
          </p>
        </section>

        {/* Registration Form */}
        <section className="p-5 sm:p-8 lg:p-10">
          <div className="mb-6">
            <Link href="/" className="mb-4 flex items-center gap-2 md:hidden">
              <Image
                src="/images/hero/greenbasket.png"
                alt="GreenBasket"
                width={38}
                height={38}
              />
              <span className="text-xl font-bold text-green-600">
                GreenBasket
              </span>
            </Link>

            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
              <Leaf size={24} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Create an account
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Join GreenBasket and start shopping fresh.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>

              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 pl-10"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-10"
                  required
                />
              </div>
            </div>

            {/* Photo URL */}
            <div className="space-y-2">
              <Label htmlFor="image">
                Profile Photo URL{" "}
                <span className="text-muted-foreground">(Optional)</span>
              </Label>

              <div className="relative">
                <ImageIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="image"
                  name="image"
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  className="h-11 pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11 pl-10 pr-11"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password Validation */}
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="mb-2 text-xs font-semibold text-muted-foreground">
                  PASSWORD REQUIREMENTS
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-2 text-xs transition-colors ${
                        rule.valid
                          ? "text-green-600"
                          : submitted
                            ? "text-red-500"
                            : "text-muted-foreground"
                      }`}>
                      {rule.valid ? (
                        <Check size={14} />
                      ) : submitted ? (
                        <X size={14} />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}

                      {rule.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Account Type */}
            <div className="space-y-2">
              <Label>Select Account Type</Label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={role === "customer"}
                  onClick={() => setRole("customer")}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 ${
                    role === "customer"
                      ? "border-green-600 bg-green-50 text-green-700 ring-1 ring-green-600 dark:bg-green-950/40 dark:text-green-400"
                      : "border-border hover:border-green-500 hover:bg-muted"
                  }`}>
                  <ShoppingBag size={22} className="shrink-0" />

                  <span>
                    <span className="block text-sm font-semibold">
                      Normal User
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Shop groceries
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={role === "manager"}
                  onClick={() => setRole("manager")}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 ${
                    role === "manager"
                      ? "border-green-600 bg-green-50 text-green-700 ring-1 ring-green-600 dark:bg-green-950/40 dark:text-green-400"
                      : "border-border hover:border-green-500 hover:bg-muted"
                  }`}>
                  <Store size={22} className="shrink-0" />

                  <span>
                    <span className="block text-sm font-semibold">
                      Store Manager
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Manage a store
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* Register */}
            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full bg-green-600 font-semibold text-white transition hover:bg-green-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />

            <span className="shrink-0 text-xs text-muted-foreground">
              OR CONTINUE WITH
            </span>

            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Google */}
          <Button
            variant="outline"
            className="h-11 w-full"
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleRegister}>
            {googleLoading ? (
              <Loader2 className="mr-2 size-5 animate-spin" />
            ) : (
              <FcGoogle className="mr-2 size-5" />
            )}
            Continue with Google
          </Button>

          {/* Login */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-green-600 transition hover:underline">
              Login
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
