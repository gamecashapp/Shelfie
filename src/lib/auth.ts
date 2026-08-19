import { GOOGLE_CLIENT_ID } from '../config';

let cachedAccessToken: string | null = sessionStorage.getItem('shelfie_access_token');
let tokenClient: any = null;

export const initAuth = (
  onReady?: () => void
) => {
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.defer = true;
  script.onload = () => {
    tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/drive.appdata profile',
      callback: () => {
        // Will be overridden per call
      },
    });
    if (onReady) onReady();
  };
  script.onerror = () => {
    console.error('Failed to load Google Identity Services');
    if (onReady) onReady();
  };
  document.body.appendChild(script);

  return () => {
    // Cleanup if necessary
  };
};

export const googleSignIn = async (): Promise<{ accessToken: string } | null> => {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      reject(new Error('Google Identity Services not loaded yet.'));
      return;
    }

    tokenClient.callback = (tokenResponse: any) => {
      if (tokenResponse.error !== undefined) {
        if (tokenResponse.type === 'popup_failed_to_open' || tokenResponse.error === 'popup_blocked_by_browser') {
          reject(new Error('POPUP_BLOCKED'));
        } else {
          reject(tokenResponse);
        }
        return;
      }
      
      cachedAccessToken = tokenResponse.access_token;
      sessionStorage.setItem('shelfie_access_token', cachedAccessToken!);
      
      const expiresIn = tokenResponse.expires_in || 3599;
      const expiry = new Date().getTime() + expiresIn * 1000;
      
      localStorage.setItem('shelfie_auth_state', JSON.stringify({
        isAuthenticated: true,
        expiry: expiry,
        name: 'Google User' // Using generic name as we are using token client
      }));

      resolve({ accessToken: cachedAccessToken! });
    };

    try {
      tokenClient.requestAccessToken({ prompt: 'consent' });
      
      // Sometimes GIS silently fails to open popup if not trusted event
      setTimeout(() => {
        // Just a safety fallback in case callback never fires due to silent block
      }, 3000);
    } catch (err) {
      reject(new Error('POPUP_BLOCKED'));
    }
  });
};

export const getAccessToken = async (): Promise<string | null> => {
  const authStateStr = localStorage.getItem('shelfie_auth_state');
  if (authStateStr) {
    try {
      const authState = JSON.parse(authStateStr);
      if (authState.expiry && new Date().getTime() < authState.expiry) {
        if (!cachedAccessToken) {
          cachedAccessToken = sessionStorage.getItem('shelfie_access_token');
        }
        if (cachedAccessToken) {
          return cachedAccessToken;
        }
      } else {
         localStorage.removeItem('shelfie_auth_state');
         sessionStorage.removeItem('shelfie_access_token');
         cachedAccessToken = null;
      }
    } catch (e) {
       // invalid json
    }
  }
  return cachedAccessToken;
};

export const logout = async () => {
  cachedAccessToken = null;
  localStorage.removeItem('shelfie_auth_state');
  sessionStorage.removeItem('shelfie_access_token');
};
