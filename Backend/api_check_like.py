
import requests
from getpass import getpass

BASE_URL = "http://127.0.0.1:8000"
POST_ID = 6

username = input("Username: ")
password = getpass("Password: ")

login = requests.post(
    f"{BASE_URL}/api/accounts/login/",
    json={"username": username, "password": password},
    timeout=20
)

print("Login status:", login.status_code)

if login.status_code != 200:
    print(login.text)
    raise SystemExit

headers = {
    "Authorization": f"Bearer {login.json()['access']}"
}

url = f"{BASE_URL}/api/social/posts/{POST_ID}/like/"

# Like the post
like = requests.post(url, headers=headers, timeout=20)
print("Like status:", like.status_code)
print("Like response:", like.text)

# Check if the post is liked
feed = requests.get(
    f"{BASE_URL}/api/social/posts/{POST_ID}/",
    headers=headers,
    timeout=20
)

if feed.status_code == 200:
    data = feed.json()
    print("is_liked:", data.get("is_liked"))
    print("likes_count:", data.get("likes_count"))
else:
    print("Post check:", feed.status_code, feed.text)

# Restore original state
unlike = requests.delete(url, headers=headers, timeout=20)
print("Unlike status:", unlike.status_code)
print("Unlike response:", unlike.text)
