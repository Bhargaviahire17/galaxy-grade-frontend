'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Task } from '@/lib/types';
import { Clock, Calendar, ExternalLink, User, AlertTriangle, Timer, CheckCircle, Send, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatSafeDate } from '@/lib/date';

interface ApprovalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task;
  onOpenRewardModal: (task: Task) => void;
  onReject: (rejectionReason: string) => void;
  onRequestRevision: (revisionData: { feedbackNote: string }) => void;
  onExtendDueDate: (extensionData: { extendedDueDate: string; extensionReason: string }) => void;
  isRejecting?: boolean;
  isRequestingRevision?: boolean;
  isExtending?: boolean;
}

export function ApprovalModal({ 
  open, 
  onOpenChange, 
  task, 
  onOpenRewardModal,
  onReject, 
  onRequestRevision,
  onExtendDueDate,
  isRejecting,
  isRequestingRevision,
  isExtending
}: ApprovalModalProps) {
  const [activeTab, setActiveTab] = useState<'review' | 'extend'>('review');
  const [rejectionReason, setRejectionReason] = useState('');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [extendedDueDate, setExtendedDueDate] = useState('');
  const [extensionReason, setExtensionReason] = useState('');
  const [showRejectReason, setShowRejectReason] = useState(false);

  const getDurationDisplay = () => {
    if (!task.startedAt) return 'Not started yet';
    if (!task.submittedAt) return null;
    
    const started = new Date(task.startedAt);
    const submitted = new Date(task.submittedAt);
    const diff = submitted.getTime() - started.getTime();
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes > 0 ? minutes + 'm' : ''}`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const getDueDateStatus = () => {
    if (!task.deadline) return { status: 'normal', text: 'Due date not set', color: 'text-slate-400' };
    
    const effectiveDueDate = task.extendedDueDate ? new Date(task.extendedDueDate) : new Date(task.deadline);
    
    if (task.submittedAt) {
      const submittedAt = new Date(task.submittedAt);
      if (submittedAt > effectiveDueDate) {
        const daysLate = Math.floor((submittedAt.getTime() - effectiveDueDate.getTime()) / (1000 * 60 * 60 * 24));
        return {
          status: 'overdue',
          text: `⚠ Submitted late by ${daysLate} day${daysLate !== 1 ? 's' : ''}`,
          color: 'text-red-400'
        };
      }
      return { status: 'normal', text: '✓ Submitted on time', color: 'text-emerald-400' };
    }
    
    const daysUntilDue = Math.ceil((effectiveDueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue <= 0) {
      return { status: 'due-today', text: 'Due today', color: 'text-orange-400' };
    } else if (daysUntilDue <= 2) {
      return { status: 'due-soon', text: `Due in ${daysUntilDue} days`, color: 'text-yellow-400' };
    }
    
    return { status: 'normal', text: `Due in ${daysUntilDue} days`, color: 'text-slate-400' };
  };

  const handleRejectClick = () => {
    setShowRejectReason(true);
  };

  const handleRejectConfirm = () => {
    if (!rejectionReason.trim()) return;
    onReject(rejectionReason.trim());
  };

  const handleCancelReject = () => {
    setShowRejectReason(false);
    setRejectionReason('');
  };

  const handleApprove = () => {
    onOpenRewardModal(task);
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) return;
    onReject(rejectionReason.trim());
  };

  const handleRequestRevision = () => {
    if (!feedbackNote.trim()) return;
    if (onRequestRevision) {
      onRequestRevision({ feedbackNote: feedbackNote.trim() });
    }
  };

  const handleExtendDueDate = () => {
    if (!extendedDueDate || !extensionReason.trim()) return;
    onExtendDueDate({ 
      extendedDueDate, 
      extensionReason: extensionReason.trim() 
    });
  };

  const dueDateStatus = getDueDateStatus();
  const durationDisplay = getDurationDisplay();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col max-h-[90vh] overflow-hidden sm:max-w-4xl p-0 rounded-2xl border border-white/10 bg-[#0B1220]/95 backdrop-blur-xl">
        
        {/* HEADER */}
        <div className="shrink-0 border-b border-white/10 px-6 py-4">
          <DialogHeader className="pb-0">
            <DialogTitle className="text-xl font-bold text-white">Review Task Submission</DialogTitle>
            <DialogDescription className="text-slate-400 mt-1">
              Review the submitted work and take appropriate action
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* TABS */}
        <div className="shrink-0 border-b border-white/10 px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('review')}
              className={cn(
                'px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200',
                activeTab === 'review' 
                  ? 'border-purple-500 text-purple-400 bg-purple-500/10 -mb-px' 
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              )}
            >
              Review Submission
            </button>
            <button
              onClick={() => setActiveTab('extend')}
              className={cn(
                'px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200',
                activeTab === 'extend' 
                  ? 'border-purple-500 text-purple-400 bg-purple-500/10 -mb-px' 
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              )}
            >
              Extend Due Date
            </button>
          </div>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'review' && (
            <div className="space-y-6">
              {/* Task Overview */}
              <Card className="border border-white/10 bg-[#0B1220]/80">
                <CardHeader className="border-b border-white/10">
                  <h3 className="font-semibold text-white">Task Overview</h3>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  <div>
                    <h4 className="font-medium text-white">{task.title}</h4>
                    <p className="text-sm text-slate-400 mt-1">{task.description || 'No description provided'}</p>
                  </div>

                  {/* Task Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      {task.assignedTo && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-300">Assigned to:</span>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="text-[8px] bg-purple-500/20 text-purple-400">
                                {task.assignedTo.name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-slate-400">{task.assignedTo.name}</span>
                          </div>
                        </div>
                      )}
                      
                      {task.assignedBy && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-300">Assigned by:</span>
                          <span className="text-sm text-slate-400">{task.assignedBy.name}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-300">Created:</span>
                        <span className="text-sm text-slate-400">
                          {formatSafeDate(task.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-300">Due Date:</span>
                        <span className="text-sm text-slate-400">
                          {formatSafeDate(task.deadline)}
                        </span>
                      </div>

                      {task.startedAt && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-300">Started at:</span>
                          <span className="text-sm text-slate-400">
                            {formatSafeDate(task.startedAt)}
                          </span>
                        </div>
                      )}

                      {task.submittedAt && (
                        <div className="flex items-center gap-2">
                          <Send className="h-4 w-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-300">Submitted at:</span>
                          <span className="text-sm text-slate-400">
                            {formatSafeDate(task.submittedAt)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Duration and Due Date Status */}
                  <div className="flex flex-wrap items-center gap-4">
                    {durationDisplay && (
                      <div className="flex items-center gap-2">
                        <Timer className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-300">Duration:</span>
                        <span className="text-sm text-purple-400 font-medium">{durationDisplay}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-300">Status:</span>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          'border-2 text-xs',
                          dueDateStatus.color.includes('red') && 'border-red-500/50 text-red-400 bg-red-500/10',
                          dueDateStatus.color.includes('orange') && 'border-orange-500/50 text-orange-400 bg-orange-500/10',
                          dueDateStatus.color.includes('yellow') && 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10',
                          dueDateStatus.color.includes('emerald') && 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10',
                          dueDateStatus.color.includes('slate') && 'border-slate-500/50 text-slate-400 bg-slate-500/10'
                        )}
                      >
                        {dueDateStatus.text}
                      </Badge>
                    </div>
                  </div>

                  {/* Extension Info */}
                  {task.extendedDueDate && (
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-purple-400">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="text-sm font-medium">Due Date Extended</span>
                      </div>
                      <p className="text-sm text-slate-300 mt-1">
                        New due date: {formatSafeDate(task.extendedDueDate)}
                      </p>
                      {task.extensionReason && (
                        <p className="text-sm text-slate-400 mt-1">
                          Reason: {task.extensionReason}
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Submission Details */}
              {(task.submissionDescription || (task.submissionLinks && task.submissionLinks.length > 0)) && (
                <Card className="border border-white/10 bg-[#0B1220]/80">
                  <CardHeader className="border-b border-white/10">
                    <h3 className="font-semibold text-white">Submission Details</h3>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    {task.submissionDescription && (
                      <div>
                        <Label className="text-sm font-medium text-slate-300">Work Description</Label>
                        <div className="mt-2 p-3 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-300">
                          {task.submissionDescription}
                        </div>
                      </div>
                    )}

                    {task.submissionLinks && task.submissionLinks.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium text-slate-300">Submitted Links</Label>
                        <div className="mt-2 space-y-2">
                          {task.submissionLinks.map((link, index) => (
                            <div key={index} className="flex items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-lg">
                              <ExternalLink className="h-4 w-4 text-purple-400" />
                              <a 
                                href={link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-purple-400 hover:text-purple-300 hover:underline truncate"
                              >
                                {new URL(link).hostname}
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Revision Request Section */}
              <Card className="border border-white/10 bg-[#0B1220]/80">
                <CardHeader className="border-b border-white/10">
                  <h3 className="font-semibold text-white">Request Revision</h3>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="feedbackNote" className="text-sm font-medium text-slate-300">
                      Feedback Note <span className="text-red-400">*</span>
                    </Label>
                    <Textarea
                      id="feedbackNote"
                      placeholder="Provide feedback for revision..."
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      className="mt-2 min-h-20 bg-[#111827] border border-purple-500/20 focus:border-purple-500 focus:ring-purple-500/20 text-white placeholder-slate-500"
                      disabled={isRequestingRevision}
                    />
                  </div>
                  <Button
                    onClick={handleRequestRevision}
                    disabled={isRequestingRevision || !feedbackNote.trim()}
                    variant="outline"
                    className="w-full border-orange-500/40 text-orange-400 hover:bg-orange-500/10 bg-transparent"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {isRequestingRevision ? 'Requesting Revision...' : 'Request Revision'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'extend' && (
            <div className="space-y-6">
              <Card className="border border-white/10 bg-[#0B1220]/80">
                <CardHeader className="border-b border-white/10">
                  <h3 className="font-semibold text-white">Extend Due Date</h3>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  {/* Current Due Date Info */}
                  <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-300">Current Due Date:</span>
                    </div>
                    <p className="text-sm text-slate-400">
                      {formatSafeDate(task.deadline)}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="extendedDueDate" className="text-sm font-medium text-slate-300">
                      New Due Date <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="extendedDueDate"
                      type="date"
                      value={extendedDueDate}
                      onChange={(e) => setExtendedDueDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      disabled={isExtending}
                      className="mt-2 bg-[#111827] border border-purple-500/20 focus:border-purple-500 focus:ring-purple-500/20 text-white"
                    />
                  </div>

                  <div>
                    <Label htmlFor="extensionReason" className="text-sm font-medium text-slate-300">
                      Reason for Extension <span className="text-red-400">*</span>
                    </Label>
                    <Textarea
                      id="extensionReason"
                      placeholder="Explain why the due date needs to be extended..."
                      value={extensionReason}
                      onChange={(e) => setExtensionReason(e.target.value)}
                      className="mt-2 min-h-[100px] bg-[#111827] border border-purple-500/20 focus:border-purple-500 focus:ring-purple-500/20 text-white placeholder-slate-500"
                      disabled={isExtending}
                    />
                  </div>

                  <Button
                    onClick={handleExtendDueDate}
                    disabled={isExtending || !extendedDueDate || !extensionReason.trim()}
                    className="w-full bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-400 hover:to-violet-400 text-white border-0"
                  >
                    {isExtending ? 'Extending...' : 'Extend Due Date'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* STICKY FOOTER */}
        <div className="shrink-0 border-t border-white/10 px-6 py-4 bg-[#0B1220]/95">
          
          {/* Rejection Reason Section */}
          {showRejectReason && (
            <div className="space-y-2 rounded-xl border border-red-500/20 bg-red-500/5 p-4 mb-4">
              <Label className="text-sm font-medium text-red-400">Rejection Reason</Label>
              <Textarea
                placeholder="Explain why the task is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="min-h-[100px] bg-[#111827] border border-red-500/20 focus:border-red-500 focus:ring-red-500/20 text-white placeholder-slate-500"
                disabled={isRejecting}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleCancelReject}
                  disabled={isRejecting}
                  className="border-slate-500/40 text-slate-400 hover:bg-slate-500/10 bg-transparent"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleRejectConfirm}
                  disabled={isRejecting || !rejectionReason.trim()}
                  className="bg-red-500 hover:bg-red-600 text-white border-0"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  {isRejecting ? 'Rejecting...' : 'Confirm Reject'}
                </Button>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setActiveTab('extend')}
              className="border-purple-500/40 text-purple-400 hover:bg-purple-500/10 bg-transparent"
            >
              Extend Due Date
            </Button>
            {!showRejectReason && (
              <Button
                variant="outline"
                onClick={handleRejectClick}
                disabled={isRejecting}
                className="border-red-500/40 text-red-400 hover:bg-red-500/10 bg-transparent"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Reject
              </Button>
            )}
            <Button
              onClick={handleApprove}
              className="bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-400 hover:to-violet-400 text-white border-0"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
