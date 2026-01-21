import zipfile
import os

zip_path = 'node-portable.zip'

print(f'Extracting {zip_path}...')

try:
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        print(f'Files in zip: {len(zip_ref.namelist())}')
        zip_ref.extractall('.')
    print('Extraction completed successfully!')
except Exception as e:
    print(f'Error: {e}')
    exit(1)
