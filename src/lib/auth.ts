import { GOOGLE_CLIENT_ID } from '../config';

let cachedAccessToken: string | null = null;
let tokenClient: any = null;
let silentRenewPromise: Promise<string | null> | null = null;

export const hasActiveSession = (): boolean => {
  return !!localStorage.getItem('shelfie_active_session');
};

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
      scope: 'https://www.googleapis.com/auth/drive.appdata profile email',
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
    
    const originalCallback = tokenClient.callback;

    tokenClient.callback = async (tokenResponse: any) => {
      tokenClient.callback = originalCallback;
      if (tokenResponse.error !== undefined) {
        if (tokenResponse.type === 'popup_failed_to_open' || tokenResponse.error === 'popup_blocked_by_browser') {
          reject(new Error('POPUP_BLOCKED'));
        } else {
          reject(tokenResponse);
        }
        return;
      }
      
      cachedAccessToken = tokenResponse.access_token;
      
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${cachedAccessToken}` }
        });
        if (res.ok) {
          const userInfo = await res.json();
          localStorage.setItem('shelfie_active_session', JSON.stringify({
            isAuthenticated: true,
            userEmail: userInfo.email
          }));
        } else {
          throw new Error('Failed to fetch userinfo');
        }
      } catch (e) {
        // fallback
        localStorage.setItem('shelfie_active_session', JSON.stringify({
          isAuthenticated: true,
          userEmail: ''
        }));
      }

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

export const silentTokenRenew = async (): Promise<string | null> => {
  if (silentRenewPromise) return silentRenewPromise;
  
  silentRenewPromise = new Promise((resolve) => {
    const sessionStr = localStorage.getItem('shelfie_active_session');
    if (!sessionStr || !tokenClient) {
      resolve(null);
      return;
    }
    
    let sessionData;
    try {
      sessionData = JSON.parse(sessionStr);
    } catch(e) {
      resolve(null);
      return;
    }

    const originalCallback = tokenClient.callback;
    
    tokenClient.callback = (tokenResponse: any) => {
      tokenClient.callback = originalCallback;
      if (tokenResponse.error) {
        console.error('Silent renew failed:', tokenResponse.error);
        // Soft fail: do not remove shelfie_active_session so user can manually trigger
        cachedAccessToken = null;
        resolve(null);
        return;
      }
      cachedAccessToken = tokenResponse.access_token;
      resolve(cachedAccessToken);
    };

    try {
      // For a true silent refresh, we MUST catch the error instead of letting it throw up a block.
      // Additionally, if the popup blocker intervenes during a silent request, we swallow it.
      tokenClient.requestAccessToken({ 
        prompt: 'none', // Use 'none' for true silent background check
        login_hint: sessionData.userEmail || ''
      });
      
      // Safety timeout for when requestAccessToken just vanishes in silence
      setTimeout(() => {
        if (!cachedAccessToken) {
           tokenClient.callback = originalCallback;
           resolve(null);
        }
      }, 5000);
      
    } catch (e) {
      // Soft fail
      resolve(null);
    }
  });
  
  const result = await silentRenewPromise;
  silentRenewPromise = null;
  return result;
};

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  
  if (hasActiveSession()) {
    return await silentTokenRenew();
  }
  return null;
};

export const logout = async () => {
  cachedAccessToken = null;
  localStorage.removeItem('shelfie_active_session');
  // Clean up legacy keys just in case
  localStorage.removeItem('shelfie_auth_state');
  sessionStorage.removeItem('shelfie_access_token');
};
