"use client";

import { authClient } from "@/lib/auth-client";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Loading from "./loading";

type UserRole = "user" | "customer" | "manager" | "admin";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const isInactive = user?.status === "inactive";

  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [initializedUserId, setInitializedUserId] = useState("");

  // Initialize form values
  useEffect(() => {
    if (user && initializedUserId !== user.id) {
      setInitializedUserId(user.id);
      setName(user.name || "");
      setImageUrl(user.image || "");
    }
  }, [user, initializedUserId]);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  // Inactive account toast
  useEffect(() => {
    if (!isPending && isInactive) {
      toast.error("Your account is inactive. Profile editing is disabled.", {
        id: "account-inactive",
        duration: 3000,
      });
    }
  }, [isPending, isInactive]);

  const role = (
    (user as typeof user & { role?: UserRole })?.role || "user"
  ).replace("_", " ");

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInactive) {
      toast.error("Inactive accounts cannot update profile information.");
      return;
    }

    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    if (imageUrl.trim()) {
      try {
        const url = new URL(imageUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        toast.error("Please enter a valid image URL.");
        return;
      }
    }

    try {
      setIsSaving(true);

      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: imageUrl.trim() || null,
      });

      if (error) {
        toast.error(error.message || "Failed to update profile.");
        return;
      }

      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending || !user || initializedUserId !== user.id) {
    return <Loading />;
  }

  const inputStyle =
    "w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/10 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-10 sm:mb-15 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-green-600">
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your personal information and account details.
          </p>
        </div>

        {/* Inactive Account Warning */}
        {isInactive && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
            <XCircle className="mt-0.5 size-5 shrink-0 text-red-600" />

            <div>
              <h2 className="font-semibold text-red-700 dark:text-red-400">
                Account Inactive
              </h2>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                You cannot edit your profile while your account is inactive.
                Please request activation from your dashboard.
              </p>

              {role === "customer" && (
                <Link
                  href="/dashboard/customer"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-red-700 underline dark:text-red-400">
                  Go to Dashboard
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Summary */}
          <section className="h-fit rounded-2xl border bg-background p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4 size-32 overflow-hidden rounded-full border-4 border-green-500 bg-green-50">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt="Profile"
                    fill
                    sizes="124px"
                    className="object-cover"
                  />
                ) : (
                  <UserRound className="size-full p-8 text-green-600" />
                )}
              </div>

              <h2 className="text-xl font-bold">{user.name}</h2>

              <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>

              <span className="mt-4 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold capitalize text-green-700">
                {role}
              </span>
            </div>

            <div className="my-6 border-t" />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-50 p-2 text-green-600">
                  <Mail size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email Address</p>
                  <p className="truncate text-sm font-medium">{user.email}</p>
                </div>
              </div>

              {/* Account Status */}
              <div className="flex items-center gap-3">
                <div
                  className={`rounded-lg p-2 ${
                    isInactive
                      ? "bg-red-100 text-red-600"
                      : "bg-green-50 text-green-600"
                  }`}>
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Account Status
                  </p>

                  {isInactive ? (
                    <p className="flex items-center gap-1 text-sm font-medium text-red-600">
                      <XCircle size={14} />
                      Inactive
                    </p>
                  ) : (
                    <p className="flex items-center gap-1 text-sm font-medium text-green-600">
                      <CheckCircle2 size={14} />
                      Active
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-50 p-2 text-green-600">
                  <CalendarDays size={18} />
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Member Since</p>

                  <p className="text-sm font-medium">
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Edit Profile */}
          <section className="rounded-2xl border bg-background p-6 shadow-sm lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-xl font-bold">Edit Profile</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {isInactive
                  ? "Profile editing is disabled for inactive accounts."
                  : "Update your profile information below."}
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              {/* Profile Image */}
              <div>
                <label className="mb-3 block text-sm font-semibold">
                  Profile Picture
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt="Profile preview"
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <UserRound className="size-9 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                      <ImagePlus size={16} className="text-green-600" />
                      Profile Image URL
                    </div>

                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/profile.jpg"
                      disabled={isInactive || isSaving}
                      className={inputStyle}
                    />

                    <p className="mt-2 text-xs text-muted-foreground">
                      Paste a publicly accessible image URL.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t" />

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold">
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  disabled={isInactive || isSaving}
                  required
                  maxLength={100}
                  className={inputStyle}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={user.email}
                  disabled
                  className={inputStyle}
                />

                <p className="mt-2 text-xs text-muted-foreground">
                  Email address cannot be changed here.
                </p>
              </div>

              {/* Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Account Role
                </label>

                <input
                  value={role.charAt(0).toUpperCase() + role.slice(1)}
                  disabled
                  className={`${inputStyle} capitalize`}
                />
              </div>

              {/* Submit */}
              <div className="flex justify-end border-t pt-5">
                <button
                  type="submit"
                  disabled={isInactive || isSaving || !name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {isInactive ? (
                    <>
                      <XCircle size={17} />
                      Account Inactive
                    </>
                  ) : isSaving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
