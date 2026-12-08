# Northline Auto frontend

A responsive, dependency-free dealership frontend using HTML, CSS, and vanilla JavaScript.

## Run the demo

Keep `index.html`, `styles.css`, `script.js`, and `config.js` together. Open `index.html` in a browser. Photos and fonts are loaded from online services.

## Egyptian-pound sample prices

The original demo prices were USD sample values. They are shown here as illustrative EGP conversions at **1 USD = EGP 55.332570** (market quote at 09:38:30 UTC, 3 November 2026), rounded to the nearest EGP 1,000. These are not Egyptian dealer quotes; replace them with verified prices before using the listings publicly. The editable sample cars are in `script.js`. Source: [USD/EGP market quote](https://exa.ai/library/markets/forex/USDEGP).

## Connect an inventory API

1. Set `apiBaseUrl` in `config.js`, for example `http://localhost:3000/api`.
2. Serve this frontend over HTTP (rather than opening it as a `file://` page) and allow its origin in your backend's CORS settings.
3. Provide `GET {apiBaseUrl}/cars` returning a JSON array. The page loads that data and falls back to the sample cars if the request fails.

Each car should include `id`, `make`, `model`, `year`, `price` (a number in EGP), `mileage`, `body`, `fuel`, `transmission`, `tag`, `color`, `image`, `alt`, and `description`. `image` may be an HTTPS URL or a root-relative path. Optional text fields receive safe defaults.

Example:

```json
[
  {
    "id": "car-001",
    "make": "Toyota",
    "model": "Corolla",
    "year": 2022,
    "price": 1250000,
    "mileage": "28,000 km",
    "body": "Sedan",
    "fuel": "Gasoline",
    "transmission": "Automatic",
    "tag": "Available",
    "color": "Silver",
    "image": "/images/car-001.jpg",
    "alt": "Silver Toyota Corolla",
    "description": "Add verified vehicle details here."
  }
]
```

This is a frontend connection point only; it does not include or create a backend server.
