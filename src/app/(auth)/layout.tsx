import * as React from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181818] max-md:bg-[#F7F5EF] max-md:text-[#14201B]">
      {/* Distraction-Free Centered Auth Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 max-md:items-start max-md:px-4 max-md:py-5">
        {children}
      </main>
    </div>
  );
}
