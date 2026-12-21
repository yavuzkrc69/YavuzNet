import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Firebase Web uygulaması yapılandırması
const firebaseConfig = {

  apiKey: "AIzaSyAs4dMfwGVdB1ltngXWHh2aVBt798ySP-I",

  authDomain: "cloudhost-app.firebaseapp.com",

  projectId: "cloudhost-app",

  storageBucket: "cloudhost-app.firebasestorage.app",

  messagingSenderId: "230468600450",

  appId: "1:230468600450:web:9dbe7ac121a14370b7aa9b"

};



const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);