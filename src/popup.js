import maplibregl from 'maplibre-gl';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function whiteOrBlackText(backgroundColor) {
  // Remove the '#' if it's there
  const hex = backgroundColor.replace('#', '');

  // Parse the r, g, b values
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Calculate the brightness using the formula: (r*299 + g*587 + b*114) / 1000
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  // Return black for bright colors and white for dark colors
  return brightness > 128 ? '#000000' : '#FFFFFF';
}

export function buildDamagePopupHtml(properties = {}) {
    const entries = Object.entries(properties).filter(([, value]) => value !== null && value !== undefined && value !== '');

    if (!entries.length) {
        return '<div style="color:#111;font-size:13px;line-height:1.3;">No feature details available.</div>';
    }

    const rows = entries.map(([key, value], index) => {
        var title;
        var val;

        const thStyling = 'text-align:left;padding:4px 8px;color:white;font-weight:600;vertical-align:top;';
        const tdStyling = 'padding:4px 8px;color:#eee;vertical-align:top;';

        switch (key) {
            case 'objectid':
                title = `<th style="${thStyling}">Point ID</th>`;
                val = `<td style="${tdStyling}">${value}</td>`;
                break;
            case 'qc':
                // All entries are assumed to be qcd
                if (value == "N"){
                    title = `<th style="${thStyling}">Quality controlled</th>`;
                    val = `<td style="${tdStyling}">NO</td>`;
                    break;
                } else {
                    // Do not show
                    break;
                }
            case 'st_length(shape)':
            case 'length':
                title = `<th style="${thStyling}">Length</th>`;
                val = `<td style="${tdStyling}">${value.toFixed(2)}</td>`;
                break;
            case 'st_area(shape)':
            case 'st_perimeter(shape)':
                // Do not show
                break;
            case 'windspeed':
            case 'maxwind':
                if (value !== "N/A" && parseInt(value) !== 0){
                    title = `<th style="${thStyling}">Wind</th>`;
                    val = `<td style="${tdStyling}">${value} MPH</td>`;
                    break;
                } else {
                    // Do not show
                    break;
                }
            case 'stormdate':
                title = `<th style="${thStyling}">Storm date</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'surveydate':
                title = `<th style="${thStyling}">Surveyed</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'starttime':
                title = `<th style="${thStyling}">Started</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'endtime':
                title = `<th style="${thStyling}">Ended</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'last_edited_date':
                title = `<th style="${thStyling}">Last edited</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'created_date':
                title = `<th style="${thStyling}">Created</th>`;
                val = `<td style="${tdStyling}">${new Date(value).toLocaleString()}</td>`;
                break;
            case 'damage_dir':
                if (value !== "N/A"){
                    title = `<th style="${thStyling}">Direction</th>`;
                    val = `<td style="${tdStyling}">${value}</td>`;
                    break;
                } else {
                    // Do not show
                    break;
                }
            case 'damage_txt':
            case 'dod':
            case 'efnum':
            case 'globalid':
            case 'image':
            case 'gps_horiz_accuracy':
            case 'path_guid':
                // Do not show
                break;
            case 'dod_txt':
                title = `<th style="${thStyling}">Degree of Damage</th>`;
                val = `<td style="${tdStyling}"><strong>${properties.dod}</strong> (${value})</td>`;
                break;
            case 'damage':
                const getDI = (damage) => {
                    switch (damage) {
                        case 1: return 'Small barn or farm outbuilding';
                        case 2: return 'One or two story residence';
                        case 3: return 'Single-wide mobile home';
                        case 4: return 'Double-wide mobile home';
                        case 5: return 'Apartment, condo, or townhouse (<3 stories)';
                        case 6: return 'Motel';
                        case 7: return 'Masonry apartment or motel';
                        case 8: return 'Small commercial building';
                        case 9: return 'Small professional building';
                        case 10: return 'Strip mall';
                        case 11: return 'Large shopping mall';
                        case 12: return 'Large, isolated retail building';
                        case 13: return 'Automobile showroom';
                        case 14: return 'Automotive service building';
                        case 15: return 'Single story elementary school';
                        case 16: return 'High school';
                        case 17: return 'Low rise (1-4 story) building';
                        case 18: return 'Mid rise (5-20 story) building';
                        case 19: return 'High rise (20+ story) building';
                        case 20: return 'Institutional building';
                        case 21: return 'Metal building system';
                        case 22: return 'Service station canopy';
                        case 23: return 'Warehouse';
                        case 24: return 'Transmission line tower';
                        case 25: return 'Free standing tower';
                        case 26: return 'Free standing pole';
                        case 27: return 'Hardwood tree';
                        case 28: return 'Softwood tree';
                        default: return 'Other';
                    }
                };
                title = `<th style="${thStyling}">Damage to</th>`;
                val = `<td style="${tdStyling}">${getDI(value)} (DI: ${value})</td>`;
                break;
            case 'efscale':
                const getColor = (efscale) => {
                    switch (efscale) {
                        case 'EFU': return '#888888';
                        case 'EF0': return '#00FF00';
                        case 'EF1': return '#FFFF00';
                        case 'EF2': return '#FFA500';
                        case 'EF3': return '#FF0000';
                        case 'EF4': return '#ff00ff';
                        case 'EF5': return '#800080';
                        default: return '#FFFFFF';
                    }
                };

                if (value !== "N/A" && value.includes("EF")){
                    title = `<th style="${thStyling}">EF Scale</th>`;
                    val = `<td style="${tdStyling};background-color:${getColor(value)};border-radius:50px;"><strong style="color:${whiteOrBlackText(getColor(value))}">${value}</strong></td>`;
                    break;
                } else {
                    // Do not show
                    break;
                }
            default:
                const formattedKey = key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ');
                title = `<th style="${thStyling}">${escapeHtml(formattedKey)}</th>`;
                val = `<td style="${tdStyling}">${escapeHtml(value)}</td>`;
            }

        if (title && val) return ` <tr> ${title} ${val} </tr> `;
        else return '';
    })
    .join('');

  return `
    <div style="max-height:220px;overflow:auto;min-width:220px;">
      <table style="border-collapse:collapse;width:100%;font-size:12px;line-height:1.35;">
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

export function bindLayerPopup(map, layerId, handlersStore) {
  if (!map.getLayer(layerId)) {
    return;
  }

  const previousHandlers = handlersStore[layerId];
  if (previousHandlers) {
    map.off('click', layerId, previousHandlers.onClick);
    map.off('mouseenter', layerId, previousHandlers.onEnter);
    map.off('mouseleave', layerId, previousHandlers.onLeave);
  }

  const popup = new maplibregl.Popup({
    closeButton: true,
    closeOnClick: true,
    maxWidth: '340px',
  });

  const onClick = (event) => {
    const feature = event.features?.[0];
    if (!feature) {
      return;
    }

    const popupCoords = event.lngLat;
    popup
      .setLngLat(popupCoords)
      .setHTML(buildDamagePopupHtml(feature.properties))
      .addTo(map);
  };

  const onEnter = () => {
    map.getCanvas().style.cursor = 'pointer';
  };

  const onLeave = () => {
    map.getCanvas().style.cursor = '';
  };

  map.on('click', layerId, onClick);
  map.on('mouseenter', layerId, onEnter);
  map.on('mouseleave', layerId, onLeave);

  handlersStore[layerId] = { onClick, onEnter, onLeave };
}
