const W = window; W.__users = W.__users || {}; let cur = null; const ls = [];
const fire = () => ls.forEach(f => f(cur));
export const getAuth = () => ({});
export const onAuthStateChanged = (a, cb) => { ls.push(cb); setTimeout(() => cb(cur), 10); return () => {}; };
export const createUserWithEmailAndPassword = async (a, e, p) => { if (W.__users[e]) throw {code:'auth/email-already-in-use'}; const u = {uid:'U' + Math.random().toString(36).slice(2, 12).toUpperCase(), email:e, displayName:null}; W.__users[e] = {u, p}; cur = u; setTimeout(fire, 5); return {user:u}; };
export const signInWithEmailAndPassword = async (a, e, p) => { const r = W.__users[e]; if (!r || r.p !== p) throw {code:'auth/invalid-credential'}; cur = r.u; setTimeout(fire, 5); return {user:cur}; };
export const signOut = async () => { cur = null; fire(); };
export const updateProfile = async (u, d) => Object.assign(u, d);
export const sendPasswordResetEmail = async () => {};
