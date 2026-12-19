
import requests
from getpass import getpass

base_url = "http://127.0.0.1:8000"

username = input("Enter your ApanaSphere username: ")
password = getpass("Enter your password: ")

login = requests.post(
    f"{base_url}/api/accounts/login/",
    json={"username": username, "password": password},
    timeout=20
)

print("Login status:", login.status_code)

if login.status_code != 200:
    print("Login failed:", login.text)
    raise SystemExit

access_token = login.json()["access"]

with open("test-image.jpg", "rb") as image_file:
    response = requests.post(
        f"{base_url}/api/social/posts/",
        headers={"Authorization": f"Bearer {access_token}"},
        data={
            "post_type": "image",
            "content": "My first ApanaSphere image post!",
            "visibility": "public"
        },
        files={
            "image": ("test-image.jpg", image_file, "image/jpeg")
        },
        timeout=30
    )

print("Upload status:", response.status_code)
print("API response:")
print(response.text)
