import uuid
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class Car(models.Model):
    class Body(models.TextChoices):
        SEDAN = 'Sedan'
        SUV = 'SUV'
        HATCHBACK = 'Hatchback'
        COUPE = 'Coupe'
        PICKUP = 'Pickup'
        OTHER = 'Other'

    class Fuel(models.TextChoices):
        GASOLINE = 'Gasoline'
        DIESEL = 'Diesel'
        HYBRID = 'Hybrid'
        ELECTRIC = 'Electric'

    class Transmission(models.TextChoices):
        AUTOMATIC = 'Automatic'
        MANUAL = 'Manual'

    slug = models.SlugField(unique=True, help_text='Stable ID used by the frontend, e.g. rav4-hybrid')
    make = models.CharField(max_length=60)
    model = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()
    price = models.PositiveIntegerField(help_text='Price in EGP')
    mileage_km = models.PositiveIntegerField()
    body = models.CharField(max_length=30, choices=Body.choices, default=Body.OTHER)
    fuel = models.CharField(max_length=30, choices=Fuel.choices, default=Fuel.GASOLINE)
    transmission = models.CharField(max_length=30, choices=Transmission.choices, default=Transmission.AUTOMATIC)
    tag = models.CharField(max_length=60, blank=True, default='Available')
    color = models.CharField(max_length=40, blank=True)
    image = models.ImageField(upload_to='cars/', blank=True)
    image_url = models.URLField(blank=True, help_text='Used if no image is uploaded')
    alt = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    is_published = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0, help_text='Lower numbers appear first ("Featured" sort)')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position', '-created_at']

    def __str__(self):
        return f'{self.year} {self.make} {self.model}'


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'New'
        CONTACTED = 'contacted', 'Customer contacted'
        CONFIRMED = 'confirmed', 'Confirmed'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'

    tracking_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    delivery_address = models.CharField(max_length=300, blank=True)
    delivery_latitude = models.FloatField(null=True, blank=True, validators=[MinValueValidator(-90), MaxValueValidator(90)])
    delivery_longitude = models.FloatField(null=True, blank=True, validators=[MinValueValidator(-180), MaxValueValidator(180)])

    customer_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    total = models.PositiveBigIntegerField(default=0, help_text='Sum of car prices (EGP) when the order was placed')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def delivery_estimate(self):
        """Planning estimate only: no external routing or location sharing."""
        if self.delivery_latitude is None or self.delivery_longitude is None or not self.created_at:
            return None
        if self.status in (self.Status.COMPLETED, self.Status.CANCELLED):
            return None
        if self.tracking_events.filter(stage='delivered').exists():
            return None
        import math
        from datetime import timedelta
        from django.conf import settings
        from django.utils import timezone
        lat1, lng1, lat2, lng2 = map(math.radians, [30.0337540, 31.4556159, self.delivery_latitude, self.delivery_longitude])
        a = math.sin((lat2-lat1)/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin((lng2-lng1)/2)**2
        distance = 6371 * 2 * math.asin(math.sqrt(min(1, max(0, a))))
        preparation = getattr(settings, 'DELIVERY_PREPARATION_MINUTES', 60)
        speed = max(1, getattr(settings, 'DELIVERY_ESTIMATED_SPEED_KMH', 30))
        road_factor = getattr(settings, 'DELIVERY_DISTANCE_FACTOR', 1.4)
        duration = preparation + math.ceil(distance * road_factor / speed * 60)
        earliest = self.created_at + timedelta(minutes=duration)
        latest = earliest + timedelta(minutes=30)
        return {'earliest': earliest.isoformat(), 'latest': latest.isoformat(),
                'minutes_min': duration, 'minutes_max': duration + 30,
                'overdue': timezone.now() > latest,
                'description': 'Approximate estimate from distance and 60 minutes preparation; excludes live road routing, traffic and staff availability.'}

    @property
    def number(self):
        return f'NL-{self.pk:05d}' if self.pk else 'NL-?????'

    def __str__(self):
        return f'{self.number} · {self.customer_name}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    car = models.ForeignKey(Car, null=True, blank=True, on_delete=models.SET_NULL, related_name='order_items')
    car_title = models.CharField(max_length=200, help_text='Snapshot, e.g. "2022 Toyota RAV4"')
    price = models.PositiveIntegerField(help_text='Price (EGP) when the order was placed')

    def __str__(self):
        return self.car_title


class TrackingEvent(models.Model):
    class Stage(models.TextChoices):
        PREPARING = 'preparing', 'Preparing'
        IN_TRANSIT = 'in_transit', 'In transit'
        DELIVERED = 'delivered', 'Delivered'

    order = models.ForeignKey(Order, related_name='tracking_events', on_delete=models.CASCADE)
    stage = models.CharField(max_length=20, choices=Stage.choices, default=Stage.PREPARING)
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    message = models.CharField(max_length=300, blank=True, help_text='Visible to the customer')
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['recorded_at', 'pk']
