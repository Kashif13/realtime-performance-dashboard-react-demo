import { useEffect, useRef } from 'react';
import { MetricsPayload } from '@/types/metrics';

/**
 * Custom hook to establish a WebSocket connection and emit incoming data
 * via a callback. Automatically attempts to reconnect on close.
 * @param url WebSocket URL to connect to
 * @param onData Callback invoked with each parsed MetricsPayload
 */
export function useWebSocket(url: string, onData: (data: MetricsPayload) => void): void {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!url) {
      // If no URL provided (e.g., paused), do nothing
      return;
    }
    function connect() {
      const socket = new WebSocket(url);
      socketRef.current = socket;
      socket.onopen = () => {
        // console.log('WebSocket connected');
      };
      socket.onmessage = (event) => {
        try {
          const parsed: MetricsPayload = JSON.parse(event.data);
          onData(parsed);
        } catch (e) {
          console.error('Invalid data received from WebSocket', e);
        }
      };
      socket.onclose = () => {
        // Attempt reconnection after delay
        reconnectTimeoutRef.current = setTimeout(connect, 2000);
      };
      socket.onerror = (err) => {
        console.error('WebSocket error', err);
        socket.close();
      };
    }
    connect();
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [url, onData]);
}