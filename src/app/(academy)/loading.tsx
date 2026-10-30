import { Card } from '@/components/ui/card';

export default function AcademyLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-pulse">
      {/* Top Banner Skeleton */}
      <Card className="p-6 sm:p-8 bg-card/60 border-border">
        <div className="space-y-3 max-w-lg">
          <div className="h-4 w-32 bg-muted rounded-md" />
          <div className="h-8 w-64 bg-muted rounded-md" />
          <div className="h-4 w-48 bg-muted rounded-md" />
        </div>
      </Card>

      {/* Grid Cards Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-4 bg-card/40 border-border space-y-2">
            <div className="h-3 w-20 bg-muted rounded-md" />
            <div className="h-6 w-12 bg-muted rounded-md" />
            <div className="h-2 w-28 bg-muted rounded-md" />
          </Card>
        ))}
      </div>

      {/* Content Area Skeleton */}
      <Card className="p-6 bg-card/40 border-border space-y-4">
        <div className="h-5 w-44 bg-muted rounded-md" />
        <div className="space-y-2">
          <div className="h-12 w-full bg-muted/60 rounded-xl" />
          <div className="h-12 w-full bg-muted/60 rounded-xl" />
          <div className="h-12 w-full bg-muted/60 rounded-xl" />
        </div>
      </Card>
    </div>
  );
}
