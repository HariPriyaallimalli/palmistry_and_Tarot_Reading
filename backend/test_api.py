import requests

BASE_URL = "http://127.0.0.1:8000/api/v1"

def run_tests():
    print("--- Starting Integration Tests ---")
    
    # 1. Register User
    print("\n1. Register User")
    reg_data = {
        "email": "testuser@example.com",
        "password": "password123"
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    if r.status_code == 201:
        print("Register SUCCESS")
    elif r.status_code == 400 and "already exists" in r.text:
        print("Register SKIPPED (already exists)")
    else:
        print(f"Register FAILED: {r.status_code} {r.text}")

    # 2. Login User
    print("\n2. Login User")
    login_data = {
        "username": "testuser@example.com",
        "password": "password123"
    }
    r = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if r.status_code == 200:
        token = r.json().get("access_token")
        print("Login SUCCESS")
    else:
        print(f"Login FAILED: {r.status_code} {r.text}")
        return

    headers = {"Authorization": f"Bearer {token}"}

    # 3. Get Profile
    print("\n3. Get Profile")
    r = requests.get(f"{BASE_URL}/users/profile", headers=headers)
    if r.status_code == 200:
        print("Get Profile SUCCESS")
    else:
        print(f"Get Profile FAILED: {r.status_code} {r.text}")

    # 4. Update Profile
    print("\n4. Update Profile")
    update_data = {
        "full_name": "Updated Mystic",
        "age_group": "25-34"
    }
    r = requests.put(f"{BASE_URL}/users/profile", json=update_data, headers=headers)
    if r.status_code == 200:
        print("Update Profile SUCCESS")
    else:
        print(f"Update Profile FAILED: {r.status_code} {r.text}")

if __name__ == "__main__":
    run_tests()
