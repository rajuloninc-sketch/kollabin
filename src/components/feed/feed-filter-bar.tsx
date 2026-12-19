"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search, X } from "lucide-react";
import { FOLLOWER_RANGES, NICHES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function FeedFilterBar({
  defaultTab,
}: {
  defaultTab?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [niche, setNiche] = useState(searchParams.get("niche") || "all");
  const [accountType, setAccountType] = useState(
    searchParams.get("type") || "all"
  );
  const [followerRange, setFollowerRange] = useState(
    searchParams.get("followers") || "all"
  );
  const [location, setLocation] = useState(searchParams.get("location") || "");

  const applyFilters = (overrides?: Record<string, string>) => {
    const params = new URLSearchParams();
    const tab = defaultTab || searchParams.get("tab");
    if (tab) params.set("tab", tab);

    const vals = {
      q: search.trim(),
      niche,
      type: accountType,
      followers: followerRange,
      location: location.trim(),
      ...overrides,
    };

    if (vals.q) params.set("q", vals.q);
    if (vals.niche && vals.niche !== "all") params.set("niche", vals.niche);
    if (vals.type && vals.type !== "all") params.set("type", vals.type);
    if (vals.followers && vals.followers !== "all")
      params.set("followers", vals.followers);
    if (vals.location) params.set("location", vals.location);

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleReset = () => {
    setSearch("");
    setNiche("all");
    setAccountType("all");
    setFollowerRange("all");
    setLocation("");
    router.push(defaultTab ? `${pathname}?tab=${defaultTab}` : pathname);
  };

  const hasFilters =
    search ||
    niche !== "all" ||
    accountType !== "all" ||
    followerRange !== "all" ||
    location;

  return (
    <Card className="p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="space-y-3"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <Input
              className="pl-10"
              placeholder="Search @handle, keywords, deliverables, or niche..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="relative sm:w-48">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <Input
              className="pl-10"
              placeholder="Location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <Button type="submit" variant="default">
            Filter
          </Button>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleReset}
              title="Clear filters"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <Select
            value={niche}
            onValueChange={(v) => {
              setNiche(v);
              applyFilters({ niche: v });
            }}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Niches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Niches</SelectItem>
              {NICHES.map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={accountType}
            onValueChange={(v) => {
              setAccountType(v);
              applyFilters({ type: v });
            }}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="All Account Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Influencers & Brands</SelectItem>
              <SelectItem value="influencer">Influencers Only</SelectItem>
              <SelectItem value="brand">Brands Only</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={followerRange}
            onValueChange={(v) => {
              setFollowerRange(v);
              applyFilters({ followers: v });
            }}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Any Follower Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Follower Range</SelectItem>
              {FOLLOWER_RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {r} followers
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </form>
    </Card>
  );
}
