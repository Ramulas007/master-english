import * as React from 'react';
import { AcademySidebar } from '@/components/academy/AcademySidebar';
import { AcademyBottomNav } from '@/components/academy/AcademyBottomNav';

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F5F5] text-[#181818]">
      <AcademySidebar />
      <main className="flex-1 min-w-0 pb-24 lg:pb-12 animate-in">{children}</main>
      <AcademyBottomNav />
    </div>
  );
}
