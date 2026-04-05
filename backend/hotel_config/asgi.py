"""
ASGI config for hotel_config project.
"""

import os
from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hotel_config.settings')
application = get_asgi_application()
