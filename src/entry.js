import './style.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import Map from './map.js';
import { loadDamagePoints } from './damage_points.js';
import { loadDamageLines } from './damage_lines.js';
import { loadDamagePolygons } from './damage_polygons.js';

const loaderWrapper = document.querySelector('.loader-wrapper');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const applyTimeFilterButton = document.getElementById('applyTimeFilter');

// Now we've loaded in, change the document title
document.title = "SparkDAT | Damage Assessment Toolkit";

// Construct map
const map = new Map({
  container: "map",
  style: 'https://tgranz.github.io/maps/spark.json',
  center: [-97.1, 35.4],
  zoom: 5,
  minZoom: 3,
  maxZoom: 17,
  projection: 'mercator',
  attributionControl: true,
});

// Load data
function setLoading(isLoading) {
  loaderWrapper.style.display = isLoading ? 'flex' : 'none';
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function setDefaultDateRange() {
  if (!startDateInput || !endDateInput) {
    return;
  }

  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 7);

  endDateInput.value = formatLocalDate(endDate);
  startDateInput.value = formatLocalDate(startDate);
}

function dateValueToStartMs(dateValue) {
  return new Date(`${dateValue}T00:00:00`).getTime();
}

function dateValueToEndMs(dateValue) {
  return new Date(`${dateValue}T23:59:59.999`).getTime();
}

function getSelectedTimeRange() {
  const startValue = startDateInput?.value;
  const endValue = endDateInput?.value;

  if (!startValue || !endValue) {
    return null;
  }

  const startMs = dateValueToStartMs(startValue);
  const endMs = dateValueToEndMs(endValue);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return null;
  }

  if (endMs < startMs) {
    alert('End date must be on or after the start date.');
    return null;
  }

  return { startMs, endMs };
}

function loadData(timeRange = null) {
  let loadedLayerCount = 0;

  setLoading(true);

  const onLayerLoaded = () => {
    loadedLayerCount += 1;
    if (loadedLayerCount === 3) {
      setLoading(false);
    }
  };

  loadDamagePoints(timeRange, () => {
    console.log('Damage points loaded:', window.damagePoints);
    map.syncDamagePoints();
    onLayerLoaded();
  });

  loadDamageLines(timeRange, () => {
    console.log('Damage lines loaded:', window.damageLines);
    map.syncDamageLines();
    onLayerLoaded();
  });

  loadDamagePolygons(timeRange, () => {
    console.log('Damage polygons loaded:', window.damagePolygons);
    map.syncDamagePolygons();
    onLayerLoaded();
  });
}

// Wire toggle buttons
document.getElementById('damagePoints-toggle').addEventListener('click', () => {
    document.getElementById('damagePoints-toggle').classList.toggle('enabled');
    map.syncDamagePoints();
});

document.getElementById('damageLines-toggle').addEventListener('click', () => {
    document.getElementById('damageLines-toggle').classList.toggle('enabled');
    map.syncDamageLines();
});

document.getElementById('damagePolygons-toggle').addEventListener('click', () => {
    document.getElementById('damagePolygons-toggle').classList.toggle('enabled');
    map.syncDamagePolygons();
});

document.getElementById('basemap-toggle').addEventListener('click', () => {
    document.getElementById('basemap-toggle').classList.toggle('enabled');
    map.toggleBasemap();
});

applyTimeFilterButton?.addEventListener('click', () => {
  const startSelected = Boolean(startDateInput?.value);
  const endSelected = Boolean(endDateInput?.value);

  if (startSelected !== endSelected) {
    alert('Select both start and end dates to filter by range.');
    return;
  }

  const selectedTimeRange = getSelectedTimeRange();
  if (startSelected && endSelected && !selectedTimeRange) {
    return;
  }

  loadData(selectedTimeRange);
});

// Run initial load
setDefaultDateRange();
setLoading(true);
applyTimeFilterButton.click();