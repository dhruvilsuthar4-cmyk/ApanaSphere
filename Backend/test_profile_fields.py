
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

headers = {"Authorization": f"Bearer {token}"}

# Save original profile fields
original = requests.get(
    f"{base_url}/api/accounts/profile/",
    headers=headers,
    timeout=20
)

if original.status_code != 200:
    print("Profile fetch failed:", original.text)
    raise SystemExit

old = original.json()

# Temporary test values
test_data = {
    "display_name": "ApanaSphere Test User",
    "phone_number": "9999999999",
    "state": "Gujarat",
    "district": "Ahmedabad",
    "city": "Ahmedabad",
    "pincode": "380001"
}

update = requests.patch(
    f"{base_url}/api/accounts/profile/",
    headers=headers,
    json=test_data,
    timeout=20
)

print("Update status:", update.status_code)
print(update.text)

if update.status_code == 200:
    # Restore original profile fields
    restore_data = {
        field: old[field]
        for field in test_data
    }

    restore = requests.patch(
        f"{base_url}/api/accounts/profile/",
        headers=headers,
        json=restore_data,
        timeout=20
    )

    print("Restore status:", restore.status_code)
    print("Original profile values restored:", restore.status_code == 200)
else:
    print("Update failed; original values were not changed.")
