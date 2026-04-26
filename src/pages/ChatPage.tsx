import { useEffect, useState } from "react";
import type { Message, Room } from "../types";
import { roomService } from "../services/roomService";
import RoomList from "../components/chat/RoomList";
import MessageArea from "../components/chat/MessageArea";
import { useChatStore } from "../store/chatStore";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

function ChatPage()
{
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const { lastRoomId, setLastRoomId } = useChatStore();

    useEffect(() =>
    {
        roomService.getMyRooms()
            .then(data => {
                setRooms(data);

                if (lastRoomId)
                {
                    const last = data.find(r => r.id === lastRoomId);
                    if (last)
                    {
                        setSelectedRoom(last);

                        roomService.markAsRead(last.id);
                        setRooms(prev => prev.map(r =>
                            r.id === last.id ? { ...r, unreadCount: 0} : r
                        ))
                    }
                }
            })
            .finally(() => setLoading(false));
    }, [lastRoomId]);

    useEffect(() => {
        const client = new Client({
            webSocketFactory: () => new SockJS(`${import.meta.env.VITE_API_URL}/ws`),
            onConnect: () => {
                client.subscribe('/user/queue/rooms', message => {
                    const newRoom: Room = JSON.parse(message.body);
                    setRooms(prev => {
                        const exists = prev.find(r => r.id === newRoom.id);
                        
                        if(exists)
                            return prev;

                        return [newRoom, ...prev];
                    })
                });
            } 
        });

        client.activate();

        return () => { client.deactivate() };
    }, [])

    useEffect(() => {
        const client = new Client({
            webSocketFactory: () => new SockJS(`${import.meta.env.VITE_API_URL}/ws`),
            onConnect: () => {
                rooms.forEach(room => {
                    client.subscribe(`/topic/room.${room.id}`, message => {
                        const data : Message = JSON.parse(message.body);

                        if (selectedRoom?.id !== room.id) {
                            setRooms(prev => prev.map(r => 
                                r.id === room.id
                                    ? { ...r, unreadCount: r.unreadCount + 1, lastMessage: data }
                                    : r
                            ))
                        } else {
                            setRooms(prev => prev.map(r =>
                                r.id === room.id ? { ...r, lastMessage: data} : r
                            ))
                        }
                    });
                })
            } 
        });

        client.activate();

        return () => { client.deactivate() };
    }, [rooms, rooms.length, selectedRoom?.id])

    const handleRoomCreated = async (roomId: number) =>
    {
        const room = await roomService.getRoom(roomId);
        setRooms(prev => 
        {
            const exists = prev.find(r => r.id === roomId);
            if (exists)
                return prev;

            return [room, ...prev];
        });
        setSelectedRoom(room);
        setLastRoomId(room.id);
    };

    const handleSelectRoom = (room: Room) =>
    {
        setSelectedRoom(room);
        setLastRoomId(room.id);

        roomService.markAsRead(room.id);
        setRooms(prev => prev.map(r =>
            r.id === room.id ? { ...r, unreadCount: 0 } : r
        ))
    }

    return (
    <div className="flex h-screen bg-white">
        <div className="w-80 flex-shrink-0 border-r border-gray-200 flex flex-col">
            <RoomList rooms={rooms} selectedRoomId={selectedRoom?.id ?? null} onSelectRoom={handleSelectRoom} onRoomCreated={handleRoomCreated} loading={loading} />
        </div>

        <div className="flex-1 flex flex-col">
            {selectedRoom ? (
                <MessageArea room={selectedRoom} onLeave={() => {
                    setRooms(prev => prev.filter(r => r.id !== selectedRoom.id));
                    setSelectedRoom(null);
                }} />
            ) : (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-gray-400 text-lg mb-2">Select a conversation</p>
                        <p className="text-gray-300 text-sm">
                            Choose from your existing conversations or start a new one
                        </p>
                    </div>
                </div>
            )}
        </div>
    </div>
    );
}

export default ChatPage;