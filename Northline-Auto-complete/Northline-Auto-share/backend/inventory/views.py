from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import Car
from .serializers import CarSerializer, OrderCreateSerializer


class CarListView(generics.ListAPIView):
    """GET /api/cars  ->  JSON array of published cars."""
    serializer_class = CarSerializer
    queryset = Car.objects.filter(is_published=True)


class CarDetailView(generics.RetrieveAPIView):
    """GET /api/cars/<id>"""
    serializer_class = CarSerializer
    queryset = Car.objects.filter(is_published=True)
    lookup_field = 'slug'
    lookup_url_kwarg = 'car_id'


class OrderCreateView(APIView):
    """POST /api/orders  ->  creates an order that staff see in the admin.

    Guest checkout, so no session auth: this also means a logged-in admin
    testing the site in the same browser isn't blocked by CSRF checks.
    """
    authentication_classes = []
    permission_classes = []
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            {'order_number': order.number, 'total': order.total, 'count': order.items.count(), 'tracking_code': str(order.tracking_token), 'delivery_estimate': order.delivery_estimate},
            status=status.HTTP_201_CREATED,
        )


from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache


@method_decorator(never_cache, name='dispatch')
class OrderTrackingView(APIView):
    authentication_classes = []
    permission_classes = []
    throttle_classes = [AnonRateThrottle]

    def get(self, request, token):
        from django.shortcuts import get_object_or_404
        from .models import Order
        order = get_object_or_404(Order, tracking_token=token)
        events = list(order.tracking_events.all())
        features = [{'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': [e.longitude, e.latitude]},
                     'properties': {'stage': e.stage, 'message': e.message, 'recorded_at': e.recorded_at.isoformat()}}
                    for e in events]
        return Response({'order_number': order.number, 'status': order.status,
                         'delivery_address': order.delivery_address, 'delivery_estimate': order.delivery_estimate,
                         'destination': None if order.delivery_latitude is None else
                         {'latitude': order.delivery_latitude, 'longitude': order.delivery_longitude},
                         'journey': {'type': 'FeatureCollection', 'features': features}})
