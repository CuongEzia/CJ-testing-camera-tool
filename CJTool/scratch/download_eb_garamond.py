import os
import urllib.request
import ssl
import re

def download_eb_garamond():
    target_dir = r"c:\Users\CUONG\Desktop\CJTool\CJTool\public\fonts"
    if not os.path.exists(target_dir):
        os.makedirs(target_dir)
        print(f"Created directory: {target_dir}")
    
    # We fetch the CSS file from Google Fonts
    # Using an older user agent (like Trident/IE11) forces Google Fonts API to serve unified .woff/.ttf files
    url = "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400;1,700&display=swap"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 6.1; WOW64; Trident/7.0; rv:11.0) like Gecko'
    }
    
    ctx = ssl._create_unverified_context()
    req = urllib.request.Request(url, headers=headers)
    
    print(f"Fetching CSS from: {url}...")
    try:
        with urllib.request.urlopen(req, context=ctx) as response:
            css_content = response.read().decode('utf-8')
    except Exception as e:
        print(f"Failed to fetch CSS: {e}")
        return

    print("CSS Content fetched. Finding font files...")
    
    # Split the CSS on font-face declarations
    blocks = css_content.split('@font-face')
    
    downloaded_count = 0
    for block in blocks:
        if 'font-family' not in block:
            continue
        
        # Verify it is EB Garamond
        if "'EB Garamond'" not in block and '"EB Garamond"' not in block and 'EB Garamond' not in block:
            continue
        
        style_match = re.search(r'font-style:\s*(normal|italic)', block)
        weight_match = re.search(r'font-weight:\s*(\d+)', block)
        url_match = re.search(r'src:\s*url\((https://[^\)]+\.(woff|ttf))\)', block)
        
        if style_match and weight_match and url_match:
            font_style = style_match.group(1)
            font_weight = weight_match.group(1)
            font_url = url_match.group(1)
            ext = url_match.group(2)
            
            suffix = ""
            if font_weight == "700":
                suffix = "Bold"
            else:
                suffix = "Regular"
                
            if font_style == "italic":
                if suffix == "Regular":
                    suffix = "Italic"
                else:
                    suffix += "Italic"
                    
            filename = f"EBGaramond-{suffix}.{ext}"
            filepath = os.path.join(target_dir, filename)
            
            print(f"Found {filename} ({font_style}, {font_weight}): {font_url}")
            print(f"Downloading to {filepath}...")
            
            try:
                with urllib.request.urlopen(font_url, context=ctx) as font_response:
                    with open(filepath, "wb") as f:
                        f.write(font_response.read())
                print(f"Successfully downloaded {filename}")
                downloaded_count += 1
            except Exception as e:
                print(f"Failed to download {filename}: {e}")
                
    print(f"Completed download of {downloaded_count} font files.")

if __name__ == "__main__":
    download_eb_garamond()
