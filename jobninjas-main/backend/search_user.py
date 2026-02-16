import asyncio
import os
import sys
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import re

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "novaninjas")

async def search_users():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    # Check exact match
    print("1. Exact match for 'harshith.kavivas@gmail.com':")
    user = await db.users.find_one({"email": "harshith.kavivas@gmail.com"})
    print(f"   Result: {'Found' if user else 'Not found'}\n")
    
    # Check case-insensitive
    print("2. Case-insensitive match:")
    user = await db.users.find_one({"email": {"$regex": "^harshith.kavivas@gmail.com$", "$options": "i"}})
    print(f"   Result: {'Found' if user else 'Not found'}\n")
    
    # Check partial match (contains harshith)
    print("3. Users containing 'harshith' in email:")
    users = await db.users.find({"email": {"$regex": "harshith", "$options": "i"}}).to_list(length=None)
    if users:
        for u in users:
            print(f"   - {u.get('email')} ({u.get('name')}) - Role: {u.get('role')}")
    else:
        print("   None found\n")
    
    # Show all users with their full details
    print("\n4. All users in database:")
    all_users = await db.users.find({}).to_list(length=None)
    for u in all_users:
        print(f"   Email: {u.get('email')}")
        print(f"   Name: {u.get('name')}")
        print(f"   Role: {u.get('role')}")
        print(f"   ID: {u.get('_id')}")
        print()
    
    client.close()

if __name__ == "__main__":
    asyncio.run(search_users())
