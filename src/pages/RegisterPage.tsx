import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

function RegisterPage()
{
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const { login } = useAuthStore();
    const navigate = useNavigate();

    const passwordsMatch = password === confirmPassword;
    const isEmailValid = email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleSubmit = async (e: React.SubmitEvent) =>
    {
        e.preventDefault();

        if(password !== confirmPassword)
        {
            setError("Passwords do not match");
            return;
        }

        setError(null);
        setLoading(true);

        try {
            const data = await authService.register(username, email, password, confirmPassword);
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
                <h1 className="text-2xl font-semibold mb-6">Register</h1>
                <div className="min-h-[54px] mb-2">
                    <p className={`text-red-500 text-sm p-3 bg-red-50 rounded-lg transition-opacity duration-200 ${error ? 'opacity-100' : 'opacity-0'}`}>
                        {error ?? ' '}
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <div>
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        {!isEmailValid && (
                            <p className="text-red-500 text-xs mt-1">Please enter a valid email</p>
                        )}
                    </div>
                    <input type="password" placeholder="Password (min 6 characters)" value={password} onChange={e => setPassword(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <div>
                        <input type="password" placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 transition-colors ${!passwordsMatch ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-500'}`} />
                        {!passwordsMatch && (
                            <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                        )}
                    </div>
                    <button type="submit" disabled={loading || !passwordsMatch || !isEmailValid} className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white py-2 rounded-lg transition-colors">
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>
                <p className="text-sm text-center mt-4 text-gray-500">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-500 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;