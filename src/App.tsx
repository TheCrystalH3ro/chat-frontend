import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';

function ProtectedRoute({ children }: { children: React.ReactNode })
{
  const user = useAuthStore(state => state.user);
  return user ? <>{children}</>: <Navigate to="/login" replace />
}

function App() 
{
  return (
    <Routes>
      <Route path='/login' element={<LoginPage />} />
      <Route path='/register' element={<RegisterPage />} />
      <Route path='/' element={
        <ProtectedRoute>
            <ChatPage />
        </ProtectedRoute>
      } />
    </Routes>
  )
}

export default App
