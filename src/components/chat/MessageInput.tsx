import { useRef, useState } from "react";

type Props =
{
    onSend: (content: string) => void,
    onTyping: () => void,
    disabled?: boolean
};

function MessageInput({ onSend, onTyping, disabled }: Props)
{
    const [content, setContent] = useState('');
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSubmit = (e: React.SubmitEvent) =>
    {
        e.preventDefault();

        if (!content.trim() || disabled)
            return;

        onSend(content.trim());
        setContent('');
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) =>
    {
        if(e.key !== 'Enter' || e.shiftKey)
            return;

        e.preventDefault();
        handleSubmit(e as unknown as React.SubmitEvent);
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) =>
    {
        setContent(e.target.value);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            onTyping();
        }, 300);
    }

    return (
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 flex gap-3 items-end">
            <textarea value={content} onChange={handleChange} onKeyDown={handleKeyDown} disabled={disabled} placeholder="Type a message... (Enter to send, Shift+Enter for new line)" rows={1} className="flex-1 border border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm disabled:opacity-50 disabled:cursor-not-allowed" style={{ maxHeight: '120px', overflowY: 'auto' }} />
            <button type="submit" disabled={!content.trim() || disabled} className="w-10 h-10 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-full  flex items-center justify-center transition-colors flex-shrink-0">
                →
            </button>
        </form>
    );
}

export default MessageInput;