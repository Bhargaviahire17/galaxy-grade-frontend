'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore, Notification, NotificationType, NotificationPriority } from '@/stores/notifications.store';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Configuration constants for production safety
const MAX_RECONNECT_ATTEMPTS = 5;
const INITIAL_RECONNECT_DELAY = 2000;
const MAX_RECONNECT_DELAY = 30000;
const CONNECTION_TIMEOUT = 10000;

interface UseSocketNotificationsOptions {
  onNotification?: (notification: Notification) => void;
  onConnect?: () => void;
  onDisconnect?: (reason: string) => void;
  onReconnecting?: (attempt: number) => void;
  onConnectionFailed?: () => void;
  onSessionReplaced?: () => void;
}

interface UseSocketNotificationsReturn {
  isConnected: boolean;
  isConnecting: boolean;
  socket: Socket | null;
  reconnectAttempt: number;
  connectionError: string | null;
  manuallyReconnect: () => void;
}

export function useSocketNotifications(
  options: UseSocketNotificationsOptions = {}
): UseSocketNotificationsReturn {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const userId = user?.id;
  const userRole = user?.role;
  const tenantId = user?.tenantId;
  
  const addNotification = useNotificationsStore((s) => s.addNotification);
  const socketRef = useRef<Socket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const { 
    onNotification, 
    onConnect, 
    onDisconnect, 
    onReconnecting, 
    onConnectionFailed,
    onSessionReplaced 
  } = options;

  /**
   * Calculate exponential backoff delay
   */
  const getReconnectDelay = useCallback((attempt: number): number => {
    const delay = Math.min(
      INITIAL_RECONNECT_DELAY * Math.pow(2, attempt),
      MAX_RECONNECT_DELAY
    );
    // Add random jitter to prevent thundering herd
    return delay + Math.random() * 1000;
  }, []);

  /**
   * Disconnect socket safely
   */
  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    
    if (socketRef.current) {
      // Remove all listeners before disconnect to prevent memory leaks
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    reconnectAttemptsRef.current = 0;
    if (isMountedRef.current) {
      setReconnectAttempt(0);
      setIsConnected(false);
      setIsConnecting(false);
    }
  }, []);

  /**
   * Connect to socket server
   */
  const connect = useCallback(() => {
    // Guard: Required auth data must be present
    if (!userId || !token) {
      console.debug('[Socket] Skipping connection: missing userId or token');
      return;
    }

    // Guard: Prevent multiple simultaneous connection attempts
    if (isConnecting || socketRef.current?.connected) {
      console.debug('[Socket] Already connected or connecting');
      return;
    }

    // Guard: Max reconnection attempts reached
    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      console.warn('[Socket] Max reconnection attempts reached, stopping retries');
      if (isMountedRef.current) {
        setConnectionError('Connection failed after maximum retry attempts');
      }
      onConnectionFailed?.();
      return;
    }

    if (isMountedRef.current) {
      setIsConnecting(true);
      setConnectionError(null);
    }

    console.log('[Socket] Connecting to notifications namespace...');

    const socket = io(`${SOCKET_URL}/notifications`, {
      auth: { 
        userId,
        token,
        role: userRole,
        tenantId
      },
      transports: ['websocket', 'polling'],
      reconnection: false, // We handle reconnection manually for better control
      timeout: CONNECTION_TIMEOUT,
      autoConnect: true,
    });

    socketRef.current = socket;

    // Connection established
    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
      reconnectAttemptsRef.current = 0;
      
      if (isMountedRef.current) {
        setIsConnected(true);
        setIsConnecting(false);
        setReconnectAttempt(0);
        setConnectionError(null);
      }
      
      onConnect?.();
    });

    // Server confirmed connection with metadata
    socket.on('connected', (data: { success?: boolean; message?: string; sessionId?: string }) => {
      console.log('[Socket] Server confirmed connection:', data);
    });

    // Disconnected
    socket.on('disconnect', (reason: string) => {
      console.log('[Socket] Disconnected:', reason);
      
      if (isMountedRef.current) {
        setIsConnected(false);
        setIsConnecting(false);
      }
      
      onDisconnect?.(reason);

      // Auto-reconnect on certain disconnect reasons
      const shouldReconnect = ['transport close', 'transport error', 'ping timeout'].includes(reason);
      
      if (shouldReconnect && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS && isMountedRef.current) {
        const delay = getReconnectDelay(reconnectAttemptsRef.current);
        console.log(`[Socket] Will attempt reconnect ${reconnectAttemptsRef.current + 1}/${MAX_RECONNECT_ATTEMPTS} in ${delay}ms`);
        
        reconnectTimerRef.current = setTimeout(() => {
          reconnectAttemptsRef.current++;
          if (isMountedRef.current) {
            setReconnectAttempt(reconnectAttemptsRef.current);
          }
          onReconnecting?.(reconnectAttemptsRef.current);
          connect();
        }, delay);
      } else if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
        if (isMountedRef.current) {
          setConnectionError('Connection lost and max retries reached');
        }
        onConnectionFailed?.();
      }
    });

    // Connection error
    socket.on('connect_error', (error: Error) => {
      console.error('[Socket] Connection error:', error.message);
      
      if (isMountedRef.current) {
        setIsConnecting(false);
        setConnectionError(error.message);
      }

      reconnectAttemptsRef.current++;
      
      if (isMountedRef.current) {
        setReconnectAttempt(reconnectAttemptsRef.current);
      }

      if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
        console.warn('[Socket] Max reconnection attempts reached after errors');
        disconnect();
        onConnectionFailed?.();
      } else {
        onReconnecting?.(reconnectAttemptsRef.current);
        
        // Schedule reconnection with exponential backoff
        const delay = getReconnectDelay(reconnectAttemptsRef.current);
        reconnectTimerRef.current = setTimeout(() => {
          connect();
        }, delay);
      }
    });

    // Server error message
    socket.on('error', (data: { message?: string; code?: string }) => {
      console.error('[Socket] Server error:', data);
      
      if (isMountedRef.current) {
        setConnectionError(data.message || 'Server error');
      }

      // Handle specific error codes
      if (data.code === 'AUTH_REQUIRED' || data.code === 'INVALID_TOKEN') {
        console.warn('[Socket] Authentication failed, stopping reconnection attempts');
        disconnect();
        if (isMountedRef.current) {
          setConnectionError('Authentication failed. Please log in again.');
        }
      }
      
      if (data.code === 'RATE_LIMITED') {
        console.warn('[Socket] Rate limited by server');
        // Wait longer before retry
        const delay = MAX_RECONNECT_DELAY;
        reconnectTimerRef.current = setTimeout(() => {
          reconnectAttemptsRef.current = 0; // Reset counter after long wait
          connect();
        }, delay);
      }
    });

    // Session replaced (another device connected)
    socket.on('session_replaced', (data: { message?: string }) => {
      console.warn('[Socket] Session replaced:', data);
      disconnect();
      if (isMountedRef.current) {
        setConnectionError('Session opened on another device');
      }
      onSessionReplaced?.();
    });

    // Force disconnect from server
    socket.on('force_disconnect', (data: { reason?: string }) => {
      console.warn('[Socket] Force disconnected by server:', data);
      disconnect();
      if (isMountedRef.current) {
        setConnectionError(data.reason || 'Disconnected by server');
      }
    });

    // Notification received
    socket.on('notification', (data: Partial<Notification> & { 
      title?: string; 
      message?: string; 
      actionUrl?: string;
      priority?: NotificationPriority;
    }) => {
      // Deduplication check
      const currentNotifications = useNotificationsStore.getState().notifications;
      const exists = currentNotifications.some((n) => n.id === data.id);
      if (exists) {
        console.debug('[Socket] Duplicate notification ignored:', data.id);
        return;
      }

      const notification: Notification = {
        id: data.id ?? crypto.randomUUID(),
        userId: data.userId ?? userId ?? '',
        tenantId: data.tenantId ?? tenantId ?? '',
        type: (data.type as NotificationType) ?? NotificationType.SYSTEM_ANNOUNCEMENT,
        priority: data.priority ?? NotificationPriority.NORMAL,
        title: data.title,
        message: data.message ?? '',
        isRead: false,
        createdAt: data.createdAt ?? new Date().toISOString(),
        referenceId: data.referenceId,
        referenceType: data.referenceType,
      };

      // Add to store
      addNotification(notification);
      
      // Call callback if provided
      onNotification?.(notification);
    });

    // Cleanup function
    return () => {
      disconnect();
    };
  }, [
    userId, 
    token, 
    userRole, 
    tenantId, 
    addNotification, 
    onNotification, 
    onConnect, 
    onDisconnect, 
    onReconnecting,
    onConnectionFailed,
    onSessionReplaced,
    getReconnectDelay,
    disconnect,
    isConnecting
  ]);

  // Manual reconnect function
  const manuallyReconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    setReconnectAttempt(0);
    setConnectionError(null);
    
    // Small delay to ensure clean state
    setTimeout(() => {
      connect();
    }, 100);
  }, [connect, disconnect]);

  // Effect for initial connection and cleanup
  useEffect(() => {
    isMountedRef.current = true;
    
    // Small delay to avoid rapid connect/disconnect during auth state changes
    const timer = setTimeout(() => {
      if (isMountedRef.current) {
        connect();
      }
    }, 100);

    return () => {
      isMountedRef.current = false;
      clearTimeout(timer);
      disconnect();
    };
  }, [connect, disconnect]);

  // Handle auth state changes
  useEffect(() => {
    // If auth changes (logout/login), reconnect with new credentials
    if (userId && token && !isConnected && !isConnecting && reconnectAttemptsRef.current === 0) {
      connect();
    }
  }, [userId, token, isConnected, isConnecting, connect]);

  return {
    isConnected,
    isConnecting,
    socket: socketRef.current,
    reconnectAttempt,
    connectionError,
    manuallyReconnect,
  };
}
