import urllib.request
import zipfile
import os
import time

url = 'https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip'
zip_path = 'node-portable.zip'

print(f'Downloading Node.js from {url}...')
urllib.request.urlretrieve(url, zip_path)
print(f'Downloaded to {zip_path}')

print(f'Extracting {zip_path}...')
with zipfile.ZipFile(zip_path, 'r') as zip_ref:
    zip_ref.extractall('.')
print('Extraction completed!')

print('Cleaning up...')
os.remove(zip_path)
print('Done!')
