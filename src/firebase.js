import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyDo3ySW7B28XTaemc9JHnJWf_2iC8obr3A",
  authDomain: "giftregistry-pro.firebaseapp.com",
  projectId: "giftregistry-pro",
  storageBucket: "giftregistry-pro.firebasestorage.app",
  messagingSenderId: "42291153353",
  appId: "1:42291153353:web:fa530f78f6566bba3bc018",
  measurementId: "G-RK2W7X1BNT"
}

const app = initializeApp(firebaseConfig)
export const db   = getFirestore(app)
export const auth = getAuth(app)
