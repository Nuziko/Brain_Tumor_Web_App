import cloudinary

from .settings import setting

cloudinary.config(
    cloud_name = setting.CLOUDINARY_CLOUD_NAME, 
    api_key = setting.CLOUDINARY_API_KEY, 
    api_secret = setting.CLOUDINARY_API_SECRET, 
    secure=True
)
