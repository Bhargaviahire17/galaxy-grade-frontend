'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';

interface EmployeeDashboardErrorProps {
  error: string;
  onRetry: () => void;
  className?: string;
}

export function EmployeeDashboardError({ error, onRetry, className }: EmployeeDashboardErrorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="p-6"
    >
      <Card className="rounded-2xl border-red-500/30 bg-gradient-to-br from-red-500/10 to-transparent backdrop-blur-lg overflow-hidden">
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 0.1 
              }}
              className="relative"
            >
              {/* Pulsing background ring */}
              <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
              
              {/* Icon container */}
              <div className="relative p-4 rounded-full bg-red-500/20 border border-red-500/30">
                <ShieldAlert className="h-10 w-10 text-red-400" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6"
            >
              <h3 className="text-xl font-semibold text-white font-[family-name:var(--font-orbitron)]">
                Dashboard Error
              </h3>
              <p className="mt-2 text-[#90A1B9] max-w-md">
                We encountered an issue loading your dashboard data. Please try again or contact support if the problem persists.
              </p>
            </motion.div>

            {/* Error details */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4 p-4 rounded-xl bg-[#0B1120]/50 border border-red-500/20 max-w-lg"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-200/80 text-left break-words">
                  {error}
                </p>
              </div>
            </motion.div>

            {/* Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 flex gap-3"
            >
              <Button
                onClick={onRetry}
                className="bg-[#6366F1] hover:bg-[#5558E6] text-white border-none"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
              
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="border-[#314158]/50 text-[#90A1B9] hover:text-white hover:border-[#6366F1]/50"
              >
                Reload Page
              </Button>
            </motion.div>

            {/* Help text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 text-xs text-[#62748E]"
            >
              Error ID: {Math.random().toString(36).substring(2, 15).toUpperCase()}
            </motion.p>
          </div>
        </CardContent>

        {/* Decorative gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-transparent to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default EmployeeDashboardError;
