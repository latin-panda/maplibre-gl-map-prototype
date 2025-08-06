# MapLibre GL Map Prototype

This is a simple prototype with some ugly code, just to see how this library works and its rendering performance.

## Generating Test Data

Generate thousands of points (for now, modify the parameter in the file):
```sh
node ./scripts/generate-points.js
```

Generate thousands of polygons (for now, modify the parameter in the file):
```sh
node ./scripts/generate-polygons.js
```

Move the generated file to /public folder.
Update MapBlock component to call the new file.

## Running the Prototype

```sh
yarn install
yarn build
yarn dev
```


