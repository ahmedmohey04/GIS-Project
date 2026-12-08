from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from django.views.decorators.cache import never_cache

serve = never_cache(serve)

# The frontend folder sits next to the backend folder.
FRONTEND_DIR = settings.BASE_DIR.parent / 'frontend'

admin.site.site_header = 'Northline Auto admin'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('inventory.urls')),
    path('', serve, {'document_root': FRONTEND_DIR, 'path': 'index.html'}, name='home'),
    re_path(r'^(?P<path>(?:porsche-burgundy\.svg|range-rover\.svg|styles\.css|script\.js|gis-tracking\.js|config\.js))$', serve, {'document_root': FRONTEND_DIR}),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
