<script setup lang="ts">
import { onMounted, ref } from 'vue';
import maplibregl from 'maplibre-gl';
import type { FeatureCollection } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';

const mapContainer = ref<HTMLElement | null>(null);
const mapRef = ref<maplibregl.Map | null>(null);
const activeLayer = ref<'points' | 'polygons'>('points');

const createPointsLayer = () => ({
  id: 'geojson-layer',
  type: 'circle' as const,
  source: 'geojson-source',
  paint: {
    'circle-radius': 5,
    'circle-color': '#ff7800',
    'circle-stroke-color': '#000',
    'circle-stroke-width': 1,
    'circle-opacity': 0.8,
  },
});

const createPolygonsLayer = () => ({
  id: 'geojson-layer',
  type: 'fill' as const,
  source: 'geojson-source',
  paint: {
    'fill-color': '#3388ff',
    'fill-opacity': 0.6,
    'fill-outline-color': '#000',
  },
});

const loadGeoJson = async (type: 'points' | 'polygons') => {
  if (!mapRef.value) {
    return;
  }

  // Remove existing layers and sources if present (layer first, then source)
  ['geojson-layer', 'geojson-source'].forEach((id) => {
    if (mapRef.value!.getLayer(id)) {
      mapRef.value!.removeLayer(id);
    }

    if (mapRef.value!.getSource(id)) {
      mapRef.value!.removeSource(id);
    }
  });

  // ToDo: Make the file source an input parameter of this component.
  const fileName = type === 'points' ? '/10000-points.geojson' : '/1000-polygons-of-200-points.geojson';

  try {
    const response = await fetch(fileName);
    if (!response.ok) {
      throw new Error(`Failed to fetch ${type} GeoJSON`);
    }

    const data = await response.json() as FeatureCollection;
    if (!mapRef.value) {
      return;
    }

    mapRef.value.addSource('geojson-source', {
      type: 'geojson',
      data,
    });
    mapRef.value.addLayer(type === 'points' ? createPointsLayer() : createPolygonsLayer());
  } catch (error) {
    console.error(`Error loading ${type} GeoJSON:`, error);
  }
};

onMounted(() => {
  if (!mapContainer.value) {
    console.error('Map container not found');
    return;
  }

  mapRef.value = new maplibregl.Map({
    container: mapContainer.value,
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: [
            'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
          ],
          tileSize: 256,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        },
      },
      layers: [
        {
          id: 'osm',
          type: 'raster',
          source: 'osm',
          minzoom: 0,
          maxzoom: 18,
        },
      ],
    },
    center: [-122.4194, 37.7749], // San Francisco - ToDo; Make it an input parameter of this component
    zoom: 9,
  });

  // @ts-ignore TS2589: Type instantiation is excessively deep
  // Add navigation control for zoom buttons
  mapRef.value.addControl(new maplibregl.NavigationControl({ showCompass: false, showZoom: true }), 'top-left');
  mapRef.value.on('load', () => {
    loadGeoJson('points');
  });
});

const switchLayer = (type: 'points' | 'polygons') => {
  if (type !== activeLayer.value) {
    activeLayer.value = type;
    loadGeoJson(type);
  }
};
</script>

<template>
  <div class="map-block-component">
    <div class="tool-bar">
      <button :class="{ 'active-btn': activeLayer === 'points' }" @click="switchLayer('points')">
        Points
      </button>
      <button :class="{ 'active-btn': activeLayer === 'polygons' }" @click="switchLayer('polygons')">
        Polygons
      </button>
    </div>
    <div ref="mapContainer" class="map-container" />
  </div>
</template>

<style>
@import 'maplibre-gl/dist/maplibre-gl.css';

.map-block-component {
  position: relative;
}

.map-container {
  width: 100%;
  height: 400px;
  border-radius: 6px 6px 0 0;
  overflow: hidden;
}

.tool-bar {
  position: absolute;
  z-index: 1000;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: center;
  background: #fff;
  border-radius: 6px;
  padding: 10px;
  gap: 10px;
  box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 10px;
  bottom: 10px;
  left: 10px;
}

.tool-bar button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  width: auto;
  padding: 0 15px;
  font-size: 16px;
  font-weight: 400;
  cursor: pointer;
  border: none;
  background: #fff;
  outline: none;
}

.tool-bar button.active-btn {
  background: rgba(233, 248, 255, 1);
}

.tool-bar button:hover {
  background: #f1f3f6;
}

.tool-bar button:disabled {
  cursor: not-allowed;
}
</style>
