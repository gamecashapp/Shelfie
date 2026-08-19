import { getAccessToken } from './auth';

const FILE_NAME = 'book_tracker_data.json';
const COVERS_FOLDER_NAME = 'covers';

export async function getOrCreateCoversFolder(token: string): Promise<string> {
  const listUrl = new URL('https://www.googleapis.com/drive/v3/files');
  listUrl.searchParams.set('spaces', 'appDataFolder');
  listUrl.searchParams.set('q', `name='${COVERS_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder'`);
  
  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: `Bearer ${token}` }
  });
  const listData = await listRes.json();
  
  if (listData.files && listData.files.length > 0) {
    return listData.files[0].id;
  }
  
  const metadata = {
    name: COVERS_FOLDER_NAME,
    parents: ['appDataFolder'],
    mimeType: 'application/vnd.google-apps.folder'
  };
  
  const res = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: { 
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });
  const data = await res.json();
  return data.id;
}

export async function saveToDrive(data: any): Promise<void> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // Placeholder: Ensure covers folder exists for future compression sync pipeline
  await getOrCreateCoversFolder(token);

  // Find if file exists
  const listUrl = new URL('https://www.googleapis.com/drive/v3/files');
  listUrl.searchParams.set('spaces', 'appDataFolder');
  listUrl.searchParams.set('q', `name='${FILE_NAME}'`);
  
  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: `Bearer ${token}` }
  });
  const listData = await listRes.json();
  
  const fileId = listData.files && listData.files.length > 0 ? listData.files[0].id : null;
  
  const metadata = {
    name: FILE_NAME,
    parents: ['appDataFolder']
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([JSON.stringify(data)], { type: 'application/json' }));

  const url = fileId 
    ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart` 
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
    
  const method = fileId ? 'PATCH' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    body: form
  });

  if (!res.ok) {
    throw new Error('Failed to save to Drive');
  }
}

export async function loadFromDrive(): Promise<any | null> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const listUrl = new URL('https://www.googleapis.com/drive/v3/files');
  listUrl.searchParams.set('spaces', 'appDataFolder');
  listUrl.searchParams.set('q', `name='${FILE_NAME}'`);
  
  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: `Bearer ${token}` }
  });
  const listData = await listRes.json();

  if (!listData.files || listData.files.length === 0) {
    return null; // No file found
  }

  const fileId = listData.files[0].id;
  const getUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  
  const res = await fetch(getUrl, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    throw new Error('Failed to load from Drive');
  }

  return await res.json();
}
