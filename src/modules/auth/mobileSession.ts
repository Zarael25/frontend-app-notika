import * as SecureStore from 'expo-secure-store';

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || (__DEV__ ? 'http://127.0.0.1:4000/api/v1' : '');
const local = __DEV__ && /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2):4000\/api\/v1$/.test(base);
const lab = __DEV__ && base === 'http://127.0.0.1:14016/api/v1';
export const loginEnvironment = lab ? 'Prueba aislada · Solo cuenta ficticia' : local ? 'Notika · Servidor habitual' : null;
const apiMode = lab || local || /^https:\/\/[^/]+\//.test(base);
const key = lab ? 'notika.m16.local.v1' : __DEV__ ? 'notika.dev.mobile.v1' : 'notika.mobile.v1';
type Session = { channel: string; tokenType: string; accessToken: string; refreshToken: string; expiresAt: string; refreshExpiresAt: string };
let access: { token:string; until:number } | undefined;


async function request(route: string, body?: object, token?: string, method = body ? 'POST' : 'GET') {
  if (!apiMode) throw new Error('Dirección de API inválida');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    return await fetch(base + '/' + route, {
      method, credentials:'omit', signal:controller.signal,
      headers:{'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token} : {})},
      body: body ? JSON.stringify(body) : undefined,
    });
  } finally { clearTimeout(timer); }
}

async function save(response: Response) {
  if (!response.ok) throw new Error('No se pudo iniciar la sesión');
  const session: Session = await response.json();
  if (session.channel !== 'mobile' || session.tokenType !== 'Bearer' ||
      typeof session.refreshToken !== 'string' || !session.refreshToken ||
      typeof session.accessToken !== 'string' || !session.accessToken ||
      !(Date.parse(session.expiresAt) > Date.now()) || !(Date.parse(session.refreshExpiresAt) > Date.now()))
    throw new Error('Sesión inválida');
  await SecureStore.setItemAsync(key,JSON.stringify({ base, refreshToken:session.refreshToken }), {
    keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  access = {token:session.accessToken,until:Date.parse(session.expiresAt)};
  return access.token;
}

async function login(identityNumber:string,password:string) {
  const response = await request('auth/mobile/login',{identityNumber,password});
  if ([400,401,403].includes(response.status)) return null;
  await save(response);
  return profile();
}

async function refresh() {
  const stored = await SecureStore.getItemAsync(key);
  if (!stored) return null;
  let entry;
  try { entry = JSON.parse(stored); } catch { return forget(); }
  if (entry?.base !== base || typeof entry.refreshToken !== 'string') return forget();
  const response = await request('auth/mobile/refresh',{refreshToken:entry.refreshToken});
  if ([400,401,403].includes(response.status)) return forget();
  return save(response);
}

async function accessToken() {
  if (access && access.until > Date.now()+30000) return access.token;
  return refresh();
}

export type StudentSession = { displayName: string; expiresAt: number };

async function profile(): Promise<StudentSession | null> {
  let token = await accessToken();
  if (!token) return null;
  let result = await request('auth/me', undefined, token);
  if (result.status === 401) {
    access = undefined;
    token = await accessToken();
    if (!token) return null;
    result = await request('auth/me', undefined, token);
  }
  if ([401,403].includes(result.status)) return forget();
  if (!result.ok) throw new Error('No se pudo comprobar la sesión');
  const user = await result.json();
  if (user.channel !== 'mobile' || user.systemRole || !Array.isArray(user.roles) ||
      !user.roles.includes('student') || typeof user.displayName !== 'string' ||
      !user.displayName.trim() || !(Date.parse(user.expiresAt) > Date.now())) return forget();
  return { displayName: user.displayName.trim(), expiresAt: Date.parse(user.expiresAt) };
}

async function forget() {
  access = undefined;
  await SecureStore.deleteItemAsync(key);
  return null;
}

// A foreground check must finish before logout can revoke a rotated session.
let pending = Promise.resolve();
function serial<T>(task: () => Promise<T>) {
  const result = pending.then(task);
  pending = result.then(() => {}, () => {});
  return result;
}

export const resume = () => serial(profile);
export const pushLab = lab;
export const localAndroid = local || lab;
export const androidStatus = () => serial(async()=>{
  const state=await studentData('devices/current') as {pushEnabled?:boolean;platform?:string}|null;
  if(typeof state?.pushEnabled!=='boolean')throw Error('Sin sesión');
  return state.pushEnabled && state.platform==='android';
});
export const registerAndroid = (pushToken:string|null) => serial(async () => {
  if (!localAndroid || !access) return false;
  const token = await accessToken();
  if (!token) return false;
  const body=pushToken?{platform:'android',pushEnabled:true,pushToken}:{platform:'android',pushEnabled:false};
  const response = await request('devices/current',body,token,'PUT');
  return response.ok;
});
export const signIn = (identity: string, password: string) => serial(() => login(identity, password));
export const signOut = () => serial(async () => {
  try {
    const token = await accessToken();
    if (token) {
      const result = await request('auth/logout', {}, token);
      if (!result.ok && result.status !== 401) throw new Error('No se pudo cerrar la sesión remota');
    }
  } finally {
    await forget();
  }
});

async function studentData(route:string,body?:object) {
  let token = await accessToken();
  if (!token) return null;
  let response = await request(route, body, token);
  if (response.status === 401) {
    access = undefined;
    token = await accessToken();
    if (!token) return null;
    response = await request(route, body, token);
  }
  if (response.status === 401) return forget();
  if (!response.ok) throw new Error('Consulta no disponible');
  return response.json() as Promise<unknown>;
}

export const academicContext = (periodId?: string) => serial(() =>
  studentData('academic/context' + (periodId ? '?periodId=' + encodeURIComponent(periodId) : '')));

export const publishedGrades=(seat:string,period:string)=>serial(()=>studentData(
  'grades?classEnrollmentId='+encodeURIComponent(seat)+'&periodId='+encodeURIComponent(period)));

export const studentInbox = (periodId:string,notificationIds?:string[]) => serial(() =>
  notificationIds ? studentData('notifications/read',{periodId,notificationIds}) :
    studentData('notifications?periodId='+encodeURIComponent(periodId)));
