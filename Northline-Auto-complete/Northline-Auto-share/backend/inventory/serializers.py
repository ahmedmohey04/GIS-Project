from rest_framework import serializers

from .models import Car


class CarSerializer(serializers.ModelSerializer):
    """Outputs exactly the fields the Northline frontend reads."""
    id = serializers.CharField(source='slug')
    mileage = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    alt = serializers.SerializerMethodField()

    class Meta:
        model = Car
        fields = ['id', 'make', 'model', 'year', 'price', 'mileage', 'body', 'fuel',
                  'transmission', 'tag', 'color', 'image', 'alt', 'description']

    def get_mileage(self, obj):
        return f'{obj.mileage_km:,} km'

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        if obj.image_url:
            return obj.image_url
        illustration = {'porsche-911-burgundy': '/porsche-burgundy.svg', 'range-rover-sport': '/range-rover.svg'}.get(obj.slug)
        if illustration:
            request = self.context.get('request')
            return request.build_absolute_uri(illustration) if request else illustration
        return '' 

    def get_alt(self, obj):
        return obj.alt or f'{obj.make} {obj.model}'


import re

from django.db import transaction

from .models import Order, OrderItem, TrackingEvent


class OrderCreateSerializer(serializers.Serializer):
    """Validates a checkout request. Prices always come from the database, never from the browser."""
    customer_name = serializers.CharField(max_length=120)
    phone = serializers.CharField(max_length=30)
    email = serializers.EmailField(required=False, allow_blank=True, default='')
    notes = serializers.CharField(required=False, allow_blank=True, max_length=1000, default='')
    delivery_address = serializers.CharField(max_length=300, required=False, allow_blank=True, default='')
    delivery_latitude = serializers.FloatField(min_value=-90, max_value=90, required=False, allow_null=True)
    delivery_longitude = serializers.FloatField(min_value=-180, max_value=180, required=False, allow_null=True)
    items = serializers.ListField(child=serializers.CharField(max_length=100), min_length=1, max_length=10)

    def validate(self, data):
        import math
        lat, lng = data.get('delivery_latitude'), data.get('delivery_longitude')
        if (lat is None) != (lng is None):
            raise serializers.ValidationError('Provide both delivery coordinates.')
        if lat is not None and not (math.isfinite(lat) and math.isfinite(lng)):
            raise serializers.ValidationError('Coordinates must be finite numbers.')
        return data

    def validate_customer_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError('Please enter your name.')
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not re.fullmatch(r'\+?[0-9][0-9\s\-]{7,19}', value):
            raise serializers.ValidationError('Please enter a valid phone number.')
        return value

    def validate_items(self, ids):
        ids = list(dict.fromkeys(ids))  # drop duplicates, keep order
        cars = {c.slug: c for c in Car.objects.filter(slug__in=ids, is_published=True)}
        missing = [i for i in ids if i not in cars]
        if missing:
            raise serializers.ValidationError('Some cars are no longer available. Please refresh the page.')
        return [cars[i] for i in ids]

    @transaction.atomic
    def create(self, validated):
        cars = validated['items']
        order = Order.objects.create(
            customer_name=validated['customer_name'],
            phone=validated['phone'],
            email=validated.get('email', ''),
            notes=validated.get('notes', ''),
            total=sum(c.price for c in cars),
            delivery_address=validated.get('delivery_address', ''),
            delivery_latitude=validated.get('delivery_latitude'),
            delivery_longitude=validated.get('delivery_longitude'),
        )
        OrderItem.objects.bulk_create([
            OrderItem(order=order, car=c, car_title=f'{c.year} {c.make} {c.model}', price=c.price) for c in cars
        ])
        TrackingEvent.objects.create(order=order, stage=TrackingEvent.Stage.PREPARING,
                                     latitude=30.0337540, longitude=31.4556159,
                                     message='Order received. Preparing at the Northline Auto store.')
        return order
