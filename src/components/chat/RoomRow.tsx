import { useAuthStore } from "../../store/authStore";
import type { Room } from "../../types";
import RoomPresenceDot from "./RoomPresenceDot";

type RoomRowProps = {
    room: Room,
    isSelected: boolean,
    onSelectRoom: (room: Room) => void,
}

function RoomRow({ room, isSelected, onSelectRoom}: RoomRowProps)
{
    const { user } = useAuthStore();

    const formatLastMessage = (): string =>
    {
        if(!room.lastMessage)
            return 'No messages yet';

        if (room.lastMessage.type === 'SYSTEM')
            return room.lastMessage.content;

        return `${room.lastMessage.sender.username}: ${room.lastMessage.content}`;
    };

    const formatTime = (dateStr: string): string =>
    {
        const date = new Date(dateStr);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();

        return isToday ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const getDisplayName = (): string =>
    {
        if (room.type === 'DIRECT') {
            const other = room.members.find(m => m.username !== user?.username);
            return other?.username ?? room.name;
        }

        return room.name;
    }

    const getInitial = (): string => {
        return getDisplayName().charAt(0).toUpperCase();
    }

    return (
        <button key={room.id} onClick={() => onSelectRoom(room)} className={`flex items-center gap-3 p-3 mx-2 my-0.5 rounded-xl transition-colors text-left ${isSelected ? 'bg-blue-50 border border-blue-100' : 'hover:bg-gray-50'}`} >
            <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium flex-shrink-0 ${room.type === 'DIRECT' ? 'bg-green-400' : 'bg-blue-400'}`}>
                    {getInitial()}
                </div>
                <RoomPresenceDot room={room} />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                    <p className={`text-sm truncate ${room.unreadCount > 0 ? 'font-semibold' : 'font-medium'}`}>
                        {getDisplayName()}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">    
                        {room.lastMessage && (
                            <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                {formatTime(room.lastMessage.sentAt)}
                            </span>
                        )}
                        {room.unreadCount > 0 && (
                            <span className="bg-blue-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                                {room.unreadCount > 99 ? '99+' : room.unreadCount}
                            </span>
                        )}
                    </div>
                </div>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                    {formatLastMessage()}
                </p>
            </div>
        </button>
    );
}

export default RoomRow;