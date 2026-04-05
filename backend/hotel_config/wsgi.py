"""
WSGI config for hotel_config project.
"""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hotel_config.settings')
application = get_wsgi_application()
