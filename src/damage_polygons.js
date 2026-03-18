// Function to load damage polygons data
export async function loadDamagePolygons(timeRange, onLoad) {
    if (typeof timeRange === 'function') {
        onLoad = timeRange;
        timeRange = null;
    }

    const params = new URLSearchParams({
        where: '1=1',
        outFields: '*',
        outSR: '4326',
        f: 'geojson',
    });

    if (timeRange?.startMs != null && timeRange?.endMs != null) {
        params.set('time', `${timeRange.startMs},${timeRange.endMs}`);
    }

    fetch(`https://services.dat.noaa.gov/arcgis/rest/services/nws_damageassessmenttoolkit/DamageViewer/MapServer/2/query?${params.toString()}`)
        .then(response => response.json())
        .then(data => {
            // Process the damage polygons data
            console.log(data);

            // Add the damage polygons to the window data
            window.damagePolygons = data;
        })
        .catch(error => {
            console.error('Error loading damage polygons:', error);
        })
        .finally(() => {
            // Call the onLoad callback function
            if (onLoad) {
                onLoad();
            }
        });
}