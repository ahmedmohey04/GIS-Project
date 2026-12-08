/* Maps use WGS84 coordinates; GeoJSON uses longitude, latitude order. */
(() => {
  const $ = selector => document.querySelector(selector);
  const STORE = [30.0337540, 31.4556159];
  function storeMarker() {
    return L.circleMarker(STORE, {radius: 11, color: '#fff', weight: 3, fillColor: '#173f30', fillOpacity: 1})
      .bindTooltip('Northline Auto store', {permanent: true, direction: 'top'})
      .bindPopup('Northline Auto store<br>30.0337540, 31.4556159');
  }
  let deliveryMap, deliveryMarker, deliveryLine, journeyMap, journeyLayer, timer, controller, generation = 0;
  function map(id) {
    const instance = L.map(id).setView(STORE, 14);
    const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, maxNativeZoom: 19, attribution: 'Tiles &copy; Esri — Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCAN, METI, TomTom'
    }).addTo(instance);
    tiles.on('tileerror', () => {
      const target = document.getElementById(id + '-status');
      if (target) target.textContent = 'Map background could not load. Check your internet connection. Location pins and order details remain available.';
    });
    storeMarker().addTo(instance);
    return instance;
  }
  if (window.L && $('#store-map')) map('store-map');
  const latInput = $('[name="delivery_latitude"]'), lngInput = $('[name="delivery_longitude"]');
  function setPoint(lat, lng) {
    latInput.value = lat.toFixed(6); lngInput.value = lng.toFixed(6);
    drawPoint();
  }
  function drawPoint() {
    if (!deliveryMap) return;
    if (deliveryMarker) { deliveryMarker.remove(); deliveryMarker = null; }
    if (deliveryLine) { deliveryLine.remove(); deliveryLine = null; }
    if (latInput.value === '' || lngInput.value === '') return;
    const lat = Number(latInput.value), lng = Number(lngInput.value);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
    deliveryMarker = L.marker([lat, lng], {draggable: true}).addTo(deliveryMap).bindPopup('Delivery destination');
    deliveryMarker.on('dragend', () => { const point = deliveryMarker.getLatLng(); setPoint(point.lat, point.lng); });
    deliveryLine = L.polyline([STORE, [lat, lng]], {color: '#ba5b26', weight: 4, dashArray: '8 7'})
      .bindTooltip('Store to delivery — straight-line connection').addTo(deliveryMap);
    deliveryMap.fitBounds(deliveryLine.getBounds(), {padding: [35,35], maxZoom: 16});
  }
  function initializeDelivery() {
    if (!window.L) { $('#location-message').textContent = 'Map unavailable. You can still enter delivery coordinates.'; return; }
    if (!deliveryMap) {
      deliveryMap = map('delivery-map');
      deliveryMap.on('click', event => setPoint(event.latlng.lat, event.latlng.lng));
      drawPoint();
    }
    requestAnimationFrame(() => deliveryMap.invalidateSize());
  }
  new MutationObserver(() => { if ($('#cart-dialog').open) initializeDelivery(); }).observe($('#cart-dialog'), {attributes: true, attributeFilter: ['open']});
  [latInput,lngInput].forEach(input => input.addEventListener('input', drawPoint));
  $('#clear-location').addEventListener('click', () => {
    latInput.value = ''; lngInput.value = ''; drawPoint(); $('#location-message').textContent = '';
  });
  $('#use-location').addEventListener('click', () => {
    if (!navigator.geolocation) { $('#location-message').textContent = 'Location is unavailable. Choose a map point or enter coordinates.'; return; }
    $('#location-message').textContent = 'Getting your location…';
    navigator.geolocation.getCurrentPosition(position => {
      setPoint(position.coords.latitude, position.coords.longitude);
      if (deliveryMap) deliveryMap.setZoom(15);
      $('#location-message').textContent = 'Location selected. Adjust the pin if needed.';
    }, () => { $('#location-message').textContent = 'Could not get your location. Choose a map point or enter coordinates.'; }, {timeout: 10000});
  });
  function render(data) {
    $('#tracking-result').hidden = false;
    const terminal = ['completed', 'cancelled'].includes(data.status) || data.journey.features.at(-1)?.properties.stage === 'delivered';
    $('#tracking-eta').textContent = terminal ? 'Delivery estimate closed — ' + (data.status === 'cancelled' ? 'order cancelled.' : 'delivery completed.') : formatDeliveryEstimate(data.delivery_estimate);
    const features = data.journey.features;
    const latest = features.at(-1);
    $('#tracking-summary').textContent = `${data.order_number} · Order: ${data.status} · Delivery: ${latest ? latest.properties.stage.replaceAll('_',' ') : 'Awaiting dispatch'}${data.delivery_address ? ' · ' + data.delivery_address : ''}`;
    $('#tracking-events').replaceChildren();
    for (const event of [...features].reverse()) {
      const item = document.createElement('li');
      item.textContent = `${new Date(event.properties.recorded_at).toLocaleString()} · ${event.properties.stage.replaceAll('_',' ')} · ${event.properties.message || 'Location update'} (${event.geometry.coordinates[1]}, ${event.geometry.coordinates[0]})`;
      $('#tracking-events').append(item);
    }
    if (!features.length) $('#tracking-events').textContent = 'No delivery-location updates have been recorded for this order yet. Staff must add tracking events in Django admin; this is not automatic GPS tracking.';
    if (!window.L) return;
    if (!journeyMap) { journeyMap = map('tracking-map'); journeyLayer = L.featureGroup().addTo(journeyMap); }
    journeyLayer.clearLayers();
    const points = features.map(f => [f.geometry.coordinates[1], f.geometry.coordinates[0]]);
    if (points.length > 1) L.polyline(points, {color: '#2463aa'}).addTo(journeyLayer);
    if (latest) L.marker(points.at(-1)).bindPopup('Last recorded location').addTo(journeyLayer);
    if (data.destination) {
      const destination = [data.destination.latitude, data.destination.longitude];
      L.circleMarker(destination, {radius: 10, color: '#ba5b26'}).bindPopup('Delivery destination').addTo(journeyLayer);
      L.polyline([STORE, destination], {color: '#ba5b26', weight: 4, dashArray: '8 7'})
        .bindTooltip('Store to delivery — straight-line connection').addTo(journeyLayer);
    }
    journeyMap.invalidateSize();
    if (journeyLayer.getLayers().length) journeyMap.fitBounds(journeyLayer.getBounds().extend(STORE), {padding: [30,30], maxZoom: 15});
  }
  $('#tracking-form').addEventListener('submit', async event => {
    event.preventDefault();
    clearTimeout(timer); if (controller) controller.abort();
    const current = ++generation;
    $('#tracking-result').hidden = true;
    const entered = $('#tracking-code').value.trim();
    const code = entered.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0] || entered;
    $('#tracking-code').value = code;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(code)) { $('#tracking-message').textContent = 'Enter the private tracking code from your order confirmation (not the NL order number). You can also paste the full tracking link.'; return; }
    if (!getApiBase()) { $('#tracking-message').textContent = 'Set the backend API URL in config.js to track orders.'; return; }
    async function refresh() {
      if (current !== generation) return;
      const requestController = new AbortController();
      controller = requestController;
      const timeout = setTimeout(() => requestController.abort(), 15000);
      try {
        $('#tracking-message').textContent = 'Checking for updates…';
        const response = await fetch(`${getApiBase()}/orders/track/${encodeURIComponent(code)}`, {signal: requestController.signal, cache: 'no-store'});
        if (!response.ok) throw new Error(response.status === 404 ? 'Tracking code not found.' : response.status === 429 ? 'Too many requests. Try again later.' : 'Tracking is temporarily unavailable.');
        const data = await response.json();
        if (current !== generation) return;
        render(data);
        try { sessionStorage.setItem('northline-last-tracking-code', code); } catch (_) {}
        $('#tracking-message').textContent = `Checked ${new Date().toLocaleTimeString()}. ${window.L ? '' : 'Map unavailable; location history is shown below. '}Refreshes every 90 seconds while this page is visible.`;
        if (!['completed','cancelled'].includes(data.status) && data.journey.features.at(-1)?.properties.stage !== 'delivered') timer = setTimeout(() => { if (!document.hidden) refresh(); },90000);
      } catch (error) { if (current === generation) {
          $('#tracking-message').textContent = error.name === 'AbortError' ? 'Request timed out. Press Track order to retry.' : error.message;
        } }
      finally { clearTimeout(timeout); }
    }
    refresh();
  });
  function openTrackingLink() {
    if (!location.hash.startsWith('#tracking?')) return;
    const code = new URLSearchParams(location.hash.split('?')[1]).get('code');
    if (code) {
      $('#tracking-code').value = code;
      $('#tracking-form').requestSubmit();
      $('#tracking-title').scrollIntoView({block: 'start'});
    }
  }
  window.addEventListener('hashchange', openTrackingLink);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !$('#tracking-result').hidden && $('#tracking-code').value.trim()) $('#tracking-form').requestSubmit();
  });
  try { $('#tracking-code').value = sessionStorage.getItem('northline-last-tracking-code') || ''; } catch (_) {}
  openTrackingLink();
})();


