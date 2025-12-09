# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Node.js
Make sure you have Node.js 16+ installed. Download from [nodejs.org](https://nodejs.org/)

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Setup

#### Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Name it "A2Z Pallets" (or your preferred name)
4. Follow the setup wizard

#### Enable Authentication
1. In Firebase Console, go to "Authentication"
2. Click "Get Started"
3. Enable "Email/Password" provider
4. Enable "Google" provider
5. Add authorized domain if needed

#### Create Firestore Database
1. Go to "Firestore Database"
2. Click "Create Database"
3. Start in "Production mode" (we'll add rules)
4. Choose a location close to your users

#### Add Firestore Security Rules
1. Go to Firestore Database > Rules
2. Replace with the rules from README.md
3. Click "Publish"

#### Get Firebase Config
1. Go to Project Settings (gear icon)
2. Scroll to "Your apps"
3. Click Web icon (</>)
4. Register app with a nickname
5. Copy the config object
6. Paste into `src/firebase/config.js`

### 4. Create Admin User
1. Go to Authentication > Users
2. Click "Add user"
3. Email: `satindersandhu138@gmail.com`
4. Set a password
5. Click "Add user"

### 5. Test the Application
```bash
npm run dev
```

Visit `http://localhost:3000` and test:
- Public website navigation
- Login with admin email
- Login with another email (should go to sales portal)
- Upload sample CSV (use `sample_leads.csv`)
- Make a test call
- Schedule a test meeting

## Troubleshooting

### Firebase Connection Issues
- Check that your Firebase config is correct
- Verify Firestore is enabled
- Check browser console for errors

### Authentication Issues
- Ensure Email/Password is enabled
- Check that Google Sign-In is enabled
- Verify authorized domains

### CSV Upload Issues
- Ensure CSV has proper headers: name, number, description, website
- Check that at least name or number is provided
- Verify file is .csv format

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 16+)

## Next Steps

1. Replace placeholder images with actual pallet photos
2. Customize content on public pages (About, Products, etc.)
3. Add your actual pricing information
4. Test with real sales team
5. Deploy to production

## Production Deployment

### Firebase Hosting (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
1. Connect your Git repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy!

