import { useEffect, useState } from "react";
import { ROOM_TYPES, type RoomType, type User } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { roomService } from "../../services/roomService";

type Props = {
    onClose: () => void,
    onCreated?: (roomId: number) => void
};

function CreateRoomModal({onClose, onCreated}: Props)
{
    const [tab, setTab] = useState<RoomType>('GROUP');
    const [name, setName] = useState('');
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuthStore();

    const displayedResults = (query.trim().length < 2) ? [] : searchResults;

    useEffect(() => 
    {
        if (query.trim().length < 2)
            return;

        const timeout = setTimeout(async () => {
            const results = await roomService.searchUsers(query);
            setSearchResults(results.filter(u => u.username !== user?.username));
        }, 300);

        return () => clearTimeout(timeout);
    }, [query, user?.username]);

    const toggleUser = (u: User) =>
    {
        if (tab === 'DIRECT')
        {
            setSelectedUsers([u]);
            return;
        }

        setSelectedUsers(prev => prev.find(p => p.id === u.id) ? prev.filter(p => p.id !== u.id) : [...prev, u]);
    }

    const handleCreate = async () =>
    {
        if (tab === 'GROUP' && !name.trim())
        {
            setError('Room name is required');
            return;
        }

        if (selectedUsers.length === 0)
        {
            setError('Please select at least one user');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const room = await roomService.createRoom({
                name: tab === 'DIRECT' ? `Direct with ${selectedUsers[0].username}` : name.trim(),
                type: tab,
                memberIds: selectedUsers.map(u => u.id)
            });
            onCreated?.(room.id);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create room');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="font-semibold text-lg">New conversation</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                            ✕
                        </button>
                    </div>
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                        {ROOM_TYPES.map(t => (
                            <button key={t} onClick={() => {
                                setTab(t);
                                setSelectedUsers([]);
                            }} className={`flex-1 py-1.5 text-sm rounded-md transition-colors ${tab === t ? 'bg-white shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`} >
                                {t === 'GROUP' ? 'Group chat' : 'Direct message'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-6 flex flex-col gap-4">
                    {error && (
                        <p className="text-red-500 text-sm p-3 bg-red-50 rounded-lg">{error}</p>
                    )}

                    {tab === 'GROUP' && (
                        <input type="text" placeholder="Room name" value={name} onChange={e => setName(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                    )}

                    <input type="text" placeholder="Search users..." value={query} onChange={e => setQuery(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                    
                    {selectedUsers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {selectedUsers.map(u => (
                                <span key={u.id} className="flex items-center gap-1 bg-blue-100 text-blue-700 text-sm px-2 py-1 rounded-full">
                                    {u.username}
                                    <button onClick={() => toggleUser(u)} className="hover:text-blue-900">
                                        ✕
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}

                    {displayedResults.length > 0 && (
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            {displayedResults.map(u => (
                                <button key={u.id} onClick={() => toggleUser(u)} className={`w-full flex items-center gap-3 p-3 text-left transition-colors ${selectedUsers.find(s => s.id === u.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}`} >
                                    <div className="w-8 h-8 rounded-full bg-green-400 flex items-center justify-center text-white text-sm font-medium">
                                        {u.username.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm">
                                        {u.username}
                                    </span>
                                    {selectedUsers.find(s => s.id === u.id) && (
                                        <span className="ml-auto text-blue-500 text-xs">✓</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    <button onClick={handleCreate} disabled={loading} className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white py-2 rounded-lg transition-colors font-medium">
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CreateRoomModal;