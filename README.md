# Earthquake map

Earthquake map shows earthquake data such as magnitude and depth from USGS. You can specify date, range of days, minimum magnitude and location. Also you can choose map view or detail view.

On the map, the size and color of a circle show the magnitude, and the length of the blue bar shows the depth. Hover over a circle (or tap it) for details.

![Earthquake Map showing magnitude 4+ earthquakes around Japan, July 20 to August 2, 2016](docs/screenshot.png)

### Version
3.0.0

### Tech

React, TypeScript and Vite. The map is [MapLibre GL JS](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/) tiles, and the data comes from the [USGS earthquake API](https://earthquake.usgs.gov/fdsnws/event/1/). None of them needs an API key.

### Run it locally

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
npm install
npm run dev
```

Then open **http://localhost:5173** in a web browser.

### Other commands

```sh
npm test          # run the tests
npm run build     # check types and build the site into dist/
npm run preview   # serve dist/ locally
```

`dist/` is a plain static site, so any web host can serve it.

### Links

The address bar always holds the current settings, so you can share it. For example, `#/d2016-07-20:r7:m5:@35.6895,139.6917` means 7 days from July 20, 2016, magnitude 5 or more, centered on Tokyo. Days start at midnight in your own time zone; earthquake times are shown in GMT.

### Todos

 - Add sorting option to detail view.

### License

MIT
