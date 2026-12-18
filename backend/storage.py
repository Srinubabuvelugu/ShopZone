import os
import requests
from dotenv import load_dotenv

load_dotenv()

# Product images are stored in a Supabase Storage bucket.
# The bucket must be public so the browser can load the images directly.


def _settings():
    url = (os.getenv('SUPABASE_URL') or '').rstrip('/')
    key = os.getenv('SUPABASE_SERVICE_ROLE_KEY') or ''
    bucket = os.getenv('SUPABASE_STORAGE_BUCKET') or ''
    if not (url and key and bucket):
        raise Exception("SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and "
                        "SUPABASE_STORAGE_BUCKET must be set in .env")
    headers = {'Authorization': f'Bearer {key}', 'apikey': key}
    return url, bucket, headers


# Public link of an image in the bucket
def imageUrl(filename:str):
    url, bucket, _ = _settings()
    return f"{url}/storage/v1/object/public/{bucket}/{filename}"


# Upload an image (file from request.files) and return its public link
def uploadImage(image, filename:str):
    url, bucket, headers = _settings()
    headers['Content-Type'] = image.mimetype or 'application/octet-stream'
    data = image.read()
    upload_url = f"{url}/storage/v1/object/{bucket}/{filename}"
    response = requests.post(upload_url, headers=headers, data=data, timeout=30)
    # first upload in a new Supabase project: create the public bucket and retry
    if not response.ok and 'Bucket not found' in response.text:
        requests.post(f"{url}/storage/v1/bucket", timeout=30,
                      headers={'Authorization': headers['Authorization'],
                               'apikey': headers['apikey']},
                      json={'id': bucket, 'name': bucket, 'public': True})
        response = requests.post(upload_url, headers=headers, data=data, timeout=30)
    if not response.ok:
        raise Exception(f"Image upload failed: {response.text}")
    return imageUrl(filename)


# Delete an image from the bucket. Returns True when it was deleted.
def deleteImage(filename:str):
    try:
        url, bucket, headers = _settings()
        response = requests.delete(f"{url}/storage/v1/object/{bucket}/{filename}",
                                   headers=headers, timeout=30)
        return response.ok
    except Exception:
        return False
