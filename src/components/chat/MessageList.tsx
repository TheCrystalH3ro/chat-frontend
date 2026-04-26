import { useEffect, useRef } from "react";
import { useAuthStore } from "../../store/authStore";
import type { Message } from "../../types";
import MessageListSkeleton from "../ui/MessageListSkeleton";

type Props =
{
    messages: Message[],
    loading: boolean,
    typingUsers: string[]
};

function MessageBubble({ message, isOwn }: { message: Message, isOwn: boolean })
{
    const isSystem = message.type === 'SYSTEM';

    if (isSystem)
    {
        return (
            <div className="flex justify-center my-2">
                <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                    {message.content}
                </span>
            </div>
        );
    }

    return (
        <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0 ${isOwn ? 'bg-blue-400' : 'bg-green-400'}`}>
                {message.sender.username.charAt(0).toUpperCase()}
            </div>
            <div className={`flex flex-col gap-1 max-w-xs lg:max-w-md ${isOwn ? 'items-end' : ''}`}>
                <span className="text-xs text-gray-400">{message.sender.username}</span>
                <div className={`px-4 py-2 rounded-2xl text-sm ${isOwn ? 'bg-blue-500 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-900 rounded-tl-sm'}`}>
                    {message.content}
                </div>
                <span className="text-xs text-gray-300">
                    {new Date(message.sentAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </span>
            </div>
        </div>
    );
}

function MessageList({ messages, loading, typingUsers }: Props)
{
    const { user } = useAuthStore();
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, typingUsers]);

    if (loading)
        return <MessageListSkeleton />;

    return (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.length === 0 && (
                <div className="flex-1 flex items-center justify-center">
                    <p className="text-gray-300 text-sm">No messages yet. Say hello!</p>
                </div>
            )}
            {messages.map(message => (
                <MessageBubble key={message.id} message={message} isOwn={message.sender.username === user?.username} />
            ))}
            {typingUsers.length > 0 && (
                <div className="flex gap-2 items-center">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2">
                        <div className="flex gap-1 items-center h-4">
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]"/>
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]"/>
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]"/>
                        </div>
                    </div>
                    <span className="text-xs text-gray-400">
                        {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                    </span>
                </div>
            )}
            <div ref={bottomRef} />
        </div>
    );
}

export default MessageList;