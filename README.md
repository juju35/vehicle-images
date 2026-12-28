# Vehicle images

[![Validate](https://github.com/juju35/vehicle-images/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/vehicle-images/actions/workflows/validate.yml)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/juju35/vehicle-images/badge)](https://www.jsdelivr.com/package/gh/juju35/vehicle-images)

Side-view drawings of 456 cars from 38 brands, with their factory paints. jsDelivr serves them to
[Vehicle Card](https://github.com/juju35/ha-vehicle-card) and [Vehicle Panel](https://github.com/juju35/ha-vehicle-panel)
for Home Assistant.

<p align="center">
  <img src="cars/renault-5-e-tech.svg" width="200" alt="Renault 5 E-Tech">
  <img src="cars/peugeot-208.svg" width="200" alt="Peugeot 208">
  <img src="cars/fiat-500.svg" width="200" alt="Fiat 500">
  <img src="cars/tesla-model-3.svg" width="200" alt="Tesla Model 3">
</p>

**[Open the gallery](https://juju35.github.io/vehicle-images/)** to find a car, try its paints and copy it.

## Files

| File | Address | Content |
|---|---|---|
| `cars.json` | `https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/cars.json` | Every car: `id`, `brand`, `model`, the `paint` it is drawn in and its `colors` (name and hex code) |
| `cars/<id>.svg` | `https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/cars/renault-espace.svg` | The drawing, on a transparent background |

`@1` follows the latest 1.x version, so a car added here reaches the cards without updating them.

## Changing the colour

There is one drawing per car. Its paint is in `data-paint`, and its lights and shades are nine tones of that paint: each
channel is `a × channel + b`, rounded.

| a | 1 | 0.98 | 0.93 | 0.89 | 0.75 | 0.7 | 0.64 | 0.53 | 0.51 |
|---|---|---|---|---|---|---|---|---|---|
| **b** | 0 | 5.1 | 17.85 | 0 | 63.75 | 76.5 | 0 | 119.85 | 0 |

To paint the car, replace each tone of `data-paint` found in the file by the same tone of the new colour. A drawing with
other tones lists its own in `data-tones`, as `a,b` pairs.

## Asking for a car

Open a [model request](https://github.com/juju35/vehicle-images/issues/new?template=model_request.yml) with one or more
photos. It is reviewed before the car is drawn.

## Good to know

The drawings are simplified and the colours are indicative. The names and brands belong to their owners; this project is
not affiliated with any of them.

## Support

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>

## License

[MIT](LICENSE)
