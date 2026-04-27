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
      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm h-100">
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

  const displayCategories = categories || [
    { name: 'Project Delivery', stars: 18, maxStars: 25, color: '#6366F1' },
    { name: 'Upskilling', stars: 15, maxStars: 20, color: '#8B5CF6' },
    { name: 'Client Interviews', stars: 8, maxStars: 15, color: '#06B6D4' },
    { name: 'Team Activities', stars: 6, maxStars: 12, color: '#EC4899' },
    { name: 'Innovation', stars: 3, maxStars: 10, color: '#F59E0B' },
  ];

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm h-100">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-orbitron flex items-center gap-2">
          <Award className="h-5 w-5 text-[#F59E0B]" />
          Stars by Category
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayCategories.map((category) => {
            const colors = categoryColors[category.name] || { bar: 'bg-[#6366F1]', text: 'text-[#6366F1]' };
            const percentage = (category.stars / category.maxStars) * 100;
            
            return (
              <div key={category.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#90A1B9] font-space-grotesk">{category.name}</span>
                  <span className={cn('font-semibold font-orbitron', colors.text)}>
                    {category.stars} stars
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
