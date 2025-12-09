# A2Z Pallets - Website and CRM System

A comprehensive website and CRM system for A2Z Pallets, featuring a public website, sales portal, and admin dashboard.

## Features

### Public Website
- **Home Page**: Showcase of A2Z Pallets services and products
- **About Page**: Company information and values
- **Products Page**: Detailed product listings with images
- **Pricing Page**: Transparent pricing information
- **Contact Page**: Contact form and company information

### Sales Portal
- **Daily Targets**: Track 50 calls and 5 meetings per day
- **Game-like UI**: Engaging interface with progress tracking
- **Call Management**: 
  - Make calls to leads
  - Track call responses (Positive/Negative/No Response)
  - Add notes for each call
  - View call history
- **Meeting Management**:
  - Schedule meetings with leads who gave positive responses
  - Track meeting status (Scheduled/Completed/Cancelled)
  - View today's meetings
  - Cold visit suggestions after completing calls
- **Lead Management**:
  - View all leads
  - Upload leads via CSV (name, number, description, website)
  - Search and filter leads
  - Export leads to CSV
  - View lead history

### Admin Portal
- **Dashboard**: 
  - Overview of all sales activities
  - Today's statistics
  - Sales team performance tracking
- **Leads Management**: 
  - View all leads in the system
  - Search and filter leads
  - Export leads data
- **Activity Log**: 
  - View all calls and meetings
  - Filter by activity type
  - Real-time activity tracking

## Technology Stack

- **React 18** - UI framework
- **React Router** - Routing
- **Firebase/Firestore** - Backend and database
- **Firebase Authentication** - User authentication
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **PapaParse** - CSV parsing
- **date-fns** - Date utilities

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password and Google)
3. Create a Firestore database
4. Copy your Firebase configuration from Firebase Console > Project Settings > Your apps
5. Create a `.env` file in the root directory with your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

**Security Note**: 
- The `.env` file is already in `.gitignore` and will not be committed to version control
- Firebase client configuration is safe to expose in frontend code (security is enforced through Firestore Security Rules)
- However, using environment variables is a best practice for organization and to avoid committing secrets
- See `.env.example` for a template (copy to `.env` and fill in your values)

### 3. Firestore Security Rules

Set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Leads collection - readable by all authenticated users, creatable by all, updatable/deletable by admins
    match /leads/{leadId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.token.email == 'satindersandhu138@gmail.com';
    }
    
    // Calls collection - users can read/write their own calls, admins can read all
    match /calls/{callId} {
      allow read: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.token.email == 'satindersandhu138@gmail.com');
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.token.email == 'satindersandhu138@gmail.com');
    }
    
    // Meetings collection - users can read/write their own meetings, admins can read all
    match /meetings/{meetingId} {
      allow read: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.token.email == 'satindersandhu138@gmail.com');
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.token.email == 'satindersandhu138@gmail.com');
    }
  }
}
```

### 4. Create Admin User

1. Go to Firebase Console > Authentication
2. Add a user with email: `satindersandhu138@gmail.com`
3. Set a password for this user

### 5. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## CSV Upload Format

When uploading leads via CSV, use the following format:

```csv
name,number,description,website
John Doe,555-1234,Manufacturing company,https://example.com
Jane Smith,555-5678,Distribution center,https://example2.com
```

**Note**: All columns are optional except that at least `name` or `number` should be provided.

## Authentication

- **Admin Access**: Login with `satindersandhu138@gmail.com` to access the Admin Portal
- **Sales Access**: Any other email will access the Sales Portal
- **Google Sign-In**: Users can also sign in with Google

## Project Structure

```
src/
├── contexts/          # React contexts (AuthContext)
├── firebase/          # Firebase configuration
├── hooks/             # Custom hooks (useDailyProgress)
├── layouts/           # Layout components (Public, Admin, Sales)
├── pages/
│   ├── admin/        # Admin portal pages
│   ├── auth/         # Authentication pages
│   ├── public/       # Public website pages
│   └── sales/        # Sales portal pages
└── App.jsx           # Main app component
```

## Features in Detail

### Sales Portal Features

1. **Daily Progress Tracking**
   - Visual progress bars for calls and meetings
   - Real-time updates
   - Achievement notifications

2. **Call Management**
   - Select leads to call
   - Mark call responses (Positive/Negative/No Response)
   - Add detailed notes
   - View call history per lead

3. **Meeting Scheduling**
   - Schedule meetings with leads who gave positive responses
   - Set date, time, and location
   - Track meeting status
   - View all today's meetings

4. **Lead Management**
   - Upload leads via CSV
   - Search and filter leads
   - View lead details and history
   - Export leads

### Admin Portal Features

1. **Dashboard**
   - Total leads, calls, and meetings statistics
   - Today's activity overview
   - Sales team performance by individual

2. **Lead Management**
   - View all leads
   - Advanced search and filtering
   - Export functionality

3. **Activity Monitoring**
   - Real-time activity log
   - Filter by activity type
   - View detailed call and meeting information

## Building for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## Deployment

You can deploy this application to:
- **Firebase Hosting**
- **Vercel**
- **Netlify**
- Any static hosting service

For Firebase Hosting:

```bash
npm run build
firebase deploy
```

## Images and 3D Models

The website currently uses placeholder images from Unsplash. To complete the website:

1. **Replace placeholder images** with actual wooden pallet images:
   - Home page hero image
   - Product images on Products page
   - Any other pallet-related imagery

2. **Add 3D models** (optional):
   - Consider adding 3D pallet models using Three.js or similar library
   - Update the Products page to include interactive 3D views

3. **Image sources**:
   - Use high-quality images of your actual pallets
   - Ensure images are optimized for web (compressed, proper formats)
   - Recommended: Use WebP format for better performance

## Notes

- The application uses placeholder images from Unsplash. Replace these with actual pallet images.
- All dates and times are stored in Firestore and converted to JavaScript Date objects when needed.
- The CSV upload handles empty columns gracefully - at least name or number should be provided.
- The system automatically routes users based on their email address.

## Support

For issues or questions, please contact the development team.

## License

Proprietary - A2Z Pallets

