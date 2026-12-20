"use client";

import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useCart } from "@/context/CartContext";
import { signOut, useSession } from "@/lib/auth-client";

type UserRole = "user" | "customer" | "manager" | "admin";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: UserRole;
};

function getDashboardPath(role?: UserRole) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "manager":
      return "/dashboard/manager";
    default:
      return "/dashboard/customer";
  }
}

export function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const { cartCount } = useCart();

  const user = session?.user as AuthUser | undefined;
  const isLoggedIn = !!user;

  const isCustomer = isLoggedIn && user.role === "customer";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);

  const dashboardPath = getDashboardPath(user?.role);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;

      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        !mobileButtonRef.current?.contains(target)
      ) {
        setMobileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const scrollToHero = () => {
    closeMenus();

    document.getElementById("hero")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const { error } = await signOut();

      if (error) {
        throw new Error("Logout failed");
      }

      setMobileOpen(false);
      setProfileOpen(false);

      toast.success("Logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    ...(isLoggedIn ? [{ name: "Dashboard", href: dashboardPath }] : []),
  ];

  return (
    <header className="sticky top-0 z-90 border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={(e) => {
            if (window.location.pathname === "/") {
              e.preventDefault();
              scrollToHero();
            } else {
              closeMenus();
            }
          }}
          className="flex shrink-0 items-center gap-2">
          <Image
            src="/images/hero/greenBasket.png"
            alt="GreenBasket Logo"
            width={42}
            height={42}
            priority
            className="size-10 object-contain"
          />

          <span className="text-xl font-bold tracking-tight text-green-600 sm:text-2xl">
            GreenBasket
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (link.name === "Home" && window.location.pathname === "/") {
                  e.preventDefault();
                  scrollToHero();
                } else {
                  closeMenus();
                }
              }}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-green-600">
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <ThemeToggle />

          {/* Cart - Customer Only */}
          {isCustomer && (
            <Link
              href="/dashboard/customer/cart"
              onClick={closeMenus}
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative rounded-md p-2 transition-colors hover:bg-muted">
              <ShoppingCart className="size-5" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-semibold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Authentication */}
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-md bg-muted" />
          ) : isLoggedIn ? (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex cursor-pointer items-center gap-2 rounded-full border p-1 pr-3 transition-colors hover:bg-muted">
                <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "Profile"}
                      width={32}
                      height={32}
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound className="size-5" />
                  )}
                </div>

                <span className="max-w-28 truncate text-sm font-medium">
                  {user.name || "My Account"}
                </span>

                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border bg-background p-2 shadow-lg">
                  <div className="border-b px-2 py-1">
                    <div className="flex flex-col gap-1">
                      <p className="truncate text-sm font-semibold">
                        {user.name}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>

                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-medium capitalize text-green-600 dark:text-green-400">
                          <span className="size-1.5 rounded-full bg-green-500" />
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    onClick={closeMenus}
                    className="flex items-center mt-1 gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted">
                    <UserRound className="size-4" />
                    My Profile
                  </Link>

                  <Link
                    href={dashboardPath}
                    onClick={closeMenus}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted">
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950">
                    <LogOut className="size-4" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium transition-colors hover:text-green-600">
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />

          {/* Cart - Customer Only */}
          {isCustomer && (
            <Link
              href="/dashboard/customer/cart"
              onClick={closeMenus}
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative rounded-md p-2">
              <ShoppingCart className="size-5" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-semibold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          <button
            ref={mobileButtonRef}
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-md p-2 transition-colors hover:bg-muted">
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="border-t bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  if (
                    link.name === "Home" &&
                    window.location.pathname === "/"
                  ) {
                    e.preventDefault();
                    scrollToHero();
                  } else {
                    closeMenus();
                  }
                }}
                className="rounded-md px-3 py-3 text-sm font-medium transition-colors hover:bg-muted hover:text-green-600">
                {link.name}
              </Link>
            ))}

            {!isPending && (
              <>
                {isLoggedIn ? (
                  <>
                    <div className="my-2 border-t" />

                    <div className="flex items-center gap-3 px-3 py-2">
                      <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                        {user.image ? (
                          <Image
                            src={user.image}
                            alt={user.name || "Profile"}
                            width={36}
                            height={36}
                            className="size-full object-cover"
                          />
                        ) : (
                          <UserRound className="size-5" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <p className="truncate text-sm font-semibold leading-tight">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>

                        <div className="pt-1">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-green-500/10 px-2 py-1 text-[11px] font-semibold capitalize text-green-600 dark:text-green-400">
                            <span className="size-1.5 rounded-full bg-green-500" />
                            {user.role}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      href="/profile"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-md px-3 py-3 text-sm hover:bg-muted">
                      <UserRound className="size-4" />
                      My Profile
                    </Link>

                    <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="flex items-center gap-2 rounded-md px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950">
                      <LogOut className="size-4" />
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="my-2 border-t" />

                    <Link
                      href="/login"
                      onClick={closeMenus}
                      className="rounded-md px-3 py-3 text-sm font-medium hover:bg-muted">
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMenus}
                      className="rounded-md bg-green-600 px-3 py-3 text-sm font-medium text-white hover:bg-green-700">
                      Register
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
