import { AlertTriangle, Database, KeyRound } from "lucide-react";
import { Card } from "@/components/ui/card";

export function SetupBanner() {
  return (
    <Card className="mx-auto my-6 max-w-4xl border-amber-300 bg-amber-50/90 p-5 text-amber-950">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="space-y-2 text-sm">
          <p className="font-bold text-amber-950">
            Supabase Environment Not Connected Yet
          </p>
          <p className="text-amber-900">
            To enable authentication, profiles, 5-question collab posts,
            realtime messaging, and storage:
          </p>
          <ul className="grid gap-1.5 text-xs sm:grid-cols-2">
            <li className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2">
              <KeyRound className="h-4 w-4 text-[#0F3D2E]" />
              <span>
                Copy <code>.env.example</code> to <code>.env.local</code> with
                your Supabase URL & keys
              </span>
            </li>
            <li className="flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2">
              <Database className="h-4 w-4 text-[#0F3D2E]" />
              <span>
                Run <code>supabase/schema.sql</code> and{" "}
                <code>supabase/seed.sql</code> in Supabase SQL Editor
              </span>
            </li>
          </ul>
        </div>
      </div>
    </Card>
  );
}
