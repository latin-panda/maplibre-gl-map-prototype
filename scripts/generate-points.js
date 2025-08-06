import { writeFile } from 'fs/promises';

// ToDo: Make these command line parameters
const numPoints = 10 * 1000;
const centerLat = 37.7749; // San Francisco latitude
const centerLon = -122.4194; // San Francisco longitude
const spread = 0.5;

const features = [];
for (let i = 0; i < numPoints; i++) {
  const lat = centerLat + (Math.random() * 2 - 1) * spread;
  const lon = centerLon + (Math.random() * 2 - 1) * spread;
  features.push({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [lon, lat],
    },
    properties: {
      id: i, // Optional ID
    },
  });
}

const geojson = {
  type: 'FeatureCollection',
  features,
};

try {
  await writeFile('large-points.geojson', JSON.stringify(geojson, null, 2), 'utf-8');
  console.log(`Generated large-points.geojson with ${numPoints} points`);
} catch (error) {
  console.error('Error writing GeoJSON file:', error);
}
