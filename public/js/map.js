mapboxgl.accessToken = mapToken;

// Only run this code if listing, listing.geometry, and listing.geometry.coordinates all exist
if (listing && listing.geometry && listing.geometry.coordinates) {
    var map = new mapboxgl.Map({
        container: 'map', // container id
        style: 'mapbox://styles/mapbox/streets-v12', // map style
        center: listing.geometry.coordinates, // [lng, lat]
        zoom: 9 // zoom level
    });

    const marker = new mapboxgl.Marker({ color: "red" })
        .setLngLat(listing.geometry.coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 25 })
        .setHTML(`<h4>${listing.title}</h4><p>Exact location will be provided after booking</p>`))
        .addTo(map);
}