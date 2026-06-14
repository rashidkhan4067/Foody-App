# 🍔 Foody - Premium Food Delivery Platform

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2056.0-4630EB?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.85.3-61DAFB?logo=react&logoColor=white)](https://reactnative.dev/)
[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-12.14.0-FFCA28?logo=firebase&logoColor=white)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

Foody is a modern, high-fidelity, mobile-first food delivery application designed to deliver an upscale culinary browsing and purchasing experience. Built using **Expo SDK 56**, **React Native 0.85**, and connected to **Firebase Services** (Authentication, Firestore, Storage) with a self-healing architecture that guarantees offline robustness.

🔗 **Repository Link**: [https://github.com/rashidkhan4067/Foody-App.git](https://github.com/rashidkhan4067/Foody-App.git)

---

## 🎨 Premium UI/UX Design System ("Modern Gourmet")

Foody transitions from standard, basic mobile layouts to a high-end gourmet culinary visual identity:

### 1. Theme Configuration & Design Tokens
Defined in [colors.js](file:///e:/Download/Foody/src/theme/colors.js), the design tokens enforce strict consistency across views:
* **Gourmet Coral** (`#FF5A36`): Highlight brand accents, calls-to-action, active price states.
* **Warm Gold** (`#F59E0B`): Star ratings, secondary elements, premium indicators.
* **Deep Charcoal** (`#111827`): Dominant text, high-contrast title typography.
* **Medium Slate Grey** (`#4B5563`): Balanced readability for subtexts and descriptions.
* **Emerald Green** (`#10B981`): Order states, verified items, promo status indicators.
* **Card Surface** (`#FFFFFF`): Elevated panels with rounded borders (`16px`-`18px`) and soft `rgba(17, 24, 39, 0.05)` shadows.

### 2. Micro-Animations & Fluidity
* **Toast Animations**: Sleek slide-in/fade-in system with custom durations that overlays content smoothly.
* **Press States**: Native scaling effects on interactive blocks (e.g. `AddToCart` scaling to `0.96` on touch).
* **Skeleton Loading**: High-end shimmering skeleton frames block layout layout structures during load phase transitions.

---

## ⚡ Self-Healing Architecture & Fallback Engine

Downtime or restricted network rules can cause mobile apps to hang indefinitely during Firestore fetching. Foody implements a custom **Resiliency Engine** inside [db.js](file:///e:/Download/Foody/src/services/db.js):

```mermaid
graph TD
    A[Start App Query] --> B{Firestore Available?};
    B -- Yes [Within 2.5s] --> C[Return Live Firestore Data];
    B -- No [Timeout / Error] --> D[Raise Failover Event];
    D --> E[Read Local Seeding Database];
    E --> F[Store Transactions in Local AsyncStorage];
    F --> G[Maintain Responsive Application State];
    C --> H[Standard View Update];
    G --> H;
```

### 1. 2.5-Second Query Timeout Wrapper
All database fetch calls are wrapped inside a promise racer. If the connection fails to establish or complete within `2500ms`, the transaction initiates automatic failover:
```javascript
export const executeDbOperation = async (operationPromise, fallbackData = null) => {
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('DATABASE_CONNECTION_TIMEOUT')), 2500)
  );
  try {
    return await Promise.race([operationPromise, timeoutPromise]);
  } catch (error) {
    console.warn("Failover active: Redirecting operation to Local AsyncStorage Database.", error);
    return fallbackData;
  }
};
```

### 2. State-Clean Toast Handler
To prevent React lifecycle exceptions (`Cannot update a component while rendering a different component`), the cart context is decoupled. Cart changes dispatch toasts *after* staging the items, avoiding nested render crashes during rapid item addition.

---

## 📁 Repository Directory Structure

```bash
Foody/
├── assets/                    # True PNG brand icons, splash overlays
├── src/
│   ├── components/            # Custom reusable UI cards and layout wrappers
│   │   ├── FoodItemCard.js    # Clean food items layout with floating controls
│   │   ├── RestaurantCard.js  # Sleek card with category labels, ratings & distance
│   │   ├── OrderHistoryCard.js# Status-aligned timeline summary card
│   │   └── SkeletonLoader.js  # Shimer-effect placeholder boxes
│   ├── config/
│   │   └── firebase.js        # Firebase SDK init credentials
│   ├── context/
│   │   ├── AuthContext.js     # Session logic and fallback profiles
│   │   ├── CartContext.js     # Non-blocking state-synchronized cart operations
│   │   └── ToastContext.js    # Decoupled slide-in visual indicators
│   ├── screens/               # Screen-level assemblies
│   │   ├── LoginScreen.js     # Elegant auth input cards with inline vectors
│   │   ├── SignupScreen.js    # Form structure with dynamic map pin inputs
│   │   ├── HomeScreen.js      # Custom greeting, categories carousel & popular dish grids
│   │   ├── RestaurantScreen.js# Hero cover view with float overlays
│   │   ├── CartScreen.js      # Breakdowns, promo sections, and CTA modules
│   │   ├── SearchScreen.js    # Dynamic input search query filter
│   │   ├── OrdersListScreen.js# Full history logs for order records
│   │   ├── ProfileScreen.js   # Personal credential forms
│   │   └── OrderTrackingScreen.js # Timeline checkout steps
│   ├── services/
│   │   ├── db.js              # Resilient Database API wrapper
│   │   └── seedData.js        # Seeding datasets (cuisines, dishes, spots)
│   └── theme/
│       └── colors.js          # Core design tokens
├── App.js                     # Root entry point & navigator assembly
├── app.json                   # Expo configs & Android adaptive icons
├── eas.json                   # Cloud build profiles (including APK preview)
└── Foody_Project_Documentation.pdf # Technical Documentation Manual (PDF)
```

---

## 💾 Database Schemas

### 1. Restaurant Collection Schema (`restaurants`)
```json
{
  "id": "restaurant_unique_id",
  "name": "Culinary Spot Name",
  "image": "https://storage_bucket_url/image.jpg",
  "cuisineType": "Italian",
  "cuisineLabel": "Italian • Pasta • Gourmet",
  "rating": 4.8,
  "deliveryTime": "20-30 min",
  "minOrder": 15.00,
  "featured": true,
  "menu": {
    "starters": [
      {
        "id": "starter_id",
        "name": "Food Item Name",
        "description": "Short culinary description.",
        "price": 8.99,
        "image": "https://storage_bucket_url/item.jpg"
      }
    ],
    "mains": [],
    "drinks": [],
    "desserts": []
  }
}
```

### 2. User Collection Schema (`users`)
```json
{
  "uid": "firebase_auth_uid",
  "name": "Chef Full Name",
  "email": "user@domain.com",
  "phone": "+1 (555) 019-2834",
  "address": "120 Gourmet St, Flavor City",
  "avatar": "https://storage_bucket_url/profile.jpg",
  "createdAt": "ISO_Timestamp"
}
```

---

## 🛠️ Installation & Setup

### 1. Clone & Install
```bash
git clone https://github.com/rashidkhan4067/Foody-App.git
cd Foody-App
npm install
```

### 2. Environment Configurations
Create a `.env` file at the root of the project to map the Firebase API keys. The `.env` file is automatically ignored by git inside `.gitignore` for security:
```ini
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyCgghZQQHTmNx7FMVSz1QiN7Fll-mPB8fY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=foody-app-9a801.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=foody-app-9a801
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=foody-app-9a801.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=418333792698
EXPO_PUBLIC_FIREBASE_APP_ID=1:418333792698:android:91de1261370a5a4cf76583
```

### 3. Execution Commands
- **Metro Dev Bundler**: `npm start`
- **Run on Web Port**: `npm run web`
- **Run on Android Emulator/Device**: `npm run android`
- **Run on iOS Simulator**: `npm run ios`

---

## 📦 EAS Cloud Build Operations

The configuration in [eas.json](file:///e:/Download/Foody/eas.json) defines a standalone APK target inside the `preview` profile:

### 1. Authenticate EAS CLI
```bash
npx eas-cli login
```

### 2. Initialize Expo Project Links
```bash
npx eas-cli project:init
```

### 3. Generate Android APK
```bash
npm run build:apk
```
*EAS Build will compile the application in the cloud, sign the application packages using remote keystores, and generate a QR code for direct download and installation.*

---

## 🔧 Troubleshooting Guides

### 1. AAPT resource compilation failed (Gradle Build)
* **Problem**: Build fails with `AAPT: error: file failed to compile` pointing to `assets_icon.png` in release drawables.
* **Cause**: Placeholder PNG files in the `assets/` directory were JPEGs saved with a `.png` extension. The strict AAPT resource compiler rejects non-PNG byte signatures.
* **Solution**: Ensure all assets have proper PNG magic bytes (`89 50 4E 47`). Run the image converter helper or re-save the files via image editors before building.

### 2. Metro Bundler Caching
* **Problem**: Styling or asset path changes do not reflect in the local runner.
* **Solution**: Force clear the bundler cache:
  ```bash
  npx expo start -c
  ```

---

## 📄 Complete Project Documentation
A detailed PDF manual containing full database schemas, design specification matrices, and detailed build guidelines has been generated for your convenience:
🔗 **[Foody_Project_Documentation.pdf](./Foody_Project_Documentation.pdf)**
*(Or rebuild dynamically using `npm run doc:pdf`)*
