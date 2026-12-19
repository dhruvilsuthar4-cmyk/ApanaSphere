
import requests
from getpass import getpass

base_url = "http://127.0.0.1:8000"

username = input("Username: ")
password = getpass("Password: ")

login = requests.post(
    f"{base_url}/api/accounts/login/",
    json={"username": username, "password": password},
    timeout=20
)

if login.status_code != 200:
    print("Login failed:", login.text)
    raise SystemExit

token = login.json()["access"]

response = requests.get(
    f"{base_url}/api/accounts/profile/",
    headers={"Authorization": f"Bearer {token}"},
    timeout=20
)

print("Profile status:", response.status_code)

if response.status_code == 200:
    profile = response.json()

    for field in [
        "id", "username", "display_name", "bio",
        "avatar", "is_worker", "is_verified",
        "state", "district", "city", "pincode"
    ]:
        print(f"{field}: {profile.get(field)}")
else:
    print(response.text)
