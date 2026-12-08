# Northline Auto backend (Django + DRF)

Serves `GET /api/cars` in the exact shape the Northline frontend expects.

## Run
```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_cars          # loads the 6 demo cars (optional)
python manage.py createsuperuser    # for /admin
python manage.py runserver          # http://localhost:8000

if seed_cars fails then 
python manage.py showmigrations inventory
to check for migration status it should say "[  ]" which indicates empty seeding
then run python
manage.py makemigrations inventory 
it act like force migration 
```

## Connect the frontend
1. In the frontend `config.js`: `apiBaseUrl: 'http://localhost:8000/api'`
2. Serve the frontend over HTTP (not file://), e.g. `python -m http.server 5500` inside the frontend folder.
3. Its origin must be in `CORS_ALLOWED_ORIGINS` (`config/settings.py`, or the env var). Defaults cover ports 5500, 8080, 3000.

## Manage inventory
Open http://localhost:8000/admin → Cars. Add, edit, unpublish, reorder (`position`), upload photos or paste an image URL.

## Endpoints
- `GET /api/cars` – JSON array of published cars
- `GET /api/cars/<id>` – single car

## Notes
- `price` is an integer in EGP; `mileage` is output as "45,700 km" (stored as `mileage_km`).
- Sample prices/photos are demo data – replace with verified listings.
- Production: set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=0`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`; use PostgreSQL and serve media/static properly.
