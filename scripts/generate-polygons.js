import { writeFile } from 'fs/promises';

// ToDo: Make these command line parameters
const numShapes = 2;
const pointsPerShape = 6;
const centerLat = 37.7749; // San Francisco latitude
const centerLon = -122.4194; // San Francisco longitude
const centerSpread = 0.5; // Spread for shape centers
const baseRadiusMin = 0.005; // min possible size of polygon
const baseRadiusMax = 0.030; // max possible size of polygon
const radiusVariation = 0.8; // Variation in radius for irregularity (0.0 for perfect circles)

const features = [];
for (let i = 0; i < numShapes; i++) {
  const shapeCenterLat = centerLat + (Math.random() * 2 - 1) * centerSpread;
  const shapeCenterLon = centerLon + (Math.random() * 2 - 1) * centerSpread;
  const baseRadius = baseRadiusMin + Math.random() * (baseRadiusMax - baseRadiusMin);

  const ring = [];
  for (let j = 0; j < pointsPerShape; j++) {
    const angle = 2 * Math.PI * j / pointsPerShape;
    const pointRadius = baseRadius * (1 - radiusVariation / 2 + Math.random() * radiusVariation);
    const dx = pointRadius * Math.cos(angle);
    const dy = pointRadius * Math.sin(angle);
    ring.push([shapeCenterLon + dx, shapeCenterLat + dy]);
  }
  ring.push(ring[0]); // Close the polygon ring

  features.push({
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [ring],
    },
    properties: {
      id: i,
    },
  });
}

const geojson = {
  type: 'FeatureCollection',
  features,
};

try {
  await writeFile('large-polygons.geojson', JSON.stringify(geojson, null, 2), 'utf-8');
  console.log(`Generated large-polygons.geojson with ${numShapes} shapes, each with ${pointsPerShape} points`);
} catch (error) {
  console.error('Error writing GeoJSON file:', error);
}
