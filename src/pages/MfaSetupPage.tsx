import { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { useAuthStore } from '../store/authStore';
import { mfaApi } from '../api/mfa';

export const MfaSetupPage = () => {
  const { user } = useAuthStore();
  const [step, setStep] = useState<'initial' | 'setup' | 'verify' | 'success'>('initial');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [manualKey, setManualKey] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleStartSetup = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await mfaApi.setup();
      setQrCode(response.qrCode);
      setSecret(response.secret);
      setManualKey(response.manualEntryKey);
      setStep('setup');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al generar código QR');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndEnable = async () => {
    if (verificationCode.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await mfaApi.enable({ token: verificationCode });
      setStep('success');
      setMessage('¡MFA habilitado exitosamente! Ahora tu cuenta está más segura.');

      // Recargar después de 3 segundos para actualizar el estado
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Código inválido. Verifica e intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    if (!window.confirm('¿Estás seguro de deshabilitar MFA? Esto reducirá la seguridad de tu cuenta.')) {
      return;
    }

    const password = window.prompt('Ingresa tu contraseña para confirmar:');
    if (!password) return;

    const token = window.prompt('Ingresa el código MFA actual:');
    if (!token || token.length !== 6) {
      setError('Código MFA inválido');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await mfaApi.disable({ password, token });
      setMessage('MFA deshabilitado correctamente');
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al deshabilitar MFA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              🔐 Autenticación de Dos Factores (MFA)
            </h1>
            <p className="text-gray-600">
              Agrega una capa adicional de seguridad a tu cuenta
            </p>
          </div>

          {/* Estado actual */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Estado de MFA</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {user?.mfaEnabled ? 'MFA está habilitado en tu cuenta' : 'MFA no está configurado'}
                </p>
              </div>
              <div>
                {user?.mfaEnabled ? (
                  <span className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-full font-semibold">
                    ✓ Habilitado
                  </span>
                ) : (
                  <span className="inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-semibold">
                    ⚠ Deshabilitado
                  </span>
                )}
              </div>
            </div>

            {user?.mfaEnabled && (
              <button
                onClick={handleDisable}
                disabled={loading}
                className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition disabled:opacity-50"
              >
                Deshabilitar MFA
              </button>
            )}
          </div>

          {/* Paso inicial */}
          {!user?.mfaEnabled && step === 'initial' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">¿Por qué usar MFA?</h2>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">Protege tu cuenta incluso si tu contraseña es comprometida</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">Códigos únicos que cambian cada 30 segundos</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">Compatible con Google Authenticator, Authy, y más</span>
                </li>
              </ul>

              <button
                onClick={handleStartSetup}
                disabled={loading}
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition disabled:opacity-50"
              >
                {loading ? 'Generando...' : 'Comenzar Configuración'}
              </button>
            </div>
          )}

          {/* Paso de setup - Mostrar QR */}
          {step === 'setup' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Paso 1: Escanea el código QR</h2>

              <div className="bg-gray-50 p-6 rounded-lg mb-6 text-center">
                {qrCode && (
                  <img
                    src={qrCode}
                    alt="QR Code para MFA"
                    className="mx-auto mb-4 border-4 border-gray-300 rounded"
                    style={{ width: '250px', height: '250px' }}
                  />
                )}
                <p className="text-sm text-gray-600 mb-2">
                  Escanea este código con tu aplicación de autenticación
                </p>
                <p className="text-xs text-gray-500">
                  (Google Authenticator, Authy, Microsoft Authenticator, etc.)
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm font-semibold text-blue-800 mb-2">
                  ¿No puedes escanear el código?
                </p>
                <p className="text-xs text-gray-700 mb-2">Ingresa esta clave manualmente:</p>
                <code className="block bg-white px-3 py-2 rounded border text-sm font-mono">
                  {manualKey}
                </code>
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-3">Paso 2: Ingresa el código de verificación</h3>
              <input
                type="text"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-2xl font-mono mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                  {error}
                </div>
              )}

              <button
                onClick={handleVerifyAndEnable}
                disabled={loading || verificationCode.length !== 6}
                className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verificando...' : 'Verificar y Habilitar MFA'}
              </button>

              <button
                onClick={() => setStep('initial')}
                className="w-full mt-3 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancelar
              </button>
            </div>
          )}

          {/* Paso de éxito */}
          {step === 'success' && (
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">¡MFA Habilitado!</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">
                A partir de ahora, necesitarás ingresar un código de tu aplicación cada vez que inicies sesión.
              </p>
            </div>
          )}

          {error && step === 'initial' && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mt-4">
              {error}
            </div>
          )}

          {message && !error && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mt-4">
              {message}
            </div>
          )}

          {/* Información adicional */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
            <h3 className="font-semibold text-blue-800 mb-2">💡 Consejos de Seguridad</h3>
            <ul className="text-sm text-gray-700 space-y-2">
              <li>• Guarda códigos de respaldo en un lugar seguro</li>
              <li>• No compartas tus códigos MFA con nadie</li>
              <li>• Si pierdes acceso a tu app de autenticación, contacta al administrador</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
