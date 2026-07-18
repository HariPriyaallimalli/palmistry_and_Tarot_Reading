import requests
import uuid
import json

BASE_URL = "http://127.0.0.1:8000/api/v1"

def run_admin_test():
    email = "testuser@example.com"
    password = "password123"

    
    res = requests.post(f"{BASE_URL}/auth/login", data={"username": email, "password": password})
    token = res.json()["access_token"]
    role = res.json()["role"]
    headers = {"Authorization": f"Bearer {token}"}
    
    print(f"Logged in as role: {role}")
    
    if role != "Admin":
        print("Skipping admin tests as user is not an Admin.")
        return

    print("2. Fetching Admin Analytics...")
    res = requests.get(f"{BASE_URL}/admin/analytics", headers=headers)
    print(res.status_code, res.text)
    
    print("3. Fetching User Management...")
    res = requests.get(f"{BASE_URL}/admin/users", headers=headers)
    print(res.status_code, res.text[:200])

if __name__ == "__main__":
    try:
        run_admin_test()
    except Exception as e:
        print(f"Test failed: {str(e)}")
