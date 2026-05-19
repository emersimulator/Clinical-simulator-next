import { useEffect, useRef, useCallback } from 'react';
import type { BroadcastMessage } from '@/types/clinical';

const CHANNEL_NAME = 'clinical-simulator-v1';

export function useBroadcast(onMessage: (msg: BroadcastMessage) => void) {
  const channelRef = useRef<BroadcastChannel | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
      onMessageRef.current(event.data);
    };
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, []);

  const send = useCallback((msg: BroadcastMessage) => {
    channelRef.current?.postMessage(msg);
  }, []);

  return { send };
}
