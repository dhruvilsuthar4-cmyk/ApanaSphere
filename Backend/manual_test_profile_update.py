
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

response = requests.patch(
    f"{base_url}/api/accounts/profile/",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "bio": "Building connections and opportunities with ApanaSphere!"
    },
    timeout=20
)

print("Profile update status:", response.status_code)
print(response.text)
