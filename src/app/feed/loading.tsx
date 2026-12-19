import { Skeleton } from "@/components/ui/skeleton";

export default function FeedLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAF9]">
      <div className="h-16 border-b border-gray-200 bg-white" />
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
        <div className="space-y-4 lg:col-span-6">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
        <div className="hidden lg:col-span-3 lg:block space-y-3">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      </main>
    </div>
  );
}
