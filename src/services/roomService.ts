import type { Room, User } from "../types";
import { apiFetch } from "../utils/apiFetch";

export const roomService = {
    getMyRooms: async (): Promise<Room[]> =>
        apiFetch('/api/rooms').then(res => res.json()),  

    getRoom: async (id: number): Promise<Room> =>
        apiFetch(`/api/rooms/${id}`).then(res => res.json()),
    
    createRoom: async (data: {
        name: string,
        type: 'GROUP' | 'DIRECT',
        memberIds: number[]
    }): Promise<Room> =>
        apiFetch('/api/rooms', {
            method: 'POST',
            body: JSON.stringify(data)
        }).then(res => res.json()),

    addMember: (roomId: number, userId: number) : Promise<Room> =>
        apiFetch(`/api/rooms/${roomId}/members/${userId}`, {
            method: 'POST'
        }).then(res => res.json()),

    joinRoom: async (id: number): Promise<Room> =>
        apiFetch(`/api/rooms/${id}/join`, { method: 'POST' }).then(res => res.json()),

    leaveRoom: async (id: number): Promise<void> =>
        apiFetch(`/api/rooms/${id}/leave`, { method: 'DELETE' }).then(() => {}),

    searchUsers: async (query: string): Promise<User[]> =>
        apiFetch(`/api/rooms/users/search?query=${query}`).then(res => res.json()),

    markAsRead: async (id: number): Promise<void> =>
        apiFetch(`/api/rooms/${id}/read`, { method: 'POST' }).then(() => {})
};