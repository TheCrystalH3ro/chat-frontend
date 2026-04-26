import type { AuthUser } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL;

async function handleResponse<T>(res: Response): Promise<T>
{
    const data = await res.json();

    if(!res.ok)
    {
        if(data.error) {
            throw new Error(data.error);
        }
        
        const messages = Object.values(data as Record<string, string>).join(', ');
        throw new Error(messages);
    }

    return data as T;
}

export const authService =
{
    register: async (
        username: string,
        email: string,
        password: string,
        confirmPassword: string
    ): Promise<AuthUser> => 
    {
        const res = await fetch(`${BASE_URL}/api/auth/register`, 
        {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, confirmPassword })
        });

        return handleResponse<AuthUser>(res);
    },

    login: async (username: string, password: string): Promise<AuthUser> =>
    {
        const res = await fetch(`${BASE_URL}/api/auth/login`, 
        {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        return handleResponse<AuthUser>(res);
    },

    logout: async (): Promise<void> =>
    {
        await fetch(`${BASE_URL}/api/auth/logout`, 
            {
                method: 'POST',
                credentials: 'include'
            }
        );
    }
};