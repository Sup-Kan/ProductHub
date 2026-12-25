# ProductHub

[Tiếng Việt](README.md) | **English**

A product discovery and management app built with React (Vite), Flask, and Firebase.

<p align="center">
  <a href="https://www.python.org/"><img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&amp;logoColor=white" /></a>
  <a href="https://flask.palletsprojects.com/"><img alt="Flask" src="https://img.shields.io/badge/Flask-3.1.3-222222?logo=flask&amp;logoColor=white" /></a>
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-19.3.1-087EA4?logo=react&amp;logoColor=white" /></a>
  <a href="https://vite.dev/"><img alt="Vite" src="https://img.shields.io/badge/Vite-8.3.5-646CFF?logo=vite&amp;logoColor=white" /></a>
  <a href="https://firebase.google.com/"><img alt="Firebase" src="https://img.shields.io/badge/Firebase-13.2.0-FFA000?logo=firebase&amp;logoColor=white" /></a>
</p>

## Requirements

- Git
- Node.js 22 LTS (minimum 20.19) and npm
- Python 3.10 or later
- A Google account (the free Firebase Spark plan is sufficient)

## Setup

### 1. Clone the repository

```bash
git clone <GitHub-repository-URL> ProductHub
cd ProductHub
```

### 2. Create a Firebase project

Open [Firebase Console](https://console.firebase.google.com/).

1. Select **Add project** and enter a name. Google Analytics is optional.
2. Go to **Authentication → Get started → Sign-in method** and enable **Email/Password**.
3. Go to **Firestore Database → Create database**, select **Production mode**, and choose a nearby location. The location cannot be changed later.
4. In the Firestore **Rules** tab, paste the contents of [firestore.rules](firestore.rules) and select **Publish**.
5. Go to **Project settings → General → Your apps**, register a **Web** app and save the `firebaseConfig` values.
6. Go to **Project settings → Service accounts → Generate new private key** to download the backend JSON file. Store it outside the project, for example in `D:\\FirebaseCredentials\\`.

### 3. Configure the backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and set the absolute path to the service account file.

```text
FIREBASE_CREDENTIALS=D:/FirebaseCredentials/serviceAccountKey.json
```

### 4. Configure the frontend

From the project root, run

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and fill in the values from `firebaseConfig` in step 2.

```text
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 5. Import sample data

From `backend`, with the virtual environment active, run

```bash
python scripts/seed_firestore.py --dry-run
python scripts/seed_firestore.py
```

The script displays the project ID and asks you to confirm it. By default it refuses to run if the `products` collection already contains data and never deletes data. Use `--skip-existing` to add only missing documents or `--force` to overwrite documents with matching IDs. Stable document IDs prevent duplicates on repeated runs.

Sample data is in [database/products.json](database/products.json). See [database/README.md](database/README.md) for the format.

### 6. Create an account and grant Admin access

The app provides a login screen. Create an account using **Firebase Console → Authentication → Users → Add user**, or use the `--create` option below. The script prompts for a password.

```bash
cd backend
python scripts/set_admin.py your-email@example.com
python scripts/set_admin.py your-email@example.com --create
python scripts/check_admin.py your-email@example.com
python scripts/check_admin.py --list
```

Use `--revoke` to revoke Admin access. Sign out and sign in again for the new permissions to take effect.

### 7. Run the app

Open two terminals from the project root.

```bash
# Terminal 1, backend
cd backend
python run.py
```

```bash
# Terminal 2, frontend
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The backend is at `http://127.0.0.1:5000`. Use `localhost` for the frontend because the backend allows that origin.

### 8. Quick check

- Open the home and shop pages to see the product list.
- Sign in as an Admin at `/login` and open `/admin`.
- Add, edit, or delete a product in the admin page.
- Confirm that a regular account cannot open `/admin`.

## Security

- Keep `.env`, `serviceAccountKey.json`, and `*firebase-adminsdk*.json` out of version control. If a key is exposed, delete it in Firebase Console under Service accounts and generate a new one.
- Firebase web configuration (`VITE_FIREBASE_*`) is public. Access is controlled by Authentication, Security Rules, and backend permission checks.
- Guests can read products through the API. Creating, updating, and deleting products require an Admin Firebase ID Token verified by the backend.
- `firestore.rules` blocks direct browser access to Firestore. The backend uses the Admin SDK.
- Do not put real Admin emails or passwords in source code or sample data.

## Troubleshooting

| Symptom | Common cause |
|---|---|
| Missing `FIREBASE_CREDENTIALS` or Service Account file | Create `backend/.env` and check the absolute path. |
| `auth/invalid-api-key` | Fill in `frontend/.env` and restart `npm run dev`. |
| CORS error | Open `localhost:5173` instead of `127.0.0.1:5173`. |
| Empty product list | Run the seed script or check whether products have `is_active = false`. |
| Admin page returns 403 | Sign out and sign in again to refresh the token. |
| Seed script reports existing data | Use `--skip-existing` or `--force` if appropriate. |

## Directory structure

```text
ProductHub/
├── backend/
│   ├── app/                    # Flask API and Firebase authentication
│   ├── scripts/
│   │   ├── seed_firestore.py   # Import sample data
│   │   ├── export_firestore.py # Export Firestore data to JSON
│   │   ├── set_admin.py        # Grant or revoke Admin access
│   │   └── check_admin.py      # Check Admin access
│   ├── .env.example
│   └── requirements.txt
├── frontend/                 # React and Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/        # Category and product management forms
│   │   │   ├── products/     # Product cards, lists and comments
│   │   │   ├── cart/         # Add-to-cart button
│   │   │   ├── auth/         # Sign-in and route components
│   │   │   ├── layout/       # Header and footer
│   │   │   ├── library/      # Personal library actions
│   │   │   └── shared/       # Table cells, pagination and dialogs
│   │   ├── contexts/         # Shared state
│   │   ├── pages/            # Application pages
│   │   ├── services/         # API calls
│   │   ├── styles/           # CSS by feature
│   │   └── index.css         # Imports CSS files
│   └── .env.example
├── database/                 # Sample product data
├── firestore.rules
├── firebase.json
├── README.md
└── README.en.md
```

## API

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/products` | Public |
| GET | `/api/products/<id>` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/<id>` | Admin |
| DELETE | `/api/products/<id>` | Admin |
