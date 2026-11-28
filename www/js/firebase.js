import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,updateProfile,GoogleAuthProvider,signInWithPopup,signInWithCredential} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,doc,getDoc,getDocs,setDoc,collection,addDoc,query,orderBy,limit,where,onSnapshot} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const cfg=window.FIREBASE_CONFIG||{};
const rj=()=>Promise.reject({code:"app/not-configured"});
if(!cfg.apiKey||/^YOUR/.test(cfg.apiKey)){
 window.AUTHSTATE="out";
 window.FBA={signup:rj,login:rj,reset:rj,logout:rj,google:rj};
 if(window.onAuth)window.onAuth();
}else{
 const app=initializeApp(cfg),auth=getAuth(app),fs=getFirestore(app);
 const snap=s=>({exists:s.exists(),id:s.id,data:()=>s.data()});
 const DB={
  doc:p=>({get:()=>getDoc(doc(fs,p)).then(snap),set:d=>setDoc(doc(fs,p),d)}),
  collection:n=>{
   const c=collection(fs,n.startsWith("chat_")?"chats/"+n.slice(5)+"/msgs":n);let q=c;
   const o={orderBy:(f,d)=>{q=query(q,orderBy(f,d||"asc"));return o;},limit:k=>{q=query(q,limit(k));return o;},onSnapshot:(a,b)=>onSnapshot(q,s=>a({docs:s.docs.map(snap)}),b),add:d=>addDoc(c,d)};
   return o;
  }
 };
 const UCo={
  me:async()=>{const u=auth.currentUser;return {id:u.uid,name:u.displayName||"",email:u.email||"",avatarUrl:u.photoURL||""};},
  profiles:async ids=>{const r={};await Promise.all([...new Set(ids)].map(async i=>{const s=await getDoc(doc(fs,"profiles",i));const d=s.exists()?s.data():{};r[i]={id:i,name:d.name||"",avatarUrl:d.photo||""};}));return r;},
  search:async q=>{q=q.trim().toLowerCase();if(!q)return [];const s=await getDocs(query(collection(fs,"profiles"),where("nameLower",">=",q),where("nameLower","<=",q+"\uf8ff"),limit(8)));return s.docs.map(d=>({id:d.id,name:d.data().name||"",avatarUrl:d.data().photo||""}));}
 };
 const ensureProfile=u=>{const n=u.displayName||(u.email||"Atlet").split("@")[0];return setDoc(doc(fs,"profiles",u.uid),{name:n,nameLower:n.toLowerCase(),photo:u.photoURL||""},{merge:true});};
 window.FBname=n=>{const u=auth.currentUser;if(u)setDoc(doc(fs,"profiles",u.uid),{name:n,nameLower:n.toLowerCase()},{merge:true}).catch(()=>{});};
 window.FBA={
  signup:async(n,e,p)=>{const c=await createUserWithEmailAndPassword(auth,e,p);await updateProfile(c.user,{displayName:n});await ensureProfile(auth.currentUser);window.ME=await UCo.me();if(window.onAuth)window.onAuth();},
  login:(e,p)=>signInWithEmailAndPassword(auth,e,p),
  reset:e=>sendPasswordResetEmail(auth,e),
  logout:()=>signOut(auth),
  google:async()=>{const N=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.FirebaseAuthentication;if(N){const r=await N.signInWithGoogle({skipNativeAuth:true});await signInWithCredential(auth,GoogleAuthProvider.credential(r.credential.idToken));}else{await signInWithPopup(auth,new GoogleAuthProvider());}}
 };
 onAuthStateChanged(auth,async u=>{
  try{
   if(u){await ensureProfile(u);window.DBc=DB;window.UC=UCo;window.ME=await UCo.me();window.AUTHSTATE="in";}
   else{window.DBc=null;window.UC=null;window.ME=null;window.AUTHSTATE="out";}
  }catch(e){window.AUTHSTATE=u?"in":"out";}
  if(window.onAuth)window.onAuth();
 });
}
