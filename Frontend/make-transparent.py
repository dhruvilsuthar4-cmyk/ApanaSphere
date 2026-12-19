from PIL import Image

files = {
    "light": "public/apanasphere-logo-light.png",
    "dark": "public/apanasphere-logo-dark.png"
}

for theme, path in files.items():
    img = Image.open(path).convert("RGBA")
    pixels = img.load()

    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = pixels[x, y]

            if theme == "light":
                # Remove white and black background
                if min(r, g, b) >= 245 or max(r, g, b) <= 18:
                    pixels[x, y] = (r, g, b, 0)

            else:
                # Remove black background; preserve white logo text
                if max(r, g, b) <= 22:
                    pixels[x, y] = (r, g, b, 0)

    output = f"public/apanasphere-logo-{theme}-transparent-preview.png"
    img.save(output)
    print("Created:", output)

