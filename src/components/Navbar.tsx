import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from './Icons';

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      logout();
      navigate('/login');
    }
  };

  return (
    <nav className="bg-blue-600 dark:bg-gray-800 text-white shadow-lg transition-colors">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="text-xl font-bold hover:text-blue-200 dark:hover:text-gray-300 transition">
            Sistema de Inventario
          </Link>
          <span className="text-sm bg-blue-700 dark:bg-gray-700 px-3 py-1 rounded">
            {user?.roles.map(r => r.displayName).join(', ')}
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm">👤 {user?.username}</span>

          {user?.mfaEnabled && (
            <span className="text-xs bg-green-500 dark:bg-green-600 px-2 py-1 rounded font-semibold">
              🔐 MFA Activo
            </span>
          )}

          <button
            onClick={toggleTheme}
            className="bg-yellow-500 dark:bg-gray-700 hover:bg-yellow-600 dark:hover:bg-gray-600 px-3 py-2 rounded transition flex items-center gap-2"
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
          >
            {theme === 'light' ? <Icons.Moon /> : <Icons.Sun />}
          </button>

          <Link
            to="/mfa"
            className="bg-purple-500 dark:bg-purple-600 hover:bg-purple-600 dark:hover:bg-purple-700 px-4 py-2 rounded transition text-sm flex items-center gap-2"
          >
            <Icons.Settings className="w-4 h-4" />
            MFA
          </Link>

          <button
            onClick={handleLogout}
            className="bg-red-500 dark:bg-red-600 hover:bg-red-600 dark:hover:bg-red-700 px-4 py-2 rounded transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
};
