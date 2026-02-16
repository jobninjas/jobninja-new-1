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

async def list_all_users():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    users = await db.users.find({}).to_list(length=None)
    print(f"\nFound {len(users)} user(s):\n")
    for u in users:
        print(f"  - Email: {u.get('email')}")
        print(f"    Name: {u.get('name')}")
        print(f"    Role: {u.get('role')}")
        print()
    
    client.close()

if __name__ == "__main__":
    asyncio.run(list_all_users())
