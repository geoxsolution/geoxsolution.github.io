# Asset manifest

Source, credit and processing for third party media used on the site. Add an entry
whenever a new external image, map or dataset is published.

## Homepage hero: Bangladesh from space

| Field | Value |
| --- | --- |
| Files | `assets/images/hero/bangladesh-delta-desktop-{1024,1600,2400}.{avif,webp,jpg}` and `assets/images/hero/bangladesh-delta-mobile-{600,900}.{avif,webp,jpg}` |
| Source page | NASA Earth Observatory, "Bangladesh" (Image of the Day, 16 March 2012): https://science.nasa.gov/earth/earth-observatory/bangladesh-77364/ |
| Original file | `bangladesh_tmo_2011313_lrg.jpg`, 6600 × 5200 px, 11.02 MB: https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/77000/77364/bangladesh_tmo_2011313_lrg.jpg |
| Acquired | 9 November 2011 (not current imagery) |
| Sensor | MODIS on NASA's Terra satellite, natural colour |
| Credit (shown on the page) | NASA image courtesy Jeff Schmaltz, LANCE/EOSDIS MODIS Rapid Response Team at NASA GSFC |
| Terms | The source page states no specific license. NASA imagery is generally not subject to copyright in the United States; check the NASA media usage guidelines before other uses. No NASA logo is used and no endorsement is implied. |
| Downloaded | 24 November 2026 |
| Processing | Cropped (desktop: x 1400 to 4400, y 2550 to 4310 of the original; phone: x 2600 to 4200, y 2150 to 4150). Colour corrected to cut the MODIS haze: auto levels (0.3% / 0.15% clip, tone preserved), gamma 1.12, saturation +12%, contrast +6%. Resized with Lanczos and exported as AVIF (q58), WebP (q80) and progressive JPEG (q84). |
| Original kept | Not stored in the website folder (11 MB). Keep a copy with the project's design files, not in the published site. |

## Homepage "Explore Bangladesh" map

| Field | Value |
| --- | --- |
| Files | `assets/images/maps/bangladesh-relief-{720,1080}.{avif,webp,jpg}` |
| Source | GEOX's own map, `D:\GeoX\Maps\final\Bangladesh_Relief_Social_1080x1350.png` (1080 × 1350 px), supplied by the owner on 24 November 2026 |
| Credit (shown on the page) | Map by GEOX |
| Processing | Resized for the 720 px version (Lanczos) and exported as AVIF (q60), WebP (q82) and progressive JPEG (q85). No other changes. |
| Display | Shown on a paper coloured section (`--paper`, sampled from the map's own sheet) with its edges feathered by a CSS mask. The image file itself is unchanged; the title and all labels sit inside the unfeathered area. |
| To confirm | Elevation data used for the relief (for example SRTM or Copernicus DEM, with version), boundary dataset and its license, coordinate reference system, and the date the map was made. Add these here before launch, as the UX spec requires. |

## Data page base map

| Field | Value |
| --- | --- |
| Source | OpenStreetMap standard tiles, loaded live by Leaflet 1.9.4 |
| License | Open Database License (ODbL); attribution "© OpenStreetMap contributors" shown on the map |
| CRS | Web Mercator (EPSG:3857) |
| Processing | None. No custom markers or boundaries are drawn. |
| Note | The OpenStreetMap tile servers have a fair use policy. A busy production site should switch to a commercial or self hosted tile provider. |

## Tool logos (homepage tools strip)

| Field | Value |
| --- | --- |
| Files | `assets/images/logos/{arcgis-pro,qgis,earth-engine,python,arcpy,pyqgis}.png` |
| Source | Supplied by the owner on 24 November 2026 |
| Processing | White or beige backgrounds removed, trimmed, resized to 96 px tall PNG. Python cropped to the two snakes; ArcPy cropped to its globe and snakes. |
| Trademarks | ArcGIS (Esri), QGIS (QGIS project), Google Earth Engine (Google) and Python (Python Software Foundation) logos belong to their owners and are used only to name the tools a lesson covers. The ArcPy and PyQGIS images are community graphics, not official Esri or QGIS logos. |

## Partner logos (homepage "Who We've Worked With")

| File | Organisation | Source | Processing |
| --- | --- | --- | --- |
| `assets/images/partners/ruhsc.{png,webp}` | Rajshahi University Higher Study Club (RUHSC) | Supplied by the owner on 28 November 2026 (`RUHSC Architectural Logo.png`) | Trimmed to the logo, resized to 160 px tall, transparent PNG and WebP |
