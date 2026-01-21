import requests
import zipfile
import os

url = 'https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip'
zip_path = 'nodejs-20.zip'

print(f'Downloading Node.js from {url}...')
response = requests.get(url, stream=True)
total_size = int(response.headers.get('content-length', 0))

with open(zip_path, 'wb') as f:
    downloaded = 0
    for chunk in response.iter_content(chunk_size=8192):
        if chunk:
            f.write(chunk)
            downloaded += len(chunk)
            percent = (downloaded / total_size) * 100 if total_size > 0 else 0
            print(f'\rProgress: {percent:.1f}%', end='')

print(f'\nDownloaded to {zip_path}')

print(f'Extracting {zip_path}...')
try:
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall('.')
    print('Extraction completed successfully!')
except Exception as e:
    print(f'Error: {e}')
    exit(1)

print('Cleaning up...')
os.remove(zip_path)
print('Done!')
