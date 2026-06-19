'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Link, Plus, X, ExternalLink } from 'lucide-react';

interface SubmissionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { submissionDescription: string; submissionLinks?: string[] }) => void;
  isSubmitting?: boolean;
}

export function SubmissionModal({ open, onOpenChange, onSubmit, isSubmitting }: SubmissionModalProps) {
  const [submissionDescription, setSubmissionDescription] = useState('');
  const [links, setLinks] = useState<string[]>(['']);
  const [errors, setErrors] = useState<{ description?: string; links?: string[] }>({});

  const validateForm = () => {
    const newErrors: { description?: string; links?: string[] } = {};

    // Validate description
    if (!submissionDescription.trim()) {
      newErrors.description = 'Work description is required';
    } else if (submissionDescription.length > 2000) {
      newErrors.description = 'Description cannot exceed 2000 characters';
    }

    // Validate links
    const linkErrors: string[] = [];
    links.forEach((link, index) => {
      if (link.trim() && !isValidUrl(link.trim())) {
        linkErrors.push(`Link ${index + 1} is not a valid URL`);
      }
    });

    if (linkErrors.length > 0) {
      newErrors.links = linkErrors;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const addLink = () => {
    setLinks([...links, '']);
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks);
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const validLinks = links.filter(link => link.trim()).map(link => link.trim());
    
    onSubmit({
      submissionDescription: submissionDescription.trim(),
      submissionLinks: validLinks.length > 0 ? validLinks : undefined
    });

    // Reset form
    setSubmissionDescription('');
    setLinks(['']);
    setErrors({});
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onOpenChange(false);
      // Reset form
      setSubmissionDescription('');
      setLinks(['']);
      setErrors({});
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Submit Task</DialogTitle>
          <DialogDescription>
            Provide details about your completed work and any relevant links.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Work Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Work Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe what you completed, implementation details, progress summary, notes, blockers resolved..."
              value={submissionDescription}
              onChange={(e) => setSubmissionDescription(e.target.value)}
              className="min-h-[120px] resize-none"
              disabled={isSubmitting}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description}</p>
            )}
            <p className="text-xs text-gray-500">
              {submissionDescription.length}/2000 characters
            </p>
          </div>

          {/* Task Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Task Links</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLink}
                disabled={isSubmitting}
                className="h-8"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Link
              </Button>
            </div>

            <div className="space-y-2">
              {links.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      placeholder="https://github.com/pr/123, https://figma.com/file/..., https://deployed-link.com"
                      value={link}
                      onChange={(e) => updateLink(index, e.target.value)}
                      disabled={isSubmitting}
                      className={errors.links?.[index] ? 'border-red-500' : ''}
                    />
                    {errors.links?.[index] && (
                      <p className="text-xs text-red-500 absolute -bottom-5 left-0">
                        {errors.links[index]}
                      </p>
                    )}
                  </div>
                  {links.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeLink(index)}
                      disabled={isSubmitting}
                      className="h-10 w-10 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Link Suggestions */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Badge variant="outline" className="justify-start">
                <ExternalLink className="h-3 w-3 mr-1" />
                GitHub PR
              </Badge>
              <Badge variant="outline" className="justify-start">
                <ExternalLink className="h-3 w-3 mr-1" />
                Figma Design
              </Badge>
              <Badge variant="outline" className="justify-start">
                <ExternalLink className="h-3 w-3 mr-1" />
                Google Drive
              </Badge>
              <Badge variant="outline" className="justify-start">
                <ExternalLink className="h-3 w-3 mr-1" />
                Live Demo
              </Badge>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !submissionDescription.trim()}
            className="min-w-[100px]"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Task'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
