import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

backend_env = BASE_DIR / ".env"
root_env = BASE_DIR.parent / ".env"
if backend_env.exists():
    load_dotenv(backend_env)
elif root_env.exists():
    load_dotenv(root_env)

SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    os.environ.get("SECRET_KEY", "unsafe-dev-key-change-in-env"),
).strip()

_debug_raw = os.environ.get("DJANGO_DEBUG", os.environ.get("DEBUG", "false"))
DEBUG = str(_debug_raw).strip().lower() in {"1", "true", "yes", "on"}

_serve_media_raw = os.environ.get("SERVE_MEDIA", "false")
SERVE_MEDIA = str(_serve_media_raw).strip().lower() in {"1", "true", "yes", "on"}

_hosts_raw = os.environ.get(
    "DJANGO_ALLOWED_HOSTS",
    os.environ.get("ALLOWED_HOSTS", "localhost,127.0.0.1"),
)
ALLOWED_HOSTS = [
    host.strip().strip('"').strip("'")
    for host in str(_hosts_raw).split(",")
    if host.strip()
]

_cloudinary_url = os.environ.get("CLOUDINARY_URL", "").strip()
_cloudinary_cloud_name = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
_cloudinary_api_key = os.environ.get("CLOUDINARY_API_KEY", "").strip()
_cloudinary_api_secret = os.environ.get("CLOUDINARY_API_SECRET", "").strip()
USE_CLOUDINARY_MEDIA = bool(
    _cloudinary_url
    or (_cloudinary_cloud_name and _cloudinary_api_key and _cloudinary_api_secret)
)

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "cloudinary",
    "django.contrib.staticfiles",
    "cloudinary_storage",
    # Third-party
    "rest_framework",
    "corsheaders",
    # Local apps
    "events",
    "payments",
    "notifications",
    "auditing",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": {
        "ENGINE": os.environ.get("DB_ENGINE", "django.db.backends.postgresql").strip(),
        "NAME": os.environ.get("DB_NAME", "gisty_kitchen_db").strip(),
        "USER": os.environ.get("DB_USER", "postgres").strip(),
        "PASSWORD": os.environ.get("DB_PASSWORD", ""),
        "HOST": os.environ.get("DB_HOST", "127.0.0.1").strip(),
        "PORT": os.environ.get("DB_PORT", "5432").strip(),
        "CONN_MAX_AGE": int(os.environ.get("DB_CONN_MAX_AGE", "60")),
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = os.environ.get("TIME_ZONE", "Africa/Nairobi").strip()
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

if USE_CLOUDINARY_MEDIA:
    if _cloudinary_cloud_name and _cloudinary_api_key and _cloudinary_api_secret:
        CLOUDINARY_STORAGE = {
            "CLOUD_NAME": _cloudinary_cloud_name,
            "API_KEY": _cloudinary_api_key,
            "API_SECRET": _cloudinary_api_secret,
            "SECURE": True,
        }
    STORAGES = {
        "default": {
            "BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage",
        },
        "staticfiles": {
            "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
        },
    }
else:
    STORAGES = {
        "default": {
            "BACKEND": "django.core.files.storage.FileSystemStorage",
        },
        "staticfiles": {
            "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
        },
    }

# Compatibility shim for django-cloudinary-storage 0.3.0 on Django 6+
# Avoid StaticHashedCloudinaryStorage which throws TypeError when DEBUG=False
STATICFILES_STORAGE = "whitenoise.storage.StaticFilesStorage"

# CORS & CSRF for custom React frontend
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = [
    origin.strip().strip('"').strip("'")
    for origin in os.environ.get(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]

_cors_regex_raw = os.environ.get(
    "CORS_ALLOWED_ORIGIN_REGEXES",
    r"^https://gisty-kitchen-.*-wilsons-projects-685d063f\.vercel\.app$",
)
CORS_ALLOWED_ORIGIN_REGEXES = [
    pattern.strip().strip('"').strip("'")
    for pattern in str(_cors_regex_raw).split(",")
    if pattern.strip()
]

CSRF_TRUSTED_ORIGINS = [
    origin.strip().strip('"').strip("'")
    for origin in os.environ.get(
        "CSRF_TRUSTED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]

# Enable cross-site HTTPS cookies when deployed (e.g., Vercel frontend + Render backend)
CROSS_SITE_COOKIES = (
    os.environ.get("DJANGO_CROSS_SITE_COOKIES", "false").strip().lower() in {"1", "true", "yes", "on"}
)
if CROSS_SITE_COOKIES:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SAMESITE = "None"
    CSRF_COOKIE_SAMESITE = "None"

# CSRF cookie must be readable by JS (Django default is False — make it explicit)
CSRF_COOKIE_HTTPONLY = False

# Cross-site cookies need Secure + SameSite=None so Vercel JS can read csrftoken
# and send it back to Render on XHR.
if CROSS_SITE_COOKIES:
    CSRF_COOKIE_SAMESITE = "None"
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SAMESITE = "None"
    SESSION_COOKIE_SECURE = True

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
}

DEFAULT_CURRENCY = os.environ.get("DEFAULT_CURRENCY", "KES").strip()

# Business & M-Pesa Daraja configuration
BUSINESS_NAME = os.environ.get("BUSINESS_NAME", "GistyKitchen").strip()
MPESA_ENV = os.environ.get("MPESA_ENV", "sandbox").strip()
MPESA_CONSUMER_KEY = os.environ.get("MPESA_CONSUMER_KEY", "").strip()
MPESA_CONSUMER_SECRET = os.environ.get("MPESA_CONSUMER_SECRET", "").strip()
MPESA_SHORTCODE = os.environ.get("MPESA_SHORTCODE", "174379").strip()
MPESA_PASSKEY = os.environ.get("MPESA_PASSKEY", "").strip()
MPESA_TRANSACTION_TYPE = os.environ.get("MPESA_TRANSACTION_TYPE", "CustomerPayBillOnline").strip()
MPESA_CALLBACK_URL = os.environ.get("MPESA_CALLBACK_URL", "").strip()

# Cloudinary SDK timeout — helps slow networks & large video uploads
if USE_CLOUDINARY_MEDIA:
    try:
        import cloudinary

        cloudinary.config(
            cloud_name=_cloudinary_cloud_name,
            api_key=_cloudinary_api_key,
            api_secret=_cloudinary_api_secret,
            secure=True,
            timeout=60,
        )
    except Exception:
        pass

# Local-memory cache for GET caching on read-heavy endpoints
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "gisty-cache",
    }
}

# Logging so Render shows real 500 tracebacks
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": "ERROR",
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": "ERROR",
            "propagate": False,
        },
    },
}