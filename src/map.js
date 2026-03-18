// Module to handle map functions
import maplibregl from 'maplibre-gl';
import { bindLayerPopup } from './popup.js';

const SPARK_STYLE = 'https://tgranz.github.io/maps/spark.json';
const SATELLITE_STYLE = {
    version: 8,
    sources: {
        satellite: {
            type: 'raster',
            tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'],
            tileSize: 512,
        },
    },
    layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }],
};

export default class Map {
    constructor(options) {
        this.map = null;
        this.options = options;
        this.popupHandlers = {};

        this.basemap = 'spark';

        // Initialize MapLibre map
        this.map = new maplibregl.Map(options);

        // Re-sync damage layers after basemap style changes
        this.map.on('style.load', () => {
            this.syncDamagePolygons();
            this.syncDamageLines();
            this.syncDamagePoints();
        });
    }

    toggleBasemap() {
        this.basemap = this.basemap === 'spark' ? 'satellite' : 'spark';
        this.map.setStyle(this.basemap === 'spark' ? SPARK_STYLE : SATELLITE_STYLE);
    }

    syncDamagePoints() {
        if (!window.damagePoints) {
            console.warn('Damage points data not available');
            return;
        }

        // Remove existing damage points layer if it exists
        if (this.map.getSource('damage-points')) {
            this.map.removeLayer('damage-points-layer');
            this.map.removeSource('damage-points');
        }

        const pointToggle = document.getElementById('damagePoints-toggle');
        if (!pointToggle.classList.contains('enabled')){
            return;
        }

        // Add new damage points source and layer
        this.map.addSource('damage-points', {
            type: 'geojson',
            data: window.damagePoints,
        });

        this.map.addLayer({
            id: 'damage-points-layer',
            type: 'circle',
            source: 'damage-points',
            paint: {
                'circle-radius': 6,
                'circle-color': ['case',
                    ['==', ['get', 'efscale'], 'EFU'], '#888888',
                    ['==', ['get', 'efscale'], 'EF0'], '#00FF00',
                    ['==', ['get', 'efscale'], 'EF1'], '#FFFF00',
                    ['==', ['get', 'efscale'], 'EF2'], '#FFA500',
                    ['==', ['get', 'efscale'], 'EF3'], '#FF0000',
                    ['==', ['get', 'efscale'], 'EF4'], '#ff00ff',
                    ['==', ['get', 'efscale'], 'EF5'], '#800080',
                    '#EEEEEE' // Non-tornadic damage
                ],
                'circle-opacity': 1,
                'circle-stroke-width': 1,
                'circle-stroke-color': '#000000',
            },
        });

        bindLayerPopup(this.map, 'damage-points-layer', this.popupHandlers);
    }

    syncDamageLines() {
        if (!window.damageLines) {
            console.warn('Damage lines data not available');
            return;
        }

        // Remove existing damage lines layer if it exists
        if (this.map.getSource('damage-lines')) {
            this.map.removeLayer('damage-lines-layer');
            this.map.removeLayer('damage-lines-layer-outline');
            this.map.removeSource('damage-lines');
        }

        const lineToggle = document.getElementById('damageLines-toggle');
        if (!lineToggle.classList.contains('enabled')){
            return;
        }

        // Add new damage lines source and layer
        this.map.addSource('damage-lines', {
            type: 'geojson',
            data: window.damageLines,
        });

        const beforePoints = this.map.getLayer('damage-points-layer') ? 'damage-points-layer' : undefined;

        this.map.addLayer({
            id: 'damage-lines-layer-outline',
            type: 'line',
            source: 'damage-lines',
            paint: {
                'line-width': 10,
                'line-color': '#000000',
                'line-opacity': 1,
            },
        }, beforePoints);

        this.map.addLayer({
            id: 'damage-lines-layer',
            type: 'line',
            source: 'damage-lines',
            paint: {
                'line-width': 6,
                'line-color': ['case',
                    ['==', ['get', 'efscale'], 'EFU'], '#888888',
                    ['==', ['get', 'efscale'], 'EF0'], '#00FF00',
                    ['==', ['get', 'efscale'], 'EF1'], '#FFFF00',
                    ['==', ['get', 'efscale'], 'EF2'], '#FFA500',
                    ['==', ['get', 'efscale'], 'EF3'], '#FF0000',
                    ['==', ['get', 'efscale'], 'EF4'], '#ff00ff',
                    ['==', ['get', 'efscale'], 'EF5'], '#800080',
                    '#FFFFFF' // Non-tornadic damage
                ],
                'line-opacity': 1,
            },
        }, beforePoints);

        bindLayerPopup(this.map, 'damage-lines-layer', this.popupHandlers);
    }

    syncDamagePolygons() {
        if (!window.damagePolygons) {
            console.warn('Damage polygons data not available');
            return;
        }

        // Remove existing damage polygons layer if it exists
        if (this.map.getSource('damage-polygons')) {
            this.map.removeLayer('damage-polygons-layer');
            this.map.removeSource('damage-polygons');
        }

        const polygonToggle = document.getElementById('damagePolygons-toggle');
        if (!polygonToggle.classList.contains('enabled')){
            return;
        }

        // Add new damage polygons source and layer
        this.map.addSource('damage-polygons', {
            type: 'geojson',
            data: window.damagePolygons,
        });

        const beforeLines = this.map.getLayer('damage-lines-layer-outline')
            ? 'damage-lines-layer-outline'
            : (this.map.getLayer('damage-points-layer') ? 'damage-points-layer' : undefined);

        this.map.addLayer({
            id: 'damage-polygons-layer',
            type: 'fill',
            source: 'damage-polygons',
            paint: {
                'fill-color': ['case',
                    ['==', ['get', 'efscale'], 'EFU'], '#888888',
                    ['==', ['get', 'efscale'], 'EF0'], '#00FF00',
                    ['==', ['get', 'efscale'], 'EF1'], '#FFFF00',
                    ['==', ['get', 'efscale'], 'EF2'], '#FFA500',
                    ['==', ['get', 'efscale'], 'EF3'], '#FF0000',
                    ['==', ['get', 'efscale'], 'EF4'], '#ff00ff',
                    ['==', ['get', 'efscale'], 'EF5'], '#800080',
                    '#FFFFFF' // Non-tornadic damage
                ],
                'fill-opacity': 0.5,
                'fill-outline-color': '#000000',
            },
        }, beforeLines);

        bindLayerPopup(this.map, 'damage-polygons-layer', this.popupHandlers);
    }
}