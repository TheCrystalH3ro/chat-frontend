import { useEffect, useRef, useState } from "react";
import type { PresenceEvent, Room } from "../types";
import { Client } from "@stomp/stompjs";
import { apiFetch } from "../utils/apiFetch";
import SockJS from "sockjs-client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function usePresence(room: Room | null)
{
    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
    const clientRef = useRef<Client | null>(null);
    const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => 
    {
        if (!room?.id)
            return;

        apiFetch(`/api/rooms/${room.id}/presence`)
            .then(res => res.json())
            .then(setOnlineUsers)
    }, [room?.id]);

    useEffect(() => 
    {
        if (!room?.id)
            return;

        const client = new Client({
            webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
            onConnect: () => {
                client.subscribe(`/topic/room.${room.id}.presence`, message => {
                    const event: PresenceEvent = JSON.parse(message.body);
                    setOnlineUsers(prev => {
                        if (event.status === 'ONLINE')
                        {
                            if (prev.includes(event.username))
                                return prev;

                            return [...prev, event.username];
                        } else {
                            return prev.filter(u => u !== event.username);
                        }
                    })
                })
            }
        });

        client.activate();
        clientRef.current = client;

        heartbeatRef.current = setInterval(() => {
            apiFetch('/api/auth/heartbeat', { method: 'POST' })
        }, 20000);

        return () => {
            client.deactivate();
            if (heartbeatRef.current) {
                clearInterval(heartbeatRef.current);
            }
        }
    }, [room?.id])

    return { onlineUsers };
}