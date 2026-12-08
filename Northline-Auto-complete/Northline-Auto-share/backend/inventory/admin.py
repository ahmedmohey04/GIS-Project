from django.contrib import admin
from django.utils.html import format_html

from .models import Car, Order, OrderItem, TrackingEvent


@admin.register(Car)
class CarAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'price', 'mileage_km', 'body', 'fuel', 'tag', 'is_published', 'position')
    list_filter = ('body', 'fuel', 'transmission', 'is_published')
    search_fields = ('make', 'model', 'color')
    list_editable = ('is_published', 'position')
    prepopulated_fields = {'slug': ('make', 'model')}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    fields = ('car_title', 'price', 'car')
    readonly_fields = ('car_title', 'price', 'car')

    def has_add_permission(self, request, obj=None):
        return False


class TrackingEventInline(admin.TabularInline):
    model = TrackingEvent
    extra = 0
    readonly_fields = ('recorded_at',)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('number', 'customer_name', 'phone_link', 'cars', 'total', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    list_editable = ('status',)
    search_fields = ('customer_name', 'phone', 'email', 'items__car_title')
    date_hierarchy = 'created_at'
    inlines = [OrderItemInline, TrackingEventInline]
    readonly_fields = ('tracking_token', 'delivery_address', 'delivery_latitude', 'delivery_longitude', 'number', 'customer_name', 'phone', 'email', 'notes', 'total', 'created_at')
    fields = ('tracking_token', 'delivery_address', 'delivery_latitude', 'delivery_longitude', 'number', 'status', 'customer_name', 'phone', 'email', 'notes', 'total', 'created_at')

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related('items')

    @admin.display(description='Phone')
    def phone_link(self, obj):
        return format_html('<a href="tel:{}">{}</a>', obj.phone, obj.phone)

    @admin.display(description='Cars')
    def cars(self, obj):
        return ', '.join(i.car_title for i in obj.items.all())

    def has_add_permission(self, request):
        return False  # orders come from the website
