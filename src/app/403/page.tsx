import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BrandLogo } from '@/components/BrandLogo';

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background text-foreground max-md:bg-[#F7F5EF] max-md:text-[#14201B] max-md:items-start max-md:px-4 max-md:py-5">
      <Card className="max-w-md w-full p-8 text-center space-y-6 border-border shadow-lg max-md:bg-white max-md:rounded-3xl max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5 max-md:space-y-5">
        {/* Phone app hero: brand on deep green (desktop untouched) */}
        <div className="md:hidden -mx-5 -mt-5 rounded-t-3xl rounded-b-[24px] bg-[#0B3D2E] text-white p-5 pb-6 text-left">
          <Link href="/" aria-label="Master English home" className="inline-flex items-center">
            <BrandLogo variant="dark" className="h-8" />
          </Link>
        </div>

        <div className="h-16 w-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto max-md:rounded-[20px] max-md:bg-rose-50 max-md:text-rose-600 max-md:border max-md:border-rose-200">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-destructive max-md:inline-flex max-md:px-3 max-md:py-1.5 max-md:rounded-full max-md:bg-rose-50 max-md:border max-md:border-rose-200 max-md:text-rose-700">
            403 Forbidden
          </span>
          <h1 className="text-2xl font-black text-foreground max-md:text-[26px] max-md:font-extrabold max-md:text-[#14201B]">Access Restricted</h1>
          <p className="text-sm text-muted-foreground max-md:text-[14px] max-md:leading-relaxed max-md:text-[#5C6B63]">
            You do not have permission to access the Editorial Content Management System. This section is restricted to verified Subject Matter Experts, Reviewers, and Administrators.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="outline" asChild className="w-full sm:w-auto font-bold cursor-pointer max-md:order-2 max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[#14201B] max-md:hover:bg-[#EFF7E4] max-md:hover:text-[#0B3D2E] max-md:px-5 max-md:font-bold">
            <Link href="/dashboard" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Dashboard</span>
            </Link>
          </Button>

          <Button asChild className="w-full sm:w-auto font-bold cursor-pointer max-md:order-1 max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:text-[15px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed">
            <Link href="/" className="gap-2">
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
