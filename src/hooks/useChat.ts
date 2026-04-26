import { useCallback, useEffect, useRef, useState } from "react";
import type { Message, Room } from "../types";
import { Client } from "@stomp/stompjs";
import { apiFetch } from "../utils/apiFetch";
import SockJS from "sockjs-client";
import { roomService } from "../services/roomService";

const BASE_URL = import.meta.env.VITE_API_URL;

export function useChat(room: Room | null, onSystemMessage?: (message: Message) => void)
{
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadedRoomId, setLoadedRoomId] = useState<number | null>(null);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);
    const [connected, setConnected] = useState(false);

    const clientRef = useRef<Client | null>(null);
    const typingUsersRef = useRef<string[]>([]);
    const typingTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    const loading = room !== null && room.id !== loadedRoomId

    const updateTypingUsers = (updater: (prev: string[]) => string[]) =>
    {
        setTypingUsers(prev => {
            const next = updater(prev);
            typingUsersRef.current = next;
            return next;
        });
    };

    useEffect(() =>
    {
        if(!room)
            return;

        apiFetch(`/api/messages/room/${room.id}`)
        .then(res => res.json())
        .then(setMessages)
        .finally(() => setLoadedRoomId(room.id));
    }, [room, room?.id]);

    useEffect(() => 
    {
        if(!room)
            return;

        const client = new Client(
        {
            webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
            onConnect: () =>
            {
                setConnected(true);

                client.subscribe(`/topic/room.${room.id}`, message => 
                {
                    const data: Message = JSON.parse(message.body);
                    setMessages(prev => [...prev, data]);

                    roomService.markAsRead(room.id);

                    if (data.type === 'SYSTEM')
                    {
                        onSystemMessage?.(data);
                    }
                });

                client.subscribe(`/topic/room.${room.id}.typing`, message => 
                {
                    const data: { username: string } = JSON.parse(message.body);
                    updateTypingUsers(prev => {
                        if (prev.includes(data.username))
                            return prev;

                        return [...prev, data.username];
                    });

                    if (typingTimeoutRef.current[data.username]) {
                        clearTimeout(typingTimeoutRef.current[data.username]);
                    }

                    typingTimeoutRef.current[data.username] = setTimeout(() => {
                        updateTypingUsers(prev => prev.filter(u => u !== data.username));
                    }, 800);
                });
            },
            onDisconnect: () => setConnected(false),
            onStompError: (frame) => console.log('STOMP ERROR: ', frame)
        });

        client.activate();
        clientRef.current = client;

        return () => {
            client.deactivate();
            clientRef.current = null;
            setConnected(false);
            setTypingUsers([]);
        }
    }, [onSystemMessage, room, room?.id])

    const sendMessage = useCallback((content: string) => 
    {
        if (!clientRef.current?.connected || !room)
            return;
            
        clientRef.current.publish({
            destination: '/app/chat.send',
            body: JSON.stringify({
                content,
                type: 'TEXT',
                roomId: room.id
            })
        });
    }, [room])

    const sendTyping = useCallback(() => 
    {
        if(!clientRef.current?.connected || !room)
            return;

        clientRef.current.publish({
            destination: '/app/chat.typing',
            body: JSON.stringify({ roomId: room.id })
        });
    }, [room])

    return {
        messages,
        loading,
        typingUsers,
        connected,
        sendMessage,
        sendTyping
    }
}