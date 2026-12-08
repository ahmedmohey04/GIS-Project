# GIS order tracking

## Run

From `backend/`:

```
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open http://127.0.0.1:8000/ . Existing orders receive distinct tracking codes during migration. Inventory can be managed through the existing admin or seed command described in backend/README.md.

## Customer flow

Add cars to the cart. Optionally enter a delivery address and select a destination by clicking the map, dragging the pin, entering latitude/longitude, or choosing **Use my location**. Browser location requires permission and HTTPS (localhost also works). A destination is not required for pickup orders.

After checkout, copy the private tracking code from the confirmation. Use **Track this order** or the footer **Track order** link, then submit the code. Tracking displays the order status, destination, last reported location, timestamped history and a line connecting recorded positions. It refreshes every 90 seconds while visible, stops for completed/cancelled/delivered orders, and can be refreshed manually with **Track order**. If a background tab stops polling, submit again on return.

## Staff flow

Open `/admin/`, select an order and add a row under **Tracking events** with delivery stage, WGS84 latitude/longitude and an optional customer-visible message. Save to publish it. Order status is managed separately from delivery stage. Only authenticated staff with order permissions can edit these records. No public location-write API is exposed.

This implementation uses manually recorded positions, not automatic vehicle GPS. A future driver app/device integration can create TrackingEvent records through an authenticated ingestion service.

## API

- `POST /api/orders`: accepts optional `delivery_address`, `delivery_latitude`, `delivery_longitude`; coordinates must be supplied together and fall within valid ranges. Returns `tracking_code` alongside existing response fields.
- `GET /api/orders/track/<tracking_code>`: returns order number/status, delivery address/destination and GeoJSON journey features. GeoJSON coordinates are `[longitude, latitude]`. Does not expose customer name, phone, email, notes, prices or car details.

The random UUID is a bearer secret: anyone holding it can see the destination and journey. Share privately. There is no order-number lookup. Tracking requests use the existing anonymous rate limit (60/hour shared with checkout). Use HTTPS for deployment.

Maps use Leaflet 1.9.4 from unpkg and Esri World Street Map tiles, requiring internet access. Attribution stays visible. For production traffic, configure an appropriate tile provider and comply with its usage policy. The initial view is Cairo, not a dealership location. Lines connect recorded coordinates; there is no road routing, ETA prediction or simulated motion. Coordinate entry and history remain usable when the map library is unavailable.

## Validation

Run `python manage.py test inventory`, `python manage.py check` and `python manage.py makemigrations --check --dry-run` from backend. JavaScript can be syntax checked with `node --check frontend/script.js` and `node --check frontend/gis-tracking.js` from the project root.



## Updating an older copy

Replace the project files with this release and restart Django. The map now uses Esri World Street Map instead of the blocked OpenStreetMap tile server. A new map-script filename and non-cached local frontend responses prevent reuse of the older map implementation. If an already open browser tab still shows the old provider, refresh with Ctrl+F5. Keep your existing database and media when updating.
