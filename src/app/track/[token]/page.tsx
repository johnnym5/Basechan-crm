import Link from "next/link";
import { AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function generateStaticParams() {
  return [{ token: "preview" }];
}

export const dynamicParams = false;

export default async function PublicTrackingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] w-full max-w-2xl items-center justify-center">
        <Card className="w-full rounded-[24px] border border-slate-200 bg-white shadow-sm">
          <CardContent className="space-y-6 p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <AlertCircle className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-400">
                Static Hosting Mode
              </p>
              <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
                Tracking is temporarily disabled
              </h1>
              <p className="text-sm leading-6 text-slate-500">
                This build is configured for static Firebase Hosting only, so the
                token-based tracking flow is not available right now.
              </p>
            </div>

            <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-4 text-left">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Placeholder Token
              </div>
              <p className="mt-2 break-all text-sm font-medium text-slate-700">
                {token}
              </p>
            </div>

            <div className="flex justify-center">
              <Button asChild className="h-10 gap-2 rounded-[8px] bg-blue-600 text-white hover:bg-blue-700">
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
