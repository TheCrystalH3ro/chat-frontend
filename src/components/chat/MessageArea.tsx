import { useCallback, useEffect, useMemo, useState } from "react";
import { useChat } from "../../hooks/useChat";
import type { Message, Room } from "../../types";
import { roomService } from "../../services/roomService";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import { useAuthStore } from "../../store/authStore";
import { usePresence } from "../../hooks/usePresence";
import AddMemberModal from "./AddMemberModal";

type Props = {
    room: Room,
    onLeave: () => void
}

function MessageArea({ room, onLeave }: Props)
{
    const [currentRoom, setCurrentRoom] = useState<Room>(room);

    const handleSystemMessage = useCallback((systemMessage: Message) => {
        if (systemMessage.content.includes('left the room'))
        {
            const username = systemMessage.content.replace( ' left the room', '');
            setCurrentRoom(prev => ({
                ...prev,
                members: prev.members.filter(m => m.username !== username)
            }));
        }
    }, []);

    const { messages, loading, typingUsers, connected, sendMessage, sendTyping } = useChat(room, handleSystemMessage);

    const { onlineUsers } = usePresence(room);
    const { user } = useAuthStore();

    const [leaving, setLeaving] = useState(false);
    const [showAddMember, setShowAddMember] = useState(false);
    const existingMemberIds = useMemo(
        () => currentRoom.members.map(m => m.id),
        [currentRoom.members]
    );

    useEffect(() => {
        setCurrentRoom(room);
    }, [room]);

    const getRoomDisplayName = () => 
    {
        if (room.type === 'DIRECT')
        {
            const other = room.members.find(m => m.username !== user?.username);
            return other?.username ?? room.name;
        }

        return room.name;
    }

    const handleMemberAdded = (userId: number, username: string) => {
        setCurrentRoom(prev => ({
            ...prev,
            members: [...prev.members, { id: userId, username }]
        }))
    }

    const handleLeave = async () => 
    {
        setLeaving(true);
        try {
            await roomService.leaveRoom(room.id);
            onLeave();
        } catch (err) {
            console.log('Failed to leave a room', err);
            setLeaving(false);
        }
    };

    const isCreator = currentRoom.creator.username === user?.username;

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${currentRoom.type === 'DIRECT' ? 'bg-green-400' : 'bg-blue-400'}`}>
                        {getRoomDisplayName().charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="font-medium">{getRoomDisplayName()}</h2>
                        <p className="text-xs text-gray-400">
                            {currentRoom.type === 'DIRECT' ? (
                                <span className={onlineUsers.includes(currentRoom.members.find(m => m.username !== user?.username)?.username ?? '') ? 'text-green-500' : 'text-gray-400'}>
                                    {onlineUsers.includes(currentRoom.members.find(m => m.username !== user?.username)?.username ?? '') ? 'Online' : 'Offline'}
                                </span>
                            ) : (
                                <span>
                                    {onlineUsers.length} of {currentRoom.members.length} online · {' '}
                                    <span className={connected ? 'text-green-500' : 'text-gray-400'}>
                                        {connected ? 'Connected' : 'Connecting...'}
                                    </span>
                                </span>
                            )}
                        </p>
                    </div>
                </div>
                {currentRoom.type === 'GROUP' && (
                    <div className="flex items-center gap-3">
                        {isCreator && (
                            <button onClick={() => setShowAddMember(true)} className="text-sm text-blue-400 hover:text-blue-600 transition-colors">
                                Add member
                            </button>
                        )}
                        <button onClick={handleLeave} disabled={leaving} className="text-sm text-red-400 hover:text-red-600 disabled:opacity-50 transition-colors">
                            {leaving ? 'Leaving...' : 'Leave'}
                        </button>
                    </div>
                )}
            </div>
            <MessageList messages={messages} loading={loading} typingUsers={typingUsers.filter(u => u !== user?.username)} />
            <MessageInput onSend={sendMessage} onTyping={sendTyping} disabled={!connected} />
            {showAddMember && (
                <AddMemberModal roomId={currentRoom.id} existingMemberIds={existingMemberIds} onClose={() => setShowAddMember(false)} onAdded={handleMemberAdded} />
            )}
        </div>
    );
}

export default MessageArea;