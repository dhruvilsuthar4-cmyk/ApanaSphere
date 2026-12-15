
import requests
from getpass import getpass

base_url = "http://127.0.0.1:8000"

username = input("Username: ")
password = getpass("Password: ")

login = requests.post(
    f"{base_url}/api/accounts/login/",
    json={"username": username, "password": password}
)

if login.status_code != 200:
    print("Login failed:", login.text)
    raise SystemExit

token = login.json()["access"]

with open("test-image.jpg", "rb") as image_file:
    response = requests.post(
        f"{base_url}/api/social/posts/",
        headers={"Authorization": f"Bearer {token}"},
        data={
            "post_type": "text",
            "content": "Text post validation test",
            "visibility": "public"
        },
        files={
            "image": ("test-image.jpg", image_file, "image/jpeg")
        }
    )

print("Validation status:", response.status_code)
print(response.text)
