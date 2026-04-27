'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Building2, Globe, User, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { AdminCredentialsModal } from '@/components/super-admin/tenants/admin-credentials-modal';
import type { CreateTenantDto, AdminCredentials } from '@/services/tenants.service';

const createTenantSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  domain: z.string()
    .min(2, 'Domain must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Domain can only contain lowercase letters, numbers, and hyphens'),
  adminName: z.string().min(2, 'Admin name must be at least 2 characters'),
  adminEmail: z.string().email('Invalid email address'),
});

type CreateTenantFormData = z.infer<typeof createTenantSchema>;

interface CreateTenantFormProps {
  onSubmit: (data: CreateTenantDto) => Promise<{ success: boolean; error?: string; tenant?: any; admin?: AdminCredentials }>;
}

export function CreateTenantForm({ onSubmit }: CreateTenantFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState<AdminCredentials | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CreateTenantFormData>({
    resolver: zodResolver(createTenantSchema),
    defaultValues: {
      name: '',
      domain: '',
      adminName: '',
      adminEmail: '',
    },
  });

  const domainValue = watch('domain');

  const handleFormSubmit = async (data: CreateTenantFormData) => {
    setIsSubmitting(true);

    const result = await onSubmit(data);

    if (result.success) {
      toast.success('Organization created successfully');
      if (result.admin) {
        setAdminCredentials(result.admin);
      } else {
        setTimeout(() => router.push('/super-admin/tenants'), 300);
      }
    } else {
      toast.error('Failed to create organization', {
        description: result.error || 'Please try again.',
      });
    }
    setIsSubmitting(false);
  };

  const handleCredentialsClose = () => {
    setAdminCredentials(null);
    router.push('/super-admin/tenants');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <AdminCredentialsModal
        credentials={adminCredentials}
        onClose={handleCredentialsClose}
      />
      <Button
        variant="ghost"
        className="mb-6 text-[#90A1B9] hover:text-white"
        onClick={() => router.back()}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Organizations
      </Button>

      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-xl font-medium text-white flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Building2 className="h-5 w-5 text-blue-400" />
            </div>
            Create New Organization
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Organization Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#90A1B9] uppercase tracking-wider">
                Organization Details
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white">
                  Organization Name
                </Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="e.g., Acme Corporation"
                  className={cn(
                    'bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50',
                    errors.name && 'border-red-500/50 focus:border-red-500/50'
                  )}
                />
                {errors.name && (
                  <p className="text-xs text-red-400">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="domain" className="text-white">
                  Domain
                </Label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#90A1B9]" />
                    <Input
                      id="domain"
                      {...register('domain')}
                      placeholder="acme"
                      className={cn(
                        'pl-10 bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50',
                        errors.domain && 'border-red-500/50 focus:border-red-500/50'
                      )}
                    />
                  </div>
                  <span className="text-[#90A1B9] whitespace-nowrap">.galaxygrade.com</span>
                </div>
                {errors.domain && (
                  <p className="text-xs text-red-400">{errors.domain.message}</p>
                )}
                {domainValue && !errors.domain && (
                  <p className="text-xs text-emerald-400">
                    https://{domainValue}.galaxygrade.com
                  </p>
                )}
              </div>
            </div>

            {/* Admin Account */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <h3 className="text-sm font-semibold text-[#90A1B9] uppercase tracking-wider">
                Administrator Account
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="adminName" className="text-white">
                  Admin Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#90A1B9]" />
                  <Input
                    id="adminName"
                    {...register('adminName')}
                    placeholder="John Doe"
                    className={cn(
                      'pl-10 bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50',
                      errors.adminName && 'border-red-500/50 focus:border-red-500/50'
                    )}
                  />
                </div>
                {errors.adminName && (
                  <p className="text-xs text-red-400">{errors.adminName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail" className="text-white">
                  Admin Email
                </Label>
                <Input
                  id="adminEmail"
                  type="email"
                  {...register('adminEmail')}
                  placeholder="admin@company.com"
                  className={cn(
                    'bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50',
                    errors.adminEmail && 'border-red-500/50 focus:border-red-500/50'
                  )}
                />
                {errors.adminEmail && (
                  <p className="text-xs text-red-400">{errors.adminEmail.message}</p>
                )}
                <p className="text-xs text-[#90A1B9]">
                  A secure password will be auto-generated and sent to this email.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-white/5">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="border-white/10 text-white hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Building2 className="mr-2 h-4 w-4" />
                    Create Organization
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
