import zipfile
import time
import os

zip_path = 'node.zip'
extract_path = '.'

print(f'Waiting for file to be released...')
time.sleep(5)

print(f'Extracting {zip_path} to {extract_path}...')

try:
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_path)
    print('Extraction completed successfully!')
except Exception as e:
    print(f'Error: {e}')
    exit(1)
