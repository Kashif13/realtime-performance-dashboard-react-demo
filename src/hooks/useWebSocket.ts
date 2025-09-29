import { useEffect, useRef } from 'react';
import { MetricsPayload } from '@/types/metrics';

/**
 * Custom hook to establish a WebSocket connection and emit incoming data
 * via a callback. Automatically attempts to reconnect on close.
 * @param url WebSocket URL to connect to
 * @param onData Callback invoked with each parsed MetricsPayload
 */
export function useWebSocket(
  url: string,
  onData: (data: MetricsPayload) => void,
  paused = false
): void {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A ref to track the latest paused state to avoid stale closures in event handlers
  const pausedRef = useRef<boolean>(paused);

  // Update paused ref whenever the prop changes
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    // If no URL provided or paused, clean up any existing socket and timers
    if (!url || paused) {
      // close existing socket gracefully
      if (socketRef.current) {
        try {
          socketRef.current.close(1000, 'Paused by client');
        } catch {
          /* ignore */
        }
        socketRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      return;
    }

    function connect() {
      const socket = new WebSocket(url);
      socketRef.current = socket;
      socket.onmessage = (event) => {
        // Ignore messages if paused
        if (pausedRef.current) return;
        try {
          const parsed: MetricsPayload = JSON.parse(event.data);
          onData(parsed);
        } catch (e) {
          // Silently ignore invalid JSON
          console.error('Invalid data received from WebSocket', e);
        }
      };
      socket.onclose = () => {
        socketRef.current = null;
        // Schedule reconnection only if not paused
        if (!pausedRef.current) {
          reconnectTimeoutRef.current = setTimeout(connect, 2000);
        }
      };
      socket.onerror = (err) => {
        console.error('WebSocket error', err);
        try {
          socket.close();
        } catch {
          /* ignore */
        }
      };
    }
    connect();
    return () => {
      // Clean up on unmount or URL change
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (socketRef.current) {
        try {
          socketRef.current.close(1000, 'Component unmounted');
        } catch {
          /* ignore */
        }
        socketRef.current = null;
      }
    };
  }, [url, onData, paused]);
}