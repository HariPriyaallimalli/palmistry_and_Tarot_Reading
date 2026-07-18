import urllib.request
import os

font_urls = {
    "NotoSans-Regular.ttf": "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSans/NotoSans-Regular.ttf",
    "NotoSansDevanagari-Regular.ttf": "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansDevanagari/NotoSansDevanagari-Regular.ttf",
    "NotoSansTelugu-Regular.ttf": "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansTelugu/NotoSansTelugu-Regular.ttf"
}

fonts_dir = os.path.join(os.path.dirname(__file__), '..', 'static', 'fonts')
os.makedirs(fonts_dir, exist_ok=True)

for font_name, url in font_urls.items():
    print(f"Downloading {font_name}...")
    font_path = os.path.join(fonts_dir, font_name)
    try:
        urllib.request.urlretrieve(url, font_path)
        print(f"Successfully downloaded {font_name}")
    except Exception as e:
        print(f"Failed to download {font_name}: {e}")

print("Font download complete.")
