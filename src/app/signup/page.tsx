"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Loader2,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { KollabinLogo } from "@/components/shared/kollabin-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, generateBioCode, normalizeHandle } from "@/lib/utils";
import type { AccountType } from "@/types/database";

export default function SignupPage() {
  const router = useRouter();
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [accountType, setAccountType] = useState<AccountType>("influencer");
  const [fullName, setFullName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const ensureUserProfile = async (
    userId: string,
    userEmail: string | null,
    userPhone: string | null
  ) => {
    const supabase = createClient();
    if (!supabase) return;

    const cleanHandle = normalizeHandle(instagramHandle);
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase.from("users").insert({
        id: userId,
        email: userEmail,
        phone: userPhone,
        instagram_handle: cleanHandle,
        full_name: fullName.trim(),
        account_type: accountType,
        bio_verification_code: generateBioCode(),
      });
      if (error) throw error;
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured. Add credentials in .env.local.");
      return;
    }

    const cleanHandle = normalizeHandle(instagramHandle);
    if (!cleanHandle) {
      toast.error("Please enter a valid Instagram handle.");
      return;
    }

    setLoading(true);
    try {
      // Check if handle is already taken
      const { data: handleCheck } = await supabase
        .from("users")
        .select("id")
        .eq("instagram_handle", cleanHandle)
        .maybeSingle();

      if (handleCheck) {
        toast.error(`@${cleanHandle} is already registered on Kollabin.`);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
          data: {
            instagram_handle: cleanHandle,
            account_type: accountType,
            full_name: fullName.trim(),
          },
        },
      });

      if (error) throw error;

      // Supabase returns an empty identities array when email is already registered
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        toast.error(
          "An account with this email already exists. Please log in instead."
        );
        router.push("/login?notice=already_registered");
        return;
      }

      if (data.user && data.session) {
        await ensureUserProfile(data.user.id, data.user.email ?? null, null);
        toast.success("Account created! Let's verify your Instagram.");
        router.push("/onboarding");
        router.refresh();
      } else {
        toast.success(
          "Check your inbox to confirm your email, then complete onboarding!"
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not create account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured. Add credentials in .env.local.");
      return;
    }

    const cleanHandle = normalizeHandle(instagramHandle);
    if (!cleanHandle) {
      toast.error("Please enter a valid Instagram handle.");
      return;
    }

    setLoading(true);
    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone: phone.trim(),
          options: {
            data: {
              instagram_handle: cleanHandle,
              account_type: accountType,
              full_name: fullName.trim(),
            },
          },
        });
        if (error) throw error;
        setOtpSent(true);
        toast.success("Verification SMS code sent!");
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          phone: phone.trim(),
          token: otpCode.trim(),
          type: "sms",
        });
        if (error) throw error;
        if (data.user) {
          await ensureUserProfile(data.user.id, null, data.user.phone ?? phone.trim());
          toast.success("Phone verified! Continuing to onboarding.");
          router.push("/onboarding");
          router.refresh();
        }
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Phone authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#ECFDF5]/60 to-[#F8FAF9] px-4 py-10">
      <div className="mb-6">
        <KollabinLogo size="lg" />
      </div>

      <Card className="w-full max-w-lg p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
            Create your Kollabin profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Exclusive collaboration network for Instagram Creators & Brands
          </p>
        </div>

        {/* Account Type Selector */}
        <div className="mb-5 space-y-2">
          <Label>I am joining as a...</Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType("influencer")}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                accountType === "influencer"
                  ? "border-[#10B981] bg-[#D1FAE5]/40 ring-2 ring-[#10B981]/25"
                  : "border-gray-200 bg-white hover:border-[#10B981]/40"
              )}
            >
              <Sparkles className="h-5 w-5 text-[#10B981]" />
              <span className="text-sm font-bold text-[#0F3D2E]">
                Influencer
              </span>
              <span className="text-xs text-gray-500">
                Creator, UGC artist, or talent
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAccountType("brand")}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                accountType === "brand"
                  ? "border-[#10B981] bg-[#D1FAE5]/40 ring-2 ring-[#10B981]/25"
                  : "border-gray-200 bg-white hover:border-[#10B981]/40"
              )}
            >
              <Building2 className="h-5 w-5 text-[#0F3D2E]" />
              <span className="text-sm font-bold text-[#0F3D2E]">Brand</span>
              <span className="text-xs text-gray-500">
                Company, agency, or D2C label
              </span>
            </button>
          </div>
        </div>

        {/* Shared Required Fields */}
        <div className="mb-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">
              {accountType === "brand" ? "Brand / Company Name" : "Full Name"}
            </Label>
            <Input
              id="fullName"
              placeholder={
                accountType === "brand" ? "e.g. Verdant Botanicals" : "e.g. Maya Lin"
              }
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="igHandle">
              Instagram Handle <span className="text-[#10B981]">*</span>
            </Label>
            <div className="relative">
              <InstagramIcon className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <Input
                id="igHandle"
                className="pl-10"
                placeholder="yourhandle (without @)"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                required
              />
            </div>
            <p className="text-xs text-gray-500">
              Normalized handle:{" "}
              <span className="font-semibold text-[#0F3D2E]">
                @{normalizeHandle(instagramHandle) || "yourhandle"}
              </span>
            </p>
          </div>
        </div>

        <Tabs
          value={authMethod}
          onValueChange={(v) => setAuthMethod(v as "email" | "phone")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email" className="gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              Email
            </TabsTrigger>
            <TabsTrigger value="phone" className="gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              Phone OTP
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email">
            <form onSubmit={handleEmailSignup} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Work or Creator Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password (min 6 chars)</Label>
                <Input
                  id="password"
                  type="password"
                  minLength={6}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                size="lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Continue with Email"
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="phone">
            <form onSubmit={handlePhoneSignup} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number (E.164 format)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+14155552671"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={otpSent}
                  required
                />
              </div>
              {otpSent && (
                <div className="space-y-1.5">
                  <Label htmlFor="otp">6-Digit SMS Code</Label>
                  <Input
                    id="otp"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                </div>
              )}
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                size="lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : otpSent ? (
                  "Verify Code & Continue"
                ) : (
                  "Send SMS Verification Code"
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already on Kollabin?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#0F3D2E] hover:text-[#10B981] hover:underline"
          >
            Log in
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-gray-400">
          By joining, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[#0F3D2E]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[#0F3D2E]">
            Privacy Policy
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
