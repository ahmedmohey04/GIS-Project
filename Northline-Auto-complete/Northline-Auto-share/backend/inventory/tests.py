from django.test import TestCase
from rest_framework.test import APIClient
from .models import Car, Order, TrackingEvent


class TrackingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.car = Car.objects.create(slug='test-car', make='Test', model='Car', year=2024, price=500000, mileage_km=100)
        self.payload = {'customer_name': 'Test Customer', 'phone': '01012345678', 'items': ['test-car'],
                        'delivery_latitude': 30.04, 'delivery_longitude': 31.23, 'delivery_address': 'Delivery address'}

    def test_checkout_tracking_and_geojson(self):
        response = self.client.post('/api/orders', self.payload, format='json')
        self.assertEqual(response.status_code, 201)
        order = Order.objects.get()
        self.assertEqual(order.delivery_latitude, 30.04)
        TrackingEvent.objects.create(order=order, latitude=30, longitude=31, stage='in_transit', message='On the way')
        response = self.client.get('/api/orders/track/' + response.data['tracking_code'])
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['journey']['features'][-1]['geometry']['coordinates'], [31, 30])
        self.assertIn('no-store', response['Cache-Control'])
        self.assertNotIn('phone', response.data)
        self.assertNotIn('customer_name', response.data)
        self.assertEqual(response.data['destination']['longitude'], 31.23)

    def test_invalid_and_unpaired_coordinates(self):
        for changes in [{'delivery_latitude': 91}, {'delivery_longitude': -181}, {'delivery_latitude': None}, {'delivery_latitude': 'NaN'}]:
            with self.subTest(changes=changes):
                response = self.client.post('/api/orders', {**self.payload, **changes}, format='json')
                self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_optional_location_and_unique_codes(self):
        codes = []
        for _ in range(2):
            response = self.client.post('/api/orders', {k: v for k, v in self.payload.items() if not k.startswith('delivery_')}, format='json')
            self.assertEqual(response.status_code, 201)
            codes.append(response.data['tracking_code'])
            tracking = self.client.get('/api/orders/track/' + codes[-1])
            self.assertIsNone(tracking.data['destination'])
            self.assertEqual(tracking.data['journey']['features'][0]['properties']['stage'], 'preparing')
            self.assertEqual(tracking.data['journey']['features'][0]['geometry']['coordinates'], [31.4556159, 30.0337540])
        self.assertNotEqual(*codes)

    def test_unknown_code_and_unauthorized_writes(self):
        self.assertEqual(self.client.get('/api/orders/track/00000000-0000-0000-0000-000000000000').status_code, 404)
        order = Order.objects.create(customer_name='Private', phone='01012345678')
        self.assertEqual(self.client.post(f'/api/orders/track/{order.tracking_token}', {'latitude': 30}, format='json').status_code, 405)

class FrontendAssetTests(TestCase):
    def test_tracking_script_is_served(self):
        response = self.client.get('/gis-tracking.js')
        self.assertEqual(response.status_code, 200)
        self.assertIn('no-store', response['Cache-Control'])
        response.close()


from django.test import TransactionTestCase
from django.db import connection
from django.db.migrations.executor import MigrationExecutor


class TrackingMigrationTests(TransactionTestCase):
    def test_existing_orders_receive_distinct_codes(self):
        executor = MigrationExecutor(connection)
        executor.migrate([('inventory', '0002_order_orderitem')])
        old_apps = executor.loader.project_state([('inventory', '0002_order_orderitem')]).apps
        OldOrder = old_apps.get_model('inventory', 'Order')
        OldOrder.objects.create(customer_name='First', phone='01012345678')
        OldOrder.objects.create(customer_name='Second', phone='01012345679')
        executor = MigrationExecutor(connection)
        executor.migrate([('inventory', '0003_order_gis_tracking')])
        tokens = list(Order.objects.values_list('tracking_token', flat=True))
        self.assertEqual(len(tokens), 2)
        self.assertEqual(len(set(tokens)), 2)
        self.assertNotIn(None, tokens)


class AdminOrderVisibilityTests(TestCase):
    def test_checkout_is_persisted_and_visible_to_admin(self):
        from django.contrib.auth import get_user_model
        from django.urls import reverse
        car = Car.objects.create(slug='admin-test', make='Toyota', model='Test', year=2025, price=765432, mileage_km=100)
        payload = {'customer_name': 'Order Visibility Test', 'phone': '00000000000',
                   'email': 'test@example.com', 'notes': 'Customer order notes', 'items': [car.slug],
                   'delivery_address': 'Test delivery address', 'delivery_latitude': 30.05, 'delivery_longitude': 31.46}
        api = APIClient()
        self.assertEqual(api.post('/api/orders', payload, format='json').status_code, 201)
        order = Order.objects.get()
        self.assertEqual(order.items.get().car, car)
        self.assertEqual(order.total, car.price)
        admin = get_user_model().objects.create_superuser(username='testadmin', password='test-only-password')
        self.client.force_login(admin)
        listing = self.client.get(reverse('admin:inventory_order_changelist'))
        self.assertContains(listing, order.number)
        self.assertContains(listing, payload['customer_name'])
        detail = self.client.get(reverse('admin:inventory_order_change', args=[order.pk]))
        for value in [payload['phone'], payload['email'], payload['notes'], payload['delivery_address'], '30.05', '31.46', '2025 Toyota Test']:
            self.assertContains(detail, value)


class DeliveryEstimateTests(TestCase):
    def test_estimate_and_terminal_status(self):
        from datetime import timedelta
        from django.utils import timezone
        order = Order.objects.create(customer_name='ETA test', phone='00000000000', delivery_latitude=30.045, delivery_longitude=31.47)
        estimate = order.delivery_estimate
        self.assertGreaterEqual(estimate['minutes_min'], 60)
        self.assertEqual(estimate['minutes_max'] - estimate['minutes_min'], 30)
        self.assertFalse(estimate['overdue'])
        response = APIClient().get(f'/api/orders/track/{order.tracking_token}')
        self.assertEqual(response.data['delivery_estimate'], estimate)
        order.created_at = timezone.now() - timedelta(days=2)
        self.assertTrue(order.delivery_estimate['overdue'])
        for state in ['completed', 'cancelled']:
            order.status = state
            self.assertIsNone(order.delivery_estimate)
        order.status = 'new'
        TrackingEvent.objects.create(order=order, stage='delivered', latitude=30.045, longitude=31.47)
        self.assertIsNone(order.delivery_estimate)

    def test_no_destination_has_no_estimate(self):
        order = Order.objects.create(customer_name='Pickup', phone='00000000000')
        self.assertIsNone(order.delivery_estimate)
