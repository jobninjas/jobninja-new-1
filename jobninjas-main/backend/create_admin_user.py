import asyncio
import os
import sys
import uuid
import bcrypt
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Fix Windows console encoding
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "novaninjas")

def hash_password(password: str) -> str:
    """Hash password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

async def create_admin_user(email: str, password: str, name: str):
    print(f"Connecting to {DB_NAME}...")
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    try:
        # Check if user already exists
        existing_user = await db.users.find_one({"email": email})
        if existing_user:
            print(f"❌ User with email {email} already exists!")
            print(f"   Current role: {existing_user.get('role', 'customer')}")
            return
        
        # Create user data matching the User model structure
        user_id = str(uuid.uuid4())
        password_hash = hash_password(password)
        verification_token = str(uuid.uuid4())
        referral_code = f"INV-{uuid.uuid4().hex[:6].upper()}"
        
        user_dict = {
            "id": user_id,
            "email": email,
            "name": name,
            "password_hash": password_hash,
            "role": "admin",  # Set as admin
            "plan": None,
            "is_verified": True,  # Set as verified for admin
            "verification_token": verification_token,
            "referral_code": referral_code,
            "referred_by": None,
            "ai_applications_bonus": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Insert user into database
        result = await db.users.insert_one(user_dict)
        
        if result.inserted_id:
            print(f"✅ Successfully created admin user!")
            print(f"   Name: {name}")
            print(f"   Email: {email}")
            print(f"   Role: admin")
            print(f"   ID: {user_id}")
            print(f"   Verified: True")
        else:
            print("❌ Failed to create user!")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        client.close()

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python create_admin_user.py <email> <password> <name>")
        print("\nExample:")
        print('  python create_admin_user.py "srkreddy452@gmail.com" "yourpassword" "Your Name"')
        sys.exit(1)
    
    email = sys.argv[1]
    password = sys.argv[2]
    name = sys.argv[3]
    
    asyncio.run(create_admin_user(email, password, name))
