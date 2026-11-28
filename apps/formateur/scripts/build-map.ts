/**
 * Turns the municipality TopoJSON files (CC0, Statbel boundaries via
 * github.com/bmesuere/belgium-topojson) into ready-made SVG paths, so the browser needs
 * no map library.
 *
 * - data/belgium-municipalities-2020.topo.json: 581 municipalities of 2019–2024
 *   (commit a903fdab5a), used for the elections of June 2024.
 * - data/belgium-municipalities-2025.topo.json: 565 municipalities after the mergers of
 *   1 January 2025 (commit 39689529c1), used for the local elections of October 2024.
 *
 *   bun scripts/build-map.ts
 *
 * Output: src/lib/map/shapes.json and src/lib/map/shapes-2025.json
 */
import { writeFileSync } from "node:fs";
import { type GeoProjection, geoMercator, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { presimplify, quantile, simplify } from "topojson-simplify";
import type { GeometryCollection, Topology } from "topojson-specification";
import topo2020 from "../data/belgium-municipalities-2020.topo.json";
import topo2025 from "../data/belgium-municipalities-2025.topo.json";

const WIDTH = 1000;
const HEIGHT = 820;

type Props = {
  nis: string;
  name_nl: string;
  name_fr: string;
  prov_nis: string;
  reg_nis: string;
  population: number;
};

type Topo = Topology<{
  municipalities: GeometryCollection<Props>;
  provinces: GeometryCollection<{ nis: string; name_nl: string }>;
}>;

const regionOf = (reg: string) =>
  reg === "02000" ? "vl" : reg === "03000" ? "wa" : "bru";

/** Brussels-Capital has no province: its "province" code is the region code. */
const constituencyOf = (p: Props) =>
  p.reg_nis === "04000" ? "21000" : p.prov_nis;

/** Keep 8% of the detail: invisible at this size and keeps the file small. */
const simplified = (raw: Topo) => {
  const pre = presimplify(raw);
  return simplify(pre, quantile(pre, 0.08)) as Topo;
};

function build(raw: Topo, file: string, projection?: GeoProjection) {
  const topology = simplified(raw);
  const municipalities = feature(topology, topology.objects.municipalities);
  const proj =
    projection ?? geoMercator().fitSize([WIDTH, HEIGHT], municipalities);
  const path = geoPath(proj).digits(1);
  const out = {
    width: WIDTH,
    height: HEIGHT,
    municipalities: municipalities.features
      .map((f) => ({
        nis: f.properties.nis,
        name: f.properties.name_nl,
        nameFr: f.properties.name_fr,
        region: regionOf(f.properties.reg_nis),
        constituency: constituencyOf(f.properties),
        d: path(f) ?? "",
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl")),
    /** Borders between constituencies (provinces and Brussels). */
    constituencyBorders:
      path(mesh(topology, topology.objects.provinces, (a, b) => a !== b)) ?? "",
    /** Outline of the country. */
    outline:
      path(mesh(topology, topology.objects.provinces, (a, b) => a === b)) ?? "",
    constituencies: feature(topology, topology.objects.provinces).features.map(
      // Brussels-Capital is in this layer without a code or name.
      (f) => ({
        nis: f.properties?.nis ?? "21000",
        name: f.properties?.name_nl ?? "Brussel-Hoofdstad",
        d: path(f) ?? "",
      }),
    ),
  };
  writeFileSync(file, JSON.stringify(out));
  console.log(
    `${file}: ${out.municipalities.length} municipalities, ${out.constituencies.length} constituencies, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`,
  );
  return proj;
}

// Both maps share one projection, so they line up exactly.
const projection = build(
  topo2020 as unknown as Topo,
  "src/lib/map/shapes.json",
);
build(topo2025 as unknown as Topo, "src/lib/map/shapes-2025.json", projection);
