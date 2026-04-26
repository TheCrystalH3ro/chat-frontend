import { create } from "zustand";
import { persist } from "zustand/middleware";

type ChatStore =
{
    lastRoomId: number | null,
    setLastRoomId: (id: number | null) => void,
}

export const useChatStore = create<ChatStore>()(
    persist(
        (set) => ({
            lastRoomId: null,
            setLastRoomId: (id) => set({ lastRoomId: id })
        }),
        { name: 'chat-storage' }
    )
);