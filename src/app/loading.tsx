import Image from "next/image";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading GreenBasket"
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-white dark:bg-gray-950">
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Outer Spinner */}
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-green-100 border-t-green-600 dark:border-green-950 dark:border-t-green-500" />

        {/* Logo */}
        <Image
          src="/images/hero/greenBasket.png"
          alt="GreenBasket"
          width={52}
          height={52}
          className="object-contain"
          priority
        />
      </div>

      <h2 className="mt-6 text-2xl font-bold text-green-600 dark:text-green-500">
        GreenBasket
      </h2>

      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Loading your fresh experience...
      </p>

      {/* Animated Dots */}
      <div className="mt-4 flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 animate-bounce rounded-full bg-green-600" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-green-600 [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-green-600 [animation-delay:300ms]" />
      </div>
    </div>
  );
}
