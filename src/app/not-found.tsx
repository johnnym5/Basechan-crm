import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { GraduationCap } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-4">
      <div className="mb-10 text-center">
        <div className="mx-auto w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-4 transform -rotate-3">
          <GraduationCap className="text-white w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Node Not Found</h1>
        <p className="text-sm font-bold text-[#D4AF37] uppercase tracking-[0.2em] mt-1">basechan crm Terminal Error 404</p>
      </div>

      <div className="max-w-md w-full text-center p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
        <p className="text-slate-500 font-medium mb-8">
          The dossier or operational node you are looking for does not exist in the current terminal session.
        </p>
        <Button asChild className="w-full h-12 text-md font-bold uppercase tracking-widest bg-primary">
          <Link href="/dashboard">Return to Terminal</Link>
        </Button>
      </div>
    </div>
  );
}
