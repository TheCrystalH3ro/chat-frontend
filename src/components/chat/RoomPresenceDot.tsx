import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore"
import type { Room } from "../../types"
import { apiFetch } from "../../utils/apiFetch";

type Props =
{
    room: Room
}

function RoomPresenceDot({ room }: Props)
{
    const { user } = useAuthStore();
    const [isOnline, setIsOnline] = useState(false);

    const otherUser = room.members.find(m => m.username !== user?.username);

    useEffect(() => {
        if (!otherUser || room.type !== 'DIRECT')
            return;

        apiFetch(`/api/rooms/${room.id}/presence`)
            .then(res => res.json())
            .then((online: string[]) => {
                setIsOnline(online.includes(otherUser.username))
            })
    }, [otherUser, room.id, room.type]);

    if (room.type !== 'DIRECT' || !isOnline)
        return null;

    return (
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
    );
}

export default RoomPresenceDot;