import { GOOGLE_CLIENT_ID } from '../config';

let cachedAccessToken: string | null = null;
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
      scope: 'https://www.googleapis.com/auth/drive.appdata',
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
  return cachedAccessToken;
};

export const logout = async () => {
  cachedAccessToken = null;
};
