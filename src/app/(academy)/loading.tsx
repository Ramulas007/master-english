import { Card } from '@/components/ui/card';

export default function AcademyLoading() {
  return (
    <div role="status" aria-label="Loading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-pulse max-md:space-y-4 max-md:bg-[#F7F5EF]">
      {/* Top Banner Skeleton */}
      <Card className="p-6 sm:p-8 bg-card/60 border-border max-md:rounded-3xl max-md:border-0 max-md:bg-[#0B3D2E] max-md:shadow-[0_12px_28px_rgba(11,61,46,0.18)]">
        <div className="space-y-3 max-w-lg">
          <div className="h-4 w-32 bg-muted max-md:bg-white/25 rounded-md" />
          <div className="h-8 w-64 bg-muted max-md:bg-white/40 rounded-md" />
          <div className="h-4 w-48 bg-muted max-md:bg-white/25 rounded-md" />
        </div>
      </Card>

      {/* Grid Cards Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 bg-card/40 border-border space-y-2 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
            <div className="h-3 w-20 bg-muted rounded-md max-md:bg-[#E7EFE9]" />
            <div className="h-6 w-12 bg-muted rounded-md max-md:bg-[#E7EFE9]" />
            <div className="h-2 w-28 bg-muted rounded-md max-md:bg-[#E7EFE9]" />
          </Card>
        ))}
      </div>

      {/* Content Area Skeleton */}
      <Card className="p-6 bg-card/40 border-border space-y-4 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <div className="h-5 w-44 bg-muted rounded-md max-md:bg-[#E7EFE9]" />
        <div className="space-y-2">
          <div className="h-12 w-full bg-muted/60 rounded-xl max-md:bg-[#F7F5EF] max-md:rounded-2xl" />
          <div className="h-12 w-full bg-muted/60 rounded-xl max-md:bg-[#F7F5EF] max-md:rounded-2xl" />
          <div className="h-12 w-full bg-muted/60 rounded-xl max-md:bg-[#F7F5EF] max-md:rounded-2xl" />
        </div>
      </Card>
    </div>
  );
}
