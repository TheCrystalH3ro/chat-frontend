import { useEffect, useState } from "react";
import type { User } from "../../types";
import { roomService } from "../../services/roomService";

type Props =
{
    roomId: number,
    existingMemberIds: number[],
    onClose: () => void,
    onAdded: (userId: number, username: string) => void
};

function AddMemberModal({ roomId, existingMemberIds, onClose, onAdded } : Props)
{
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => 
    {
        if (query.trim().length < 2)
        {
            return;
        }

        const timeout = setTimeout(async () => {
            const users = await roomService.searchUsers(query);
            setResults(users.filter(u => !existingMemberIds.includes(u.id)));
        }, 300);

        return () => clearTimeout(timeout);

    }, [existingMemberIds, query]);

    const handleAdd = async (user: User) =>
    {
        setLoading(true);
        setError(null);

        try {
            await roomService.addMember(roomId, user.id);
            onAdded(user.id, user.username);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to add member')
        } finally {
            setLoading(false);
        }
    }

    const displayedResults = query.trim().length < 2 ? [] : results;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="font-semibold">Add member</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        ✕
                    </button>
                </div>
                <div className="p-6 flex flex-col gap-4">
                    {error && (
                        <p className="text-red-500 text-sm p-3 bg-red-50 rounded-lg">{error}</p>
                    )}
                    <input type="text" placeholder="Search users..." value={query} onChange={e => setQuery(e.target.value)} autoFocus className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    {displayedResults.length > 0 && (
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            {displayedResults.map(user => (
                                <button key={user.id} onClick={() => handleAdd(user)} disabled={loading} className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 transition-colors disabled:opacity-50">
                                    <div className="w-8 h-8 rounded-full bg-green-400 flex items-center justify-center text-white text-sm font-medium">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm">{user.username}</span>
                                    <span className="ml-auto text-xs text-blue-500">Add</span>
                                </button>
                            ))}
                        </div>
                    )}
                    {query.trim().length >= 2 && displayedResults.length === 0 && (
                        <p className="text-gray-400 text-sm text-center">No users found</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AddMemberModal;