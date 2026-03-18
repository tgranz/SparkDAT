// Function to load damage points data
export async function loadDamagePoints(timeRange, onLoad) {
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

    fetch(`https://services.dat.noaa.gov/arcgis/rest/services/nws_damageassessmenttoolkit/DamageViewer/MapServer/0/query?${params.toString()}`)
        .then(response => response.json())
        .then(data => {
            // Process the damage points data
            console.log(data);

            // Add the damage points to the window data
            window.damagePoints = data;
        })
        .catch(error => {
            console.error('Error loading damage points:', error);
        })
        .finally(() => {
            // Call the onLoad callback function
            if (onLoad) {
                onLoad();
            }
        });
}