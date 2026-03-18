// Function to load damage lines data
export async function loadDamageLines(timeRange, onLoad) {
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

    fetch(`https://services.dat.noaa.gov/arcgis/rest/services/nws_damageassessmenttoolkit/DamageViewer/MapServer/1/query?${params.toString()}`)
        .then(response => response.json())
        .then(data => {
            // Process the damage lines data
            console.log(data);

            // Add the damage lines to the window data
            window.damageLines = data;
        })
        .catch(error => {
            console.error('Error loading damage lines:', error);
        })
        .finally(() => {
            // Call the onLoad callback function
            if (onLoad) {
                onLoad();
            }
        });
}