# Taichung public airport corridor • v1

CTSP owns the data. Consumers pin a full Git commit and verify SHA256SUMS. The checksums file covers manifest.json and every payload. Both clients must use the same data, model coordinates and IDs. No navigation or representation of real-world bicycle permissions.

- routes.geojson contains directed LineString features with top-level id and properties {id,name,from,to,role,direction,layer,bicycle,gradeSource,sources}. role = main | airportLoop | spur. direction = forward (coordinates ordered for traversal). bicycle = permitted | push | unknown | prohibited. Unknown is a virtual preview only. Unknown gradeSource is null. No implicit intersections at crossings. No reversing directed edges.
- nodes.geojson and landmarks.geojson contain Points keyed by id, with matching properties.id, name, address, status (verified | approximate), sources and optional modelId. Points without resolved geometry are null and cannot be placed.
- WGS84 [lon,lat,null] unless altitude is documented. Local planar conversion in api.mjs. Display heights and layer offsets are visual only. models.json is keyed by modelId. Model-local +X right, +Y up, +Z out of facade, metres. Yaw is right handed about Y in radians.
- manifest.itineraries.main and .airportLoop are ordered arrays of route IDs. Insert the latter only at its common junction when closed=true. The package initially has no geometry. An empty list is not a route. Core module is independent of rendering libraries. No third-party reference photographs in this directory.
