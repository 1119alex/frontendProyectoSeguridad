import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, type LoginResponse, type MfaRequiredResponse } from '../api/auth';
import { useAuthStore } from '../store/authStore';

// Validation types
interface ValidationErrors {
  username?: string;
  password?: string;
  mfaToken?: string;
}

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaToken, setMfaToken] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState({
    username: false,
    password: false,
    mfaToken: false,
  });

  const navigate = useNavigate();
  const { login } = useAuthStore();

  // Validation functions
  const validateUsername = (value: string): string | undefined => {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return 'El usuario es requerido';
    }

    if (trimmedValue.length < 3) {
      return 'El usuario debe tener al menos 3 caracteres';
    }

    if (trimmedValue.length > 50) {
      return 'El usuario no puede exceder 50 caracteres';
    }

    // Allow alphanumeric, underscore, and hyphen (matching backend validation)
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(trimmedValue)) {
      return 'El usuario solo puede contener letras, números, guiones y guiones bajos';
    }

    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) {
      return 'La contraseña es requerida';
    }

    if (value.length < 8) {
      return 'La contraseña debe tener al menos 8 caracteres';
    }

    if (value.length > 100) {
      return 'La contraseña no puede exceder 100 caracteres';
    }

    // Password complexity check
    const hasUppercase = /[A-Z]/.test(value);
    const hasLowercase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    if (!hasUppercase || !hasLowercase || !hasNumber || !hasSpecial) {
      return 'La contraseña debe contener mayúsculas, minúsculas, números y caracteres especiales';
    }

    return undefined;
  };

  const validateMfaToken = (value: string): string | undefined => {
    if (!requiresMfa) return undefined;

    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return 'El código MFA es requerido';
    }

    if (!/^\d+$/.test(trimmedValue)) {
      return 'El código MFA solo debe contener números';
    }

    if (trimmedValue.length !== 6) {
      return 'El código MFA debe tener exactamente 6 dígitos';
    }

    return undefined;
  };

  // Real-time validation effect
  useEffect(() => {
    const errors: ValidationErrors = {};

    if (touched.username) {
      const usernameError = validateUsername(username);
      if (usernameError) errors.username = usernameError;
    }

    if (touched.password) {
      const passwordError = validatePassword(password);
      if (passwordError) errors.password = passwordError;
    }

    if (touched.mfaToken && requiresMfa) {
      const mfaError = validateMfaToken(mfaToken);
      if (mfaError) errors.mfaToken = mfaError;
    }

    setValidationErrors(errors);
  }, [username, password, mfaToken, touched, requiresMfa]);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Remove any whitespace
    setUsername(value.trim());
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleMfaTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow digits
    if (/^\d*$/.test(value)) {
      setMfaToken(value);
    }
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      username: true,
      password: true,
      mfaToken: requiresMfa,
    });

    // Validate all fields
    const usernameError = validateUsername(username);
    const passwordError = validatePassword(password);
    const mfaError = requiresMfa ? validateMfaToken(mfaToken) : undefined;

    if (usernameError || passwordError || mfaError) {
      setValidationErrors({
        username: usernameError,
        password: passwordError,
        mfaToken: mfaError,
      });
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authApi.login({
        username: username.trim(),
        password,
        mfaToken: mfaToken.trim() || undefined
      });

      // Verificar si requiere MFA
      if ('requiresMfa' in response && response.requiresMfa) {
        setRequiresMfa(true);
        setError(response.message);
      } else {
        // Login exitoso
        const loginResponse = response as LoginResponse;
        login(loginResponse.user, loginResponse.accessToken, loginResponse.refreshToken);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white p-8 rounded-lg shadow-2xl max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Sistema de Inventario</h1>
          <p className="text-gray-600">Seguridad con Tríada CIA</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={handleUsernameChange}
                onBlur={() => handleBlur('username')}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition ${
                  validationErrors.username && touched.username
                    ? 'border-red-500 focus:ring-red-500'
                    : !validationErrors.username && touched.username && username
                    ? 'border-green-500 focus:ring-green-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
                }`}
                placeholder="Ingresa tu usuario"
                disabled={loading}
                autoComplete="username"
              />
              {touched.username && username && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  {validationErrors.username ? (
                    <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              )}
            </div>
            {validationErrors.username && touched.username && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.username}</p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                className={`w-full px-4 py-2 pr-20 border rounded-lg focus:ring-2 focus:outline-none transition ${
                  validationErrors.password && touched.password
                    ? 'border-red-500 focus:ring-red-500'
                    : !validationErrors.password && touched.password && password
                    ? 'border-green-500 focus:ring-green-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
                }`}
                placeholder="Ingresa tu contraseña"
                disabled={loading}
                autoComplete="current-password"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-2">
                {touched.password && password && (
                  <div>
                    {validationErrors.password ? (
                      <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-500 hover:text-gray-700 focus:outline-none"
                  disabled={loading}
                >
                  {showPassword ? (
                    <svg className="h-5 w-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                      <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {validationErrors.password && touched.password && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
            )}
            {touched.password && password && !validationErrors.password && (
              <p className="mt-1 text-sm text-green-600">✓ Contraseña válida</p>
            )}
          </div>

          {/* MFA Token Field */}
          {requiresMfa && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código MFA (6 dígitos) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={mfaToken}
                  onChange={handleMfaTokenChange}
                  onBlur={() => handleBlur('mfaToken')}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition font-mono text-center text-lg tracking-widest ${
                    validationErrors.mfaToken && touched.mfaToken
                      ? 'border-red-500 focus:ring-red-500'
                      : !validationErrors.mfaToken && touched.mfaToken && mfaToken.length === 6
                      ? 'border-green-500 focus:ring-green-500'
                      : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="000000"
                  maxLength={6}
                  disabled={loading}
                  autoComplete="one-time-code"
                />
                {touched.mfaToken && mfaToken && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    {validationErrors.mfaToken ? (
                      <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    ) : mfaToken.length === 6 ? (
                      <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : null}
                  </div>
                )}
              </div>
              {validationErrors.mfaToken && touched.mfaToken && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.mfaToken}</p>
              )}
              <p className="mt-2 text-xs text-gray-600">
                Ingresa el código de 6 dígitos de tu aplicación de autenticación
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || Object.keys(validationErrors).length > 0}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Iniciando sesión...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>🔒 Confidencialidad: JWT + MFA</p>
          <p>✅ Integridad: Validación + RBAC</p>
          <p>⚡ Disponibilidad: Rate Limiting</p>
        </div>

        <div className="mt-4 text-xs text-gray-500 text-center">
          <p>Usuarios de prueba:</p>
          <p className="font-mono">admin / tu_password</p>
        </div>
      </div>
    </div>
  );
};
