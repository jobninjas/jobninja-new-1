import asyncio
import os
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "novaninjas")

async def check_both():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    emails_to_check = ["srkreddy452@gmail.com", "harshith.kavivas@gmail.com"]
    
    print(f"Checking users in {DB_NAME}...\n")
    
    for email in emails_to_check:
        user = await db.users.find_one({"email": email})
        if user:
            print(f"✅ Found: {email}")
            print(f"   Name: {user.get('name')}")
            print(f"   Role: {user.get('role')}")
            print(f"   ID: {user.get('_id')}")
        else:
            print(f"❌ Not found: {email}")
        print()
    
    # Also list all users
    print("All users in database:")
    all_users = await db.users.find({}).to_list(length=None)
    for u in all_users:
        print(f"  - {u.get('email')} ({u.get('name')}) - Role: {u.get('role')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_both())
