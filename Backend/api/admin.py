from django.contrib import admin
from .models import Farmer, Driver, WasteListing, Trip, BioSlurryOrder

admin.site.register(Farmer)
admin.site.register(Driver)
admin.site.register(WasteListing)
admin.site.register(Trip)
admin.site.register(BioSlurryOrder)
