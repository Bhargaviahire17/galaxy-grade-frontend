'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Award, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarCategory {
  name: string;
  stars: number;
  maxStars: number;
  color: string;
}

interface StarsByCategoryProps {
  categories: StarCategory[] | null;
  isLoading?: boolean;
}

const categoryColors: Record<string, { bar: string; text: string }> = {
  'Project Delivery': { bar: 'bg-[#6366F1]', text: 'text-[#6366F1]' },
  'Upskilling': { bar: 'bg-[#8B5CF6]', text: 'text-[#8B5CF6]' },
  'Client Interviews': { bar: 'bg-[#06B6D4]', text: 'text-[#06B6D4]' },
  'Team Activities': { bar: 'bg-[#EC4899]', text: 'text-[#EC4899]' },
  'Innovation': { bar: 'bg-[#F59E0B]', text: 'text-[#F59E0B]' },
};

export function StarsByCategory({ categories, isLoading }: StarsByCategoryProps) {
  if (isLoading) {
    return (
      <Card className="h-100">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-orbitron flex items-center gap-2">
            <Award className="h-5 w-5 text-[#F59E0B]" />
            Stars by Category
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-75">
          <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
        </CardContent>
      </Card>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <Card className="h-100">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-orbitron flex items-center gap-2">
            <Award className="h-5 w-5 text-[#F59E0B]" />
            Stars by Category
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-48 text-center gap-2">
          <Award className="h-8 w-8 text-[#314158]" />
          <p className="text-sm text-[#62748E]">No star data yet — start by assigning stars 🚀</p>
        </CardContent>
      </Card>
    );
  }

  const total = categories.reduce((s, c) => s + c.stars, 0);

  return (
    <Card className="h-100">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-orbitron flex items-center gap-2">
          <Award className="h-5 w-5 text-[#F59E0B]" />
          Stars by Category
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {categories.map((category) => {
            const colors = categoryColors[category.name] || { bar: 'bg-[#6366F1]', text: 'text-[#6366F1]' };
            const percentage = category.maxStars > 0 ? Math.round((category.stars / category.maxStars) * 100) : 0;
            const pctOfTotal = total > 0 ? Math.round((category.stars / total) * 100) : 0;

            return (
              <div key={category.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#90A1B9] font-space-grotesk">{category.name}</span>
                  <span className={cn('font-semibold font-orbitron', colors.text)}>
                    {category.stars} stars ({pctOfTotal}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-[#1E293B] rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', colors.bar)}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
