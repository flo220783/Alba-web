/**
 * ALBA VISIT 3D — module métier intérieur
 * Version 0.1.1
 *
 * Moteur indépendant de préparation des parois, ouvertures et métrés.
 * Les valeurs restent des données de travail : aucune conformité ni
 * caractéristique chantier n'est réputée vérifiée automatiquement.
 */
(function (root) {
  "use strict";

  const VERSION = "0.1.1";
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
  const SOURCES = Object.freeze(["measured", "plan", "estimated", "to_confirm"]);

  const number = (value, label) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) {
      throw new TypeError(label + " doit être un nombre positif ou nul.");
    }
    return n;
  };
  const makeId = (prefix) => prefix + "-" + Date.now().toString(36) +
    "-" + Math.random().toString(36).slice(2, 8);
  const sourceOf = (value) => SOURCES.includes(value) ? value : "to_confirm";

  function createOpening(input) {
    if (!input || !OPENING_TYPES[input.type]) {
      throw new TypeError("Type d'ouverture invalide.");
    }
    const width = number(input.width, "La largeur");
    const height = number(input.height, "La hauteur");
    const sill = number(input.sill == null ? 0 : input.sill, "La hauteur d'allège");
    if (width === 0 || height === 0) {
      throw new RangeError("Largeur et hauteur d'ouverture doivent être supérieures à zéro.");
    }
    return Object.freeze({
      id: input.id || makeId("opening"),
      name: String(input.name || OPENING_TYPES[input.type]).trim(),
      type: input.type,
      width,
      height,
      sill,
      position: input.position == null ? null : number(input.position, "La position"),
      source: sourceOf(input.source)
    });
  }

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
      id: input.id || makeId("wall"),
      name: String(input.name || WALL_TYPES[input.type]).trim(),
      type: input.type,
      length,
      height,
      thickness,
      material: String(input.material || "").trim(),
      level: String(input.level || "Niveau non précisé").trim(),
      source: sourceOf(input.source),
      placement: input.placement && ["x","y"].includes(input.placement.axis) ? Object.freeze({
        axis: input.placement.axis,
        offset: number(input.placement.offset, "Le décalage de paroi"),
        start: number(input.placement.start, "Le départ de paroi"),
        baseHeight: number(input.placement.baseHeight == null ? 0 : input.placement.baseHeight, "La hauteur de départ")
      }) : null,
      openings: Object.freeze((input.openings || []).map(createOpening))
    });
  }

  function calculateWall(wall) {
    const w = createWall(wall);
    const grossArea = w.length * w.height;
    const openingRows = w.openings.map((opening) => {
      const area = opening.width * opening.height;
      const hasPosition = opening.position != null;
      const fitsWidth = hasPosition &&
        opening.position + opening.width <= w.length + 1e-9;
      const fitsHeight = opening.sill + opening.height <= w.height + 1e-9;
      const warning = !hasPosition
        ? "Position de l'ouverture non renseignée."
        : (!fitsWidth || !fitsHeight
          ? "Ouverture hors des dimensions de la paroi."
          : null);
      return {
        id: opening.id, name: opening.name, type: opening.type, area,
        valid: !warning,
        warning
      };
    });

    const warnings = openingRows.filter((item) => item.warning).map((item) => item.warning);
    for (let i = 0; i < w.openings.length; i += 1) {
      for (let j = i + 1; j < w.openings.length; j += 1) {
        const a = w.openings[i], b = w.openings[j];
        if (a.position == null || b.position == null) continue;
        const horizontalOverlap = a.position < b.position + b.width &&
          b.position < a.position + a.width;
        const verticalOverlap = a.sill < b.sill + b.height &&
          b.sill < a.sill + a.height;
        if (horizontalOverlap && verticalOverlap) {
          warnings.push("Deux ouvertures se chevauchent : " + a.name + " / " + b.name + ".");
        }
      }
    }

    // Une géométrie incohérente ne doit jamais produire un métré net exploitable.
    let openingsArea = warnings.length === 0
      ? openingRows.reduce((sum, item) => sum + item.area, 0)
      : 0;
    if (openingsArea > grossArea + 1e-9) {
      warnings.push("La surface cumulée des ouvertures dépasse la surface brute de la paroi.");
      openingsArea = 0;
    }
    const valid = warnings.length === 0;
    // Une paroi invalide conserve sa surface brute à titre informatif,
    // mais ne publie aucune surface nette exploitable pour le chiffrage.
    const netArea = valid ? Math.max(0, grossArea - openingsArea) : 0;
    return {
      wallId: w.id, type: w.type, grossArea, openingsArea, netArea,
      volume: w.length * w.height * w.thickness,
      openingCount: w.openings.length, openings: openingRows, valid,
      warnings: [...new Set(warnings)]
    };
  }

  function summarize(walls) {
    const rows = walls.map((wall) => ({ wall, metrics: calculateWall(wall) }));
    const sum = (selected, key) =>
      selected.reduce((total, row) => total + row.metrics[key], 0);
    const byType = {};
    Object.keys(WALL_TYPES).forEach((type) => {
      const selected = rows.filter((row) => row.wall.type === type);
      byType[type] = {
        count: selected.length,
        grossArea: sum(selected, "grossArea"),
        openingsArea: sum(selected, "openingsArea"),
        netArea: sum(selected, "netArea"),
        volume: sum(selected, "volume")
      };
    });
    return {
      walls: rows,
      totals: {
        count: rows.length,
        grossArea: sum(rows, "grossArea"),
        openingsArea: sum(rows, "openingsArea"),
        netArea: sum(rows, "netArea"),
        volume: sum(rows, "volume"),
        invalidWalls: rows.filter((row) => !row.metrics.valid).length
      },
      byType
    };
  }

  root.ALBA_VISIT3D_INTERIOR = Object.freeze({
    version: VERSION, wallTypes: WALL_TYPES, openingTypes: OPENING_TYPES,
    sources: SOURCES, createWall, createOpening, calculateWall, summarize
  });
})(typeof window !== "undefined" ? window : globalThis);
