import { File, Paths } from 'expo-file-system';

export function readAuth() {
  try {
    const file = new File(Paths.document, 'fluently-auth.json');
    return file.exists ? JSON.parse(file.textSync()) : null;
  } catch {
    return null;
  }
}

export function writeAuth(auth) {
  try {
    const file = new File(Paths.document, 'fluently-auth.json');
    if (!auth) {
      if (file.exists) file.delete();
      return;
    }
    if (!file.exists) file.create();
    file.write(JSON.stringify(auth));
  } catch {
    // Keep the app usable when local storage is unavailable.
  }
}
