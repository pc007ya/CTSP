# Taichung public airport corridor • v1

CTSP owns the data. Consumers pin a full Git commit and verify SHA256SUMS. The checksums file covers manifest.json and every payload. Both clients must use the same data, model coordinates and IDs. No navigation or representation of real-world bicycle permissions.

- routes.geojson contains directed LineString features with top-level id and properties {id,name,from,to,role,direction,layer,bicycle,gradeSource,sources}. role = main | airportLoop | spur. direction = forward (coordinates ordered for traversal). bicycle = permitted | push | unknown | prohibited. Unknown is a virtual preview only. Unknown gradeSource is null. No implicit intersections at crossings. No reversing directed edges.
- nodes.geojson and landmarks.geojson contain Points keyed by id, with matching properties.id, name, address, status (verified | approximate), sources and optional modelId. Points without resolved geometry are null and cannot be placed.
- WGS84 [lon,lat,null] unless altitude is documented. Local planar conversion in api.mjs. Display heights and layer offsets are visual only. models.json is keyed by modelId. Model-local +X right, +Y up, +Z out of facade, metres. Yaw is right handed about Y in radians.
- manifest.itineraries.main and .airportLoop are ordered arrays of route IDs. Insert the latter only at its common junction when closed=true. An empty list is not a route. Core module is independent of rendering libraries. No third-party reference photographs in this directory.

## Road review
Map coordinates and road names © OpenStreetMap contributors (ODbL 1.0), Taiwan extract listed in manifest.sources. Geometry follows directed OSM way nodes. Unknown access is not permission. No real navigation. Keep the flat display datum distinct from measured elevation. Relation restrictions were checked in this excerpt, not against today's signs. Node status verified means the mapped source supports the location, not a surveyed position or an inspection of today's street. Do not combine public roads with airport facilities. Both elevated crossings are display-only. The 2014 city release describes pedestrians and bicycles at Gongming. RC.3 corrects the earlier push placeholder to unknown. Neither a current dismount sign nor a current right to ride was verified.

Both itineraries contain ordered IDs. Some edges have roles ["main","airportLoop"] and occur only once in the route file. For a continuous preview insert the airportLoop just after manifest.loopAfter in main, even though part of the approach is traversed a second time. Exit at the very same node. Do not merge by 2D proximity. The loop uses public through streets, not the internal airport perimeter. The road from Shenqing Rd across the 9 m junction connector is OSM way 376237646 (tertiary), the curved link to Zhonghang is 104369362 (primary_link). Restricted roads and motorways are excluded. The short road bridges use the OSM bridge flag, elevated footbridge geometry is a separate landmark. Unverified height, grade and bicycle access are deliberately not filled in. Models may be omitted until a reference can be identified.

## Shared rendering
Import buildModel from models.mjs and call buildModel(THREE, feature, models[feature.properties.modelId]). It returns a group already in world metres. Use THREE r160-compatible constructors. Text is optional outside a browser. Model-local +Z is towards the facade. Street views are estimates. Do not add a mesh when modelId is null. context.json contains [storeys, XZ footprint] records (default 3 where unknown), [major, XZ path] side streets, all in scene metres. These partial surroundings are for display only. No paths in context.json can be selected for riding. Only consume manifest.itineraries and the route features for movement.

## Integration and testing

Pin the entire folder by the CTSP review commit. Run `node verify.mjs` from this directory before packaging. It checks the SHA-256 inventory, joins, topology, distances and bridge flags. Model coordinates are WGS84 POIs. The rendering code applies any estimated setbackM in metres along local -Z without changing a POI or route node. Rendering scale is 1 unit per metre, axes +X east, +Y up and +Z south. With origin [120.62,24.23], use project() and unproject() from api.mjs. The zero display datum does not imply measured Z.

```js
import {readPackage,assemble,project,displayHeight,withAirportLoop} from './api.mjs'
import {buildModel,locationSymbol} from './models.mjs'
const data = await readPackage()
const {manifest,routes,landmarks,models} = data
const ids = withAirportLoop(manifest) // or manifest.itineraries.main / .airportLoop
const height = displayHeight(routes)
const preview = assemble(routes,ids).map(project).map(([x,,z]) => [x,height(x,z),z])
for (const feature of landmarks.features) {
  const p = feature.properties
  if (p.modelId) scene.add(buildModel(THREE,feature,models[p.modelId]))
  else if (p.modelStatus === 'location-only') scene.add(locationSymbol(THREE,feature))
}
```

locationSymbol is only a map label. Keep labels and optional displays separate from colliders. All bridge relief from displayHeight() is illustrative, including the approach curves. Use no grade, energy, access or bike permission inference from the rendering. No lane or pedestrian path can be inferred from context. Public references are for review, with no photos in the runtime. Attribute © OpenStreetMap contributors with the ODbL link in the application.

## RC.3 review addendum

Consumers of RC.2 stay pinned to fa172465c8c7b920f883cb6bf99dd47c920614b9. RC.3 is an isolated opt-in review. Routes, node IDs, units, layers, ordering and distances are byte-identical. An additional object named zhongqing-cycle is an overpass, never a turn. Coordinates describe the bridge centerline on OSM way 104369367. Official sources identify the greenway and the 10.2K bridge. A published 75 m repair section in 2015 is not an overall length. Tower, fan, railing, foundations, material transitions, distance plaque and height are visual estimates only. Neither elevated bridge is a traversable feature in the client.

bicycle.json contains the trace for 47 directed features by ID and source way, an inventory of access-related tags on the 111 road ways and 870 route nodes, and links to official rules. Tags absent from the snapshot give no positive evidence. Signals do not establish bicycle permission. Road-level labels remain unknown even when lane-level restrictions apply. A dismount rule on a sidewalk does not make a full road a push-only or routable connection. Historical opening and repair notices do not establish current access. Recheck real signs, markings, conditions and road authority notices before travel. Treat displayHeight as strictly visual.

The Honglai convenience store and Daya Bridge have only POI markers. No storefront or bridge facade is claimed. Official and third party reference images are only linked for review.
