from django.urls import path

from .views import CarDetailView, CarListView, OrderCreateView, OrderTrackingView

urlpatterns = [
    path('orders/track/<uuid:token>', OrderTrackingView.as_view(), name='order-track'),
    path('cars', CarListView.as_view(), name='car-list'),
    path('cars/<slug:car_id>', CarDetailView.as_view(), name='car-detail'),
    path('orders', OrderCreateView.as_view(), name='order-create'),
]
