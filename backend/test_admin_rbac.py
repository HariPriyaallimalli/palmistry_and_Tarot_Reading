import uuid

BASE_URL = "http://localhost:8000/api/v1"

# We assume the app is running. If not, this is just for demonstration or manual testing.
# For a true E2E, we can just use starlette TestClient, but since the app isn't explicitly running in a background task, I'll use TestClient directly.
from fastapi.testclient import TestClient
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.main import app
from app.core.database import SessionLocal


client = TestClient(app)

def test_rbac_flow():
    # 1. Login as Super Admin (seeded in migration)
    response = client.post(f"{BASE_URL}/auth/admin-login", data={"username": "admin@example.com", "password": "admin123"})
    assert response.status_code == 200, "Super Admin login failed"
    super_admin_token = response.json()["access_token"]
    super_admin_headers = {"Authorization": f"Bearer {super_admin_token}"}
    
    # 2. Add a new Admin
    new_admin_data = {
        "full_name": "Test Admin",
        "email": f"testadmin_{uuid.uuid4()}@example.com",
        "password": "password123",
        "role": "ADMIN"
    }
    response = client.post(f"{BASE_URL}/admin/users/admin", json=new_admin_data, headers=super_admin_headers)
    assert response.status_code == 201, f"Super admin failed to create admin: {response.text}"
    new_admin = response.json()
    admin_id = new_admin["id"]
    
    # 3. Login as new Admin
    response = client.post(f"{BASE_URL}/auth/admin-login", data={"username": new_admin_data["email"], "password": "password123"})
    assert response.status_code == 200, "Normal Admin login failed"
    admin_token = response.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    # 4. Normal Admin tries to access Users list (Should succeed)
    response = client.get(f"{BASE_URL}/admin/users", headers=admin_headers)
    assert response.status_code == 200, "Normal Admin failed to access Users list!"
    
    # 5. Normal Admin tries to access User Dashboard (Should get 404 because new admin has no user profile created by default)
    response = client.get(f"{BASE_URL}/users/profile", headers=admin_headers)
    assert response.status_code == 404, "Normal Admin should get 404 for missing profile!"
    
    print("RBAC Tests Passed successfully!")

if __name__ == "__main__":
    test_rbac_flow()
