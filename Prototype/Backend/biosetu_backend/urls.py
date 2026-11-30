from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from django.http import JsonResponse


def frontend_fallback(request, *args, **kwargs):
    dist_index = settings.FRONTEND_DIST / 'index.html'
    if dist_index.exists():
        return TemplateView.as_view(template_name='index.html')(request, *args, **kwargs)
    return JsonResponse({
        "status": "BioSetu AI Backend Running",
        "note": "Run 'npm run build' inside Frontend/ to serve the React UI at http://127.0.0.1:8000"
    })


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

urlpatterns += [
    re_path(r'^.*$', frontend_fallback),
]
