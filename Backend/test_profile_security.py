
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

headers = {
    "Authorization": f"Bearer {login.json()['access']}"
}

url = f"{base_url}/api/accounts/profile/"

before = requests.get(url, headers=headers, timeout=20)

if before.status_code != 200:
    print("Profile fetch failed:", before.text)
    raise SystemExit

original = before.json()

# Attempt to change protected fields
attempt = requests.patch(
    url,
    headers=headers,
    json={
        "username": "hacked_username",
        "email": "attacker@example.com",
        "is_worker": True,
        "is_verified": True
    },
    timeout=20
)

after = requests.get(url, headers=headers, timeout=20)

if after.status_code != 200:
    print("Verification fetch failed:", after.text)
    raise SystemExit

updated = after.json()

print("PATCH status:", attempt.status_code)
print("Protected field security results:")

for field in ["username", "email", "is_worker", "is_verified"]:
    passed = original[field] == updated[field]
    print(f"{field}: {'PASS' if passed else 'FAIL'}")

print("Protected fields unchanged:",
      all(original[field] == updated[field]
          for field in ["username", "email", "is_worker", "is_verified"]))
