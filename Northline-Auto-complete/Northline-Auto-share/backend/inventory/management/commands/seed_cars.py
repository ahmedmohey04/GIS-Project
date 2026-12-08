from django.core.management.base import BaseCommand

from inventory.models import Car

U = 'https://images.unsplash.com/photo-{}?auto=format&fit=crop&w=1000&q=82'

# Illustrative sample data copied from the frontend demo. Replace with verified listings.
SAMPLES = [
    {'make': 'Porsche', 'model': '911 Carrera', 'year': 2023, 'price': 8500000, 'body': 'Coupe', 'fuel': 'Gasoline', 'transmission': 'Automatic', 'tag': 'Sample listing', 'color': 'Burgundy', 'alt': 'Representative photo of a deep red Porsche 911 Carrera', 'description': 'Burgundy Porsche 911 Carrera. Representative photo, not the actual vehicle. Sample listing: price, year and mileage are illustrative; confirm the vehicle details with the store.', 'image_url': 'https://cdn.dealrimages.com/2R/CQ/6M/TDAWU5IQRLYKDI.jpg?h=1000', 'slug': 'porsche-911-burgundy', 'mileage_km': 12000},
    {'make': 'Land Rover', 'model': 'Range Rover Sport', 'year': 2023, 'price': 7200000, 'body': 'SUV', 'fuel': 'Gasoline', 'transmission': 'Automatic', 'tag': 'Sample listing', 'color': 'Santorini black', 'alt': 'Representative photo of a black Range Rover Sport', 'description': 'Range Rover Sport in black. Representative photo, not the actual vehicle. Sample listing: price, year and mileage are illustrative; confirm the vehicle details with the store.', 'image_url': 'https://vehicle-images.carscommerce.inc/stock-images/chrome/c9c133d7dad0cbd19507897e60494902.png', 'slug': 'range-rover-sport', 'mileage_km': 18000},

    dict(slug='rav4-hybrid', make='Toyota', model='RAV4 Hybrid XLE', year=2022, price=1765000, mileage_km=45700,
         body='SUV', fuel='Hybrid', tag='Just arrived', color='Pearl white', image_url=U.format('1519641471654-76ce0107ad1b'),
         alt='White SUV parked outdoors',
         description='A practical, comfortable hybrid with plenty of room for the everyday and the occasional detour.'),
    dict(slug='bmw-330i', make='BMW', model='330i Sport', year=2021, price=1599000, mileage_km=50200,
         body='Sedan', fuel='Gasoline', tag='A favorite', color='Deep blue', image_url=U.format('1555215695-3004980ad54e'),
         alt='Blue luxury sedan on the road',
         description='A sharp-looking sedan that makes the weekday commute feel like a weekend drive.'),
    dict(slug='ford-bronco', make='Ford', model='Bronco Big Bend', year=2022, price=1931000, mileage_km=39900,
         body='SUV', fuel='Gasoline', tag='Adventure ready', color='Forest green', image_url=U.format('1533473359331-0135ef1b58bf'),
         alt='Green four-wheel-drive SUV in the countryside',
         description='Built for the scenic route, with room and spirit for a spontaneous weekend away.'),
    dict(slug='tesla-model-3', make='Tesla', model='Model 3 Long Range', year=2022, price=1820000, mileage_km=36500,
         body='Sedan', fuel='Electric', tag='Easy electric', color='Silver', image_url=U.format('1560958089-b8a1929cea89'),
         alt='Modern electric sedan in a bright setting',
         description='A smooth, quiet electric drive with a clean, modern cabin.'),
    dict(slug='honda-civic', make='Honda', model='Civic Hatchback EX-L', year=2023, price=1433000, mileage_km=27200,
         body='Hatchback', fuel='Gasoline', tag='Low miles', color='Sonic gray', image_url=U.format('1502877338535-766e1452684a'),
         alt='Gray hatchback parked on a city street',
         description='Dependable, easy to park, and surprisingly roomy.'),
    dict(slug='volvo-xc60', make='Volvo', model='XC60 Momentum', year=2021, price=1876000, mileage_km=54900,
         body='SUV', fuel='Gasoline', tag='Comfy miles', color='Midnight blue', image_url=U.format('1511919884226-fd3cad34687c'),
         alt='Dark SUV on a quiet road',
         description='Understated comfort with room for family, friends, and all the bags.'),
]


class Command(BaseCommand):
    help = 'Load the demo cars from the frontend (safe to re-run).'

    def handle(self, *args, **opts):
        for i, data in enumerate(SAMPLES):
            Car.objects.update_or_create(slug=data['slug'], defaults={**data, 'position': i})
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(SAMPLES)} cars.'))
