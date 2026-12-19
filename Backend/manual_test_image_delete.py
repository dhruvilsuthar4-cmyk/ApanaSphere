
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

response = requests.delete(
    f"{base_url}/api/social/posts/5/",
    headers={"Authorization": f"Bearer {token}"}
)

print("Delete status:", response.status_code)

if response.status_code == 204:
    print("Image post deleted successfully!")
else:
    print(response.text)
