import { File, Paths } from 'expo-file-system';

export const defaults = { showGrades: true, showNotice: true, showBadge: true };
export type Preferences = typeof defaults;

// Device-wide display choices only. No account identifiers or school records.
function preferenceFile() {
  return new File(Paths.document, 'notika-display-v1.json');
}

export function loadPreferences(): Preferences {
  try {
    const file = preferenceFile();
    if (!file.exists) return defaults;
    const saved = JSON.parse(file.textSync());
    const result = { ...defaults };
    for (const key of Object.keys(defaults) as (keyof Preferences)[]) {
      if (typeof saved?.[key] === 'boolean') result[key] = saved[key];
    }
    return result;
  } catch {
    return defaults;
  }
}

export function savePreferences(value: Preferences) {
  preferenceFile().writeSync(JSON.stringify(value));
}
