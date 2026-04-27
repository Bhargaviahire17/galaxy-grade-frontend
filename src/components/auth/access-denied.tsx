'use client';

import { ShieldAlert, Lock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface AccessDeniedProps {
  title?: string;
  description?: string;
  showBackButton?: boolean;
  backUrl?: string;
}

export function AccessDenied({
  title = 'Access Denied',
  description = 'You do not have permission to access this area. This section is restricted to administrators only.',
  showBackButton = true,
  backUrl = '/dashboard',
}: AccessDeniedProps) {
  const router = useRouter();

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-destructive/20 bg-linear-to-br from-destructive/5 to-background">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 relative">
              <div className="absolute inset-0 bg-destructive/20 blur-xl rounded-full" />
              <div className="relative bg-destructive/10 rounded-full p-4 w-20 h-20 mx-auto flex items-center justify-center">
                <ShieldAlert className="w-10 h-10 text-destructive" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-destructive">
              {title}
            </CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10">
              <Lock className="w-5 h-5 text-destructive shrink-0" />
              <p className="text-sm text-muted-foreground">
                Required: <span className="font-medium text-foreground">ADMIN</span> role
              </p>
            </div>

            {showBackButton && (
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => router.push(backUrl)}
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
