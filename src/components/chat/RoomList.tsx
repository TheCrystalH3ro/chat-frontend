import { useState } from "react";
import type { Room } from "../../types";
import { useAuthStore } from "../../store/authStore";
import RoomListSkeleton from "../ui/RoomListSkeleton";
import RoomRow from "./RoomRow";
import CreateRoomModal from "./CreateRoomModal";

type RoomListProps = {
    rooms: Room[],
    selectedRoomId: number | null,
    onSelectRoom:(room: Room) => void,
    onRoomCreated: (id: number) => void,
    loading: boolean
};

function RoomList({ rooms, selectedRoomId, onSelectRoom, onRoomCreated, loading}: RoomListProps)
{
    const [showCreateModal, setShowCreateModal] = useState(false);
    const { user, logout } = useAuthStore();

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h1 className="font-semibold text-lg">Messages</h1>
                <button onClick={() => setShowCreateModal(true)} className="w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center transition-colors text-lg leading-none">
                    +
                </button>
            </div>

            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <RoomListSkeleton />
                ) : rooms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <p className="text-gray-400 text-sm mb-2">No conversations yet</p>
                        <p className="text-gray-300 text-xs">
                            Click + to start a new conversation
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        {rooms.map(room => (
                            <RoomRow key={room.id} room={room} isSelected={selectedRoomId === room.id} onSelectRoom={onSelectRoom} />
                        ))}
                    </div>
                )}
            </div>

            <div className="p-3 border-t border-gray-200 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {user?.username.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium flex-1">{user?.username}</span>
                <button onClick={logout} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                    Logout
                </button>
            </div>

            {showCreateModal && (
                <CreateRoomModal onCreated={onRoomCreated} onClose={() => setShowCreateModal(false)} />
            )}
        </div>
    );
}

export default RoomList;