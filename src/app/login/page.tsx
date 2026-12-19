"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { KollabinLogo } from "@/components/shared/kollabin-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const errorParam = searchParams.get("error");
  const noticeParam = searchParams.get("notice");

  const noticeMessage =
    noticeParam === "confirm_login"
      ? "Your email has been verified (or the link was opened in a different browser). Please sign in with your email and password below."
      : noticeParam === "link_expired_or_used"
      ? "That confirmation link was already used or expired. If you already confirmed your email, simply sign in below — or use Forgot Password if needed."
      : noticeParam === "already_registered"
      ? "This email is already registered on Kollabin. Sign in below or reset your password."
      : noticeParam === "password_updated"
      ? "Your password was updated! Sign in with your new password."
      : null;

  const errorMessage =
    errorParam === "auth_callback_failed"
      ? "We couldn't complete the link automatically. Please log in with your email and password."
      : errorParam
      ? decodeURIComponent(errorParam)
      : null;

  const redirectAfterLogin = async (userId: string) => {
    const supabase = createClient();
    if (!supabase) return;

    const { data: profile } = await supabase
      .from("users")
      .select("onboarding_completed")
      .eq("id", userId)
      .maybeSingle();

    if (!profile || !profile.onboarding_completed) {
      router.push("/onboarding");
    } else {
      router.push("/feed");
    }
    router.refresh();
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured. Add credentials in .env.local.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (data.user) {
        toast.success("Welcome back to Kollabin!");
        await redirectAfterLogin(data.user.id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const supabase = createClient();
    if (!supabase) return;
    if (!email.trim()) {
      toast.error("Enter your email address above first, then click Forgot password.");
      return;
    }

    setSendingReset(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });
      if (error) throw error;
      toast.success("Password reset link sent! Check your email.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send reset email."
      );
    } finally {
      setSendingReset(false);
    }
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured. Add credentials in .env.local.");
      return;
    }

    setLoading(true);
    try {
      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone: phone.trim(),
        });
        if (error) throw error;
        setOtpSent(true);
        toast.success("OTP code sent to your phone!");
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          phone: phone.trim(),
          token: otpCode.trim(),
          type: "sms",
        });
        if (error) throw error;
        if (data.user) {
          toast.success("Welcome back!");
          await redirectAfterLogin(data.user.id);
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Phone login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Sign in to manage your collaborations &amp; messages
        </p>
      </div>

      {noticeMessage && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] p-3.5 text-xs text-[#0F3D2E]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          <p>{noticeMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{errorMessage}</p>
        </div>
      )}

      <Tabs
        value={method}
        onValueChange={(v) => setMethod(v as "email" | "phone")}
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
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={sendingReset}
                  className="text-xs font-semibold text-[#10B981] hover:underline cursor-pointer"
                >
                  {sendingReset ? "Sending..." : "Forgot password?"}
                </button>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              variant="default"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Log In"
              )}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="phone">
          <form onSubmit={handlePhoneLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number (E.164)</Label>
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
                <Label htmlFor="otp">SMS Code</Label>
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
              variant="default"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : otpSent ? (
                "Verify & Log In"
              ) : (
                "Send Login Code"
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <p className="mt-6 text-center text-sm text-gray-500">
        New to Kollabin?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#0F3D2E] hover:text-[#10B981] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#ECFDF5]/60 to-[#F8FAF9] px-4 py-10">
      <div className="mb-6">
        <KollabinLogo size="lg" />
      </div>
      <Suspense
        fallback={
          <Card className="w-full max-w-md p-8 text-center text-sm text-gray-500">
            Loading...
          </Card>
        }
      >
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
