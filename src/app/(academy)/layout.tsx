import * as React from 'react';
import { AcademyHeader } from '@/components/academy/AcademyHeader';
import { AcademySidebar } from '@/components/academy/AcademySidebar';
import { AcademyBottomNav } from '@/components/academy/AcademyBottomNav';

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <AcademyHeader />
      <AcademySidebar />
      <main className="flex-1 pb-20 lg:pb-10 animate-in">{children}</main>
      <AcademyBottomNav />
    </div>
  );
}
