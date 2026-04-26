export type Role = 'USER' | 'ADMIN';
export type MessageType = 'TEXT' | 'IMAGE' | 'SYSTEM';
export type PresenceStatus = 'ONLINE' | 'OFFLINE';

export const ROOM_TYPES = ['GROUP', 'DIRECT'] as const;
export type RoomType = typeof ROOM_TYPES[number];

export type User =
{
    id: number,
    username: string
};

export type AuthUser =
{
    username: string,
    role: Role
};

export type Message =
{
    id: number,
    content: string,
    type: MessageType,
    sentAt: string,
    sender: User,
    roomId: number
};

export type Room =
{
    id: number,
    name: string,
    type: RoomType,
    createdAt: string,
    creator: User,
    members: User[],
    lastMessage: Message | null,
    unreadCount: number
};

export type PresenceEvent =
{
    username: string,
    status: PresenceStatus
};

export type ApiError =
{
    error: string
};