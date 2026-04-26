import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

function LoginPage()
{
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const { login } = useAuthStore();
    const navigate  = useNavigate();

    const handleSubmit = async (e: React.SubmitEvent) =>
    {
        e.preventDefault();
        setError(null);
        setLoading(true);
        
        try {
            const data = await authService.login(username, password);
            login(data);
            navigate('/');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white border border-gray-200 rounded-xl p-8 w-full max-w-sm">
                <h1 className="text-2xl font-semibold mb-6">Login</h1>
                <div className="min-h-[48px] mb-2">
                    <p className={`text-red-500 text-sm p-3 bg-red-50 rounded-lg transition-opacity duration-200 ${error ? 'opacity-100' : 'opacity-0'}`}>
                        {error ?? ' '}
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="submit" disabled={loading} className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white py-2 rounded-lg transition-colors">
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <p className="text-sm text-center mt-4 text-gray-500">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-blue-500 hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;