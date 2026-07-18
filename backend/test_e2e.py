import requests
import json
import time
import os
import uuid

BASE_URL = "http://localhost:8000/api/v1"
TEST_USER_EMAIL = f"testuser_{uuid.uuid4().hex[:8]}@example.com"
TEST_USER_PASSWORD = "password123"
ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "adminpassword123"

def print_result(step, response, expected_status=[200, 201, 202, 204]):
    if response.status_code in expected_status:
        print(f"✅ {step} - SUCCESS ({response.status_code})")
        return True
    else:
        print(f"❌ {step} - FAILED ({response.status_code})")
        print(f"Response: {response.text}")
        return False

def run_tests():
    print("Starting End-to-End API Tests...")
    
    # 1. Register User
    res = requests.post(f"{BASE_URL}/auth/register", json={
        "email": TEST_USER_EMAIL,
        "password": TEST_USER_PASSWORD
    })
    if not print_result("User Registration", res): return

    # 2. User Login
    res = requests.post(f"{BASE_URL}/auth/login", data={
        "username": TEST_USER_EMAIL,
        "password": TEST_USER_PASSWORD
    })
    if not print_result("User Login", res): return
    user_token = res.json()["access_token"]
    user_headers = {"Authorization": f"Bearer {user_token}"}

    # 3. Create Admin User (Since we don't have a default admin in tests, we'll try to register one via script directly or assume one exists)
    # We will try to register admin just in case it doesn't exist
    requests.post(f"{BASE_URL}/auth/register", json={
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD
    })
    # To make it an admin, we'd normally need direct DB access, but let's see if we can just test the user flows first.
    
    # 4. Update Profile
    res = requests.put(f"{BASE_URL}/users/profile", headers=user_headers, json={
        "full_name": "Test User",
        "age_group": "25-34",
        "main_concern": "Career"
    })
    print_result("Update User Profile", res)

    # 5. Upload Palm Image (Mocking a file upload)
    # We'll create a dummy image file
    with open("dummy_palm.jpg", "wb") as f:
        f.write(b"dummy image data")
    
    with open("dummy_palm.jpg", "rb") as f:
        res = requests.post(f"{BASE_URL}/palm/upload", headers=user_headers, files={"file": ("dummy_palm.jpg", f, "image/jpeg")})
    if not print_result("Upload Palm Image", res): return
    palm_response = res.json()
    image_url = palm_response["image_url"]
    
    # Note: /palm/upload already generates the reading, so no need for a separate analyze step.
    # 7. Draw Tarot Cards
    res = requests.post(f"{BASE_URL}/tarot/draw", headers=user_headers, json={
        "spread_name": "Three Card Reading",
        "deck_id": "rider-waite"
    })
    if not print_result("Draw Tarot Cards", res): return
    tarot_response = res.json()
    cards_drawn = tarot_response["cards_drawn"]

    # 8. Generate Tarot Reading (Tarot-only)
    res = requests.post(f"{BASE_URL}/tarot/generate-reading", headers=user_headers, json=tarot_response)
    print_result("Generate Tarot Reading (Tarot Only)", res)
    tarot_session_response = res.json()

    # 9. Generate Combined Reading
    res = requests.post(f"{BASE_URL}/readings/synthesize", headers=user_headers, json={
        "palm_session_id": palm_response["id"],
        "tarot_session_id": tarot_session_response["id"]
    })
    print_result("Generate Combined Reading", res)

    # 10. Reading History
    res = requests.get(f"{BASE_URL}/readings/history", headers=user_headers)
    print_result("Fetch Reading History", res)
    
    # 11. Reports (Generate PDF)
    # This might require some data, but let's just hit the endpoint
    # Wait, PDF generation is for Admin usually, but there is a user reports download endpoint
    res = requests.get(f"{BASE_URL}/users/reports/download", headers=user_headers)
    print_result("Download User PDF Report", res)

    # 12. Notifications
    res = requests.get(f"{BASE_URL}/users/profile/notifications", headers=user_headers)
    print_result("Fetch User Notifications", res)

    print("\nEnd-to-End Test completed.")

if __name__ == "__main__":
    run_tests()
