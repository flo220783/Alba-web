/**
 * ALBA VISIT 3D — module métier intérieur
 * Version 0.1.0
 *
 * Module indépendant : prépare les données de murs, cloisons, doublages
 * et ouvertures pour le moteur de visualisation et le métré.
 * Aucune donnée chantier n'est créée automatiquement.
 */
(function (root) {
  "use strict";

  const VERSION = "0.1.0";
  const WALL_TYPES = Object.freeze({
    load_bearing: "Mur porteur",
    partition: "Cloison",
    lining: "Doublage",
    technical: "Contre-cloison technique"
  });
  const OPENING_TYPES = Object.freeze({
    door: "Porte",
    window: "Fenêtre",
    bay: "Baie vitrée",
    roof_window: "Fenêtre de toit",
    other: "Autre ouverture"
  });

  const number = (value, label) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) {
      throw new TypeError(label + " doit être un nombre positif ou nul.");
    }
    return n;
  };

  const id = (prefix) => prefix + "-" + Date.now().toString(36) +
    "-" + Math.random().toString(36).slice(2, 8);

  function createWall(input) {
    if (!input || !WALL_TYPES[input.type]) {
      throw new TypeError("Type de paroi invalide.");
    }
    const length = number(input.length, "La longueur");
    const height = number(input.height, "La hauteur");
    const thickness = number(input.thickness, "L'épaisseur");
    if (length === 0 || height === 0 || thickness === 0) {
      throw new RangeError("Longueur, hauteur et épaisseur doivent être supérieures à zéro.");
    }
    return Object.freeze({
      id: input.id || id("wall"),
      name: String(input.name || WALL_TYPES[input.type]).trim(),
      type: input.type,
      length,
      height,
      thickness,
      material: String(input.material || "").trim(),
      level: String(input.level || "Niveau non précisé").trim(),
      source: input.source || "to_confirm",
      openings: Object.freeze((input.openings || []).map(createOpening))
    });
  }

  function createOpening(input) {
    if (!input || !OPENING_TYPES[input.type]) {
      throw new TypeError("Type d'ouverture invalide.");
    }
    const width = number(input.width, "La largeur");
    const height = number(input.height, "La hauteur");
    const sill = number(input.sill || 0, "La hauteur d'allège");
    if (width === 0 || height === 0) {
      throw new RangeError("Largeur et hauteur d'ouverture doivent être supérieures à zéro.");
    }
    return Object.freeze({
      id: input.id || id("opening"),
      name: String(input.name || OPENING_TYPES[input.type]).trim(),
      type: input.type,
      width,
      height,
      sill,
      position: input.position == null ? null : number(input.position, "La position"),
      source: input.source || "to_confirm"
    });
  }

  function calculateWall(wall) {
    const w = createWall(wall);
    const grossArea = w.length * w.height;
    const openingRows = w.openings.map((opening) => {
      const area = opening.width * opening.height;
      const fitsWidth = opening.position == null ||
        opening.position + opening.width <= w.length + 1e-9;
      const fitsHeight = opening.sill + opening.height <= w.height + 1e-9;
      return {
        id: opening.id,
        name: opening.name,
        type: opening.type,
        area,
        valid: area <= grossArea + 1e-9 && fitsWidth && fitsHeight,
        warning: !fitsWidth || !fitsHeight
          ? "Ouverture hors des dimensions de la paroi."
          : area > grossArea + 1e-9
            ? "Ouverture plus grande que la surface de la paroi."
            : null
      };
    });
    const openingsArea = openingRows.reduce((sum, item) => sum + item.area, 0);
    const netArea = Math.max(0, grossArea - openingsArea);
    const invalid = openingRows.filter((item) => !item.valid);
    return {
      wallId: w.id,
      type: w.type,
      grossArea,
      openingsArea,
      netArea,
      volume: w.length * w.height * w.thickness,
      openingCount: w.openings.length,
      openings: openingRows,
      valid: invalid.length === 0 && openingsArea <= grossArea + 1e-9,
      warnings: invalid.map((item) => item.warning).filter(Boolean)
    };
  }

  function summarize(walls) {
    const rows = walls.map((wall) => ({ wall, metrics: calculateWall(wall) }));
    const byType = {};
    Object.keys(WALL_TYPES).forEach((type) => {
      const selected = rows.filter((row) => row.wall.type === type);
      byType[type] = {
        count: selected.length,
        grossArea: selected.reduce((sum, row) => sum + row.metrics.grossArea, 0),
        openingsArea: selected.reduce((sum, row) => sum + row.metrics.openingsArea, 0),
        netArea: selected.reduce((sum, row) => sum + row.metrics.netArea, 0),
        volume: selected.reduce((sum, row) => sum + row.metrics.volume, 0)
      };
    });
    return {
      walls: rows,
      totals: {
        count: rows.length,
        grossArea: rows.reduce((sum, row) => sum + row.metrics.grossArea, 0),
        openingsArea: rows.reduce((sum, row) => sum + row.metrics.openingsArea, 0),
        netArea: rows.reduce((sum, row) => sum + row.metrics.netArea, 0),
        volume: rows.reduce((sum, row) => sum + row.metrics.volume, 0),
        invalidWalls: rows.filter((row) => !row.metrics.valid).length
      },
      byType
    };
  }

  root.ALBA_VISIT3D_INTERIOR = Object.freeze({
    version: VERSION,
    wallTypes: WALL_TYPES,
    openingTypes: OPENING_TYPES,
    createWall,
    createOpening,
    calculateWall,
    summarize
  });
})(typeof window !== "undefined" ? window : globalThis);
