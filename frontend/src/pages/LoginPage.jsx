import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GoogleLoginButton from '../components/GoogleLoginButton';
import thaiTrailLogo from '../../images/thai_trail.png';
import thaiTrailPicture from '../../images/picture.png';
import { useAuth } from '../context/AuthContext';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '861431022222-fn8qm2bpv87blt8jr9l9kf1bas0mv7pt.apps.googleusercontent.com';

function LoginPage() {
  const navigate = useNavigate();
  const { loginWithGoogle, loginAsGuest, user, loading } = useAuth();
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(() => {
    if (typeof window === 'undefined') {
      return 280;
    }

    return Math.max(210, Math.min(300, window.innerWidth - 116));
  });

  // ถ้า login อยู่แล้ว → ไปหน้าหลักเลย ไม่ต้องแสดงหน้า login
  useEffect(() => {
    if (!loading && user) {
      const isOnboarded =
        user.onboarded === 1 ||
        user.onboarded === '1' ||
        user.onboarded === true ||
        (Array.isArray(user.interests) && user.interests.length > 0);
      navigate(isOnboarded ? '/' : '/onboarding', { replace: true });
    }
  }, [user, loading, navigate]);


  useEffect(() => {
    const updateButtonWidth = () => {
      setButtonWidth(Math.max(210, Math.min(300, window.innerWidth - 116)));
    };

    updateButtonWidth();
    window.addEventListener('resize', updateButtonWidth);
    return () => window.removeEventListener('resize', updateButtonWidth);
  }, []);

  const handleLoginSuccess = useCallback(async (credential) => {
    setAuthError('');
    setIsAuthenticating(true);

    try {
      // Use AuthContext.loginWithGoogle so it goes through Vite proxy → same session cookie domain
      const userData = await loginWithGoogle(credential);

      const isOnboarded =
        (userData?.onboarded === 1 || userData?.onboarded === '1') ||
        (Array.isArray(userData?.interests) && userData.interests.length > 0);

      if (isOnboarded) {
        navigate('/', { replace: true });
      } else {
        navigate('/onboarding', { replace: true });
      }
    } catch (error) {
      setAuthError(error.message || 'ไม่สามารถเข้าสู่ระบบได้');
    } finally {
      setIsAuthenticating(false);
    }
  }, [navigate, loginWithGoogle]);

  const handleGuestLogin = useCallback(async () => {
    setAuthError('');
    setIsAuthenticating(true);

    try {
      await loginAsGuest();
      navigate('/onboarding', { replace: true });
    } catch (error) {
      setAuthError(error.message || 'ไม่สามารถเข้าใช้งานแบบ Guest ได้');
    } finally {
      setIsAuthenticating(false);
    }
  }, [navigate, loginAsGuest]);

  const handleLoginError = useCallback((message) => {
    setAuthError(message || 'ไม่สามารถเริ่ม Google Sign-In ได้');
  }, []);

  return (
    <main className="landing-bg">
      <section className="landing-panel">
        <div className="brand-stack">
          <img src={thaiTrailLogo} alt="Thai Trail" className="brand-logo" />
          <p className="brand-subtitle">ทุกเทรลทั่วไทย ไปกับไทยเทรล</p>
        </div>

        <div className="hero-illustration">
          <img src={thaiTrailPicture} alt="" className="hero-image" />
        </div>

        <section className="login-zone">
          <GoogleLoginButton
            clientId={GOOGLE_CLIENT_ID}
            onCredential={handleLoginSuccess}
            onError={handleLoginError}
            width={buttonWidth}
          />

          <button
            type="button"
            className="guest-login-btn"
            onClick={handleGuestLogin}
            disabled={isAuthenticating}
            style={{ width: buttonWidth }}
          >
            เข้าใช้งานแบบ Guest
          </button>

          {isAuthenticating ? <p className="auth-hint">กำลังเข้าสู่ระบบ...</p> : null}
          {authError ? <p className="auth-error">{authError}</p> : null}
        </section>
      </section>
    </main>
  );
}

export default LoginPage;
