/**
 * hooks/useWorldEvents.ts
 *
 * Subscribes to autonomous world events via Server-Sent Events (Phase 3/5).
 *
 * The Celery beat scheduler generates world events in the background
 * (every WORLD_EVENT_INTERVAL_SECONDS). This hook connects to the SSE
 * endpoint and surfaces those events to the game UI in real-time.
 *
 * Usage:
 *   const { worldEvents } = useWorldEvents(sessionId)
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface AutonomousWorldEvent {
  id: string;
  text: string;
  timestamp: number;
}

function makeId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function useWorldEvents(sessionId: string | null) {
  const [worldEvents, setWorldEvents] = useState<AutonomousWorldEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback((sid: string) => {
    // Close any existing connection
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }

    const url = `${API_BASE}/events/world/${sid}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onopen = () => {
      setIsConnected(true);
    };

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'world_event' && data.text) {
          setWorldEvents(prev => [
            ...prev.slice(-19), // keep last 20 events
            {
              id: makeId(),
              text: data.text,
              timestamp: Date.now(),
            },
          ]);
        }
        // Ignore: connected confirmation, ping
      } catch {
        // Malformed SSE data — skip
      }
    };

    es.onerror = () => {
      setIsConnected(false);
      // EventSource auto-reconnects — no action needed
    };

    return es;
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    connect(sessionId);

    return () => {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
        setIsConnected(false);
      }
    };
  }, [sessionId, connect]);

  const clearEvents = useCallback(() => {
    setWorldEvents([]);
  }, []);

  return { worldEvents, isConnected, clearEvents };
}
