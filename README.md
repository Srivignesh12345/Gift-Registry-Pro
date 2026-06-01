# 💍 GiftRegistry Pro

A real-time Marriage Cash Gift Management Dashboard built with **React + Tailwind CSS + Firebase**.

---

## 🚀 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase
1. Go to [Firebase Console](https://console.firebase.google.com/) → Create a project
2. Enable **Firestore Database** (start in test mode)
3. Go to **Project Settings → Your Apps → Add Web App**
4. Copy the config and paste it into `src/firebase.js`

### 3. Run locally
```bash
npm run dev
```

### 4. Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # select "dist" as public folder, SPA: yes
npm run build
firebase deploy
```

---

## ✨ Features

| Feature | Details |
|---|---|
| 🏠 Dashboard | Live stats: total guests, amount, highest & average gift |
| ➕ Add Gift | Name, mobile, relation, side, amount, date, notes |
| 👥 Guest List | Search, filter by relation/side/amount, delete entries |
| 📊 Analytics | Pie chart (by relation), Bar chart (top 10), Daily collection |
| 🏆 Leaderboard | Top contributors ranked with medals |
| 📱 QR Entry | QR code for volunteers + quick entry form |
| ⬇ Export | PDF, Excel (.xlsx), CSV download |

---

## 🗂 Project Structure

```
src/
├── firebase.js          # Firebase config
├── App.jsx              # Routing + sidebar
├── main.jsx
├── index.css
├── hooks/
│   └── useGifts.js      # Real-time Firestore listener
└── components/
    ├── Dashboard.jsx
    ├── AddGift.jsx
    ├── GuestList.jsx
    ├── Analytics.jsx
    ├── Leaderboard.jsx
    └── QREntry.jsx
```

---

## 🔒 Firestore Rules (for production)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /gifts/{id} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

## 🔧 Enable Firebase Auth
1. Firebase Console → Authentication → Get Started
2. Enable **Email/Password** provider
3. Done — users can now register and sign in independently
