import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, writeBatch, onSnapshot, query, where, increment } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBd2ioT4DWFCNJzei9pbgooOPUf4unFRVY",
  authDomain: "tappni.firebaseapp.com",
  projectId: "tappni",
  storageBucket: "tappni.firebasestorage.app",
  messagingSenderId: "597863291926",
  appId: "1:597863291926:web:4268ec8ff9c62bc6b3e937"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const q = (col, f) => f ? query(collection(db, col), where(f[0], f[1], f[2])) : collection(db, col);
const list = s => s.docs.map(d => ({id: d.id, ...d.data()}));
const T = (p, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({code:'timeout', message:'Databáze neodpovídá (' + what + ')'}), 15000))]);

window.API = {
  onAuth: cb => onAuthStateChanged(auth, cb),
  register: async (email, pass, name) => { const c = await createUserWithEmailAndPassword(auth, email, pass); await updateProfile(c.user, {displayName: name}); return c.user; },
  login: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
  logout: () => signOut(auth),
  reset: email => sendPasswordResetEmail(auth, email),
  subCol: (col, f, cb, err) => onSnapshot(q(col, f), s => cb(list(s)), err),
  subDoc: (col, id, cb, err) => onSnapshot(doc(db, col, id), d => cb(d.exists() ? {id: d.id, ...d.data()} : null), err),
  getCol: async (col, f) => list(await T(getDocs(q(col, f)), 'čtení ' + col)),
  set: (col, id, data, merge = true) => T(setDoc(doc(db, col, id), data, {merge}), 'set ' + col),
  add: (col, data) => T(addDoc(collection(db, col), data), 'add ' + col),
  upd: (col, id, data) => T(updateDoc(doc(db, col, id), data), 'upd ' + col),
  batchSet: (col, rows) => { const b = writeBatch(db); rows.forEach(r => b.set(doc(db, col, r.id), r)); return T(b.commit(), 'batch ' + col); },
  del: (col, id) => T(deleteDoc(doc(db, col, id)), 'del ' + col),
  inc: n => increment(n)
};
window.dispatchEvent(new Event('api-ready'));
