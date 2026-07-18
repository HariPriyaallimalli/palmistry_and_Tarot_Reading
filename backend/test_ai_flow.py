import requests
import uuid
import json
import numpy as np
import cv2
import os

BASE_URL = "http://127.0.0.1:8000/api/v1"

def run_test():
    email = f"ai_test_{uuid.uuid4().hex[:8]}@example.com"
    password = "password123"

    print("1. Registering user...")
    res = requests.post(f"{BASE_URL}/auth/register", json={"email": email, "password": password})
    res.raise_for_status()
    print("User registered successfully.")

    print("2. Logging in...")
    res = requests.post(f"{BASE_URL}/auth/login", data={"username": email, "password": password})
    res.raise_for_status()
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Login successful.")

    print("3. Creating and uploading palm image...")
    # Create dummy image
    img = np.zeros((400, 400, 3), dtype=np.uint8)
    cv2.circle(img, (200, 200), 100, (255, 200, 200), -1)
    img_path = "test_palm.jpg"
    cv2.imwrite(img_path, img)

    with open(img_path, "rb") as f:
        res = requests.post(f"{BASE_URL}/palm/upload", headers=headers, files={"file": ("test_palm.jpg", f, "image/jpeg")})
    
    if res.status_code not in [200, 201, 202]:
        print(f"Failed to upload (Status {res.status_code}): {res.text}")
        return
    palm_data = res.json()
    print(f"Palm processed: {palm_data['hand_type']} hand type detected.")
    
    print("4. Drawing Tarot cards...")
    res = requests.post(f"{BASE_URL}/tarot/draw", headers=headers, json={"spread_name": "Three Card Reading", "deck_id": "rider-waite"})
    res.raise_for_status()
    tarot_data = res.json()
    print(f"Drawn {len(tarot_data['cards_drawn'])} cards.")

    print("5. Synthesizing AI Interpretation...")
    res = requests.post(f"{BASE_URL}/readings/synthesize", headers=headers, json={
        "palm_image_id": palm_data["image_id"],
        "spread_name": tarot_data["spread_name"],
        "cards": tarot_data["cards_drawn"]
    })
    res.raise_for_status()
    reading_data = res.json()
    print(f"Synthesis successful. Reading ID: {reading_data['id']}")

    print("6. Fetching Reading from Database...")
    res = requests.get(f"{BASE_URL}/readings/{reading_data['id']}", headers=headers)
    res.raise_for_status()
    final_data = res.json()
    print("Reading successfully retrieved from PostgreSQL.")
    
    # Cleanup
    if os.path.exists(img_path):
        os.remove(img_path)
        
    print("\n✅ End-to-end AI Pipeline test PASSED!")

if __name__ == "__main__":
    try:
        run_test()
    except Exception as e:
        print(f"Test failed: {str(e)}")
