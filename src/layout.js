import dagre from '@dagrejs/dagre';
import { MarkerType } from '@xyflow/react';

const NODE_WIDTH = 280;
const HEADER_HEIGHT = 44;
const ROW_HEIGHT = 28;
const INDEX_HEADER_HEIGHT = 30;
const INDEX_ROW_HEIGHT = 22;

const nodeHeight = (table) =>
  HEADER_HEIGHT +
  table.columns.length * ROW_HEIGHT +
  (table.indexes.length ? INDEX_HEADER_HEIGHT + table.indexes.length * INDEX_ROW_HEIGHT + 8 : 0);

const GAP = 48;

const layoutConnected = (tables, edges) => {
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({ rankdir: 'RL', nodesep: GAP, ranksep: 140 });
  graph.setDefaultEdgeLabel(() => ({}));
  for (const table of tables) graph.setNode(table.name, { width: NODE_WIDTH, height: nodeHeight(table) });
  for (const edge of edges) graph.setEdge(edge.source, edge.target);
  dagre.layout(graph);

  const positions = new Map(
    tables.map((table) => {
      const { x, y, width, height } = graph.node(table.name);
      return [table.name, { x: x - width / 2, y: y - height / 2 }];
    })
  );
  const { width = 0, height = 0 } = graph.graph();
  return { positions, width, height };
};

// Tables without relationships go in columns to the right, wrapping at the height of the connected graph.
const layoutStandalone = (tables, startX, maxHeight) => {
  const positions = new Map();
  let x = startX;
  let y = 0;
  for (const table of tables) {
    const height = nodeHeight(table);
    if (y > 0 && y + height > maxHeight) {
      x += NODE_WIDTH + GAP;
      y = 0;
    }
    positions.set(table.name, { x, y });
    y += height + GAP;
  }
  return positions;
};

export const buildGraph = (tables) => {
  const byName = new Map(tables.map((table) => [table.name, table]));
  const edges = tables.flatMap((table) =>
    table.foreignKeys.map((fk) => ({
      id: `${table.name}.${fk.from}->${fk.table}.${fk.to}`,
      source: table.name,
      sourceHandle: `${fk.from}-out`,
      target: fk.table,
      targetHandle: byName.get(fk.table)?.columns.some((c) => c.name === fk.to) ? `${fk.to}-in` : undefined,
      type: 'smoothstep',
      pathOptions: { borderRadius: 12 }
    }))
  );

  const linked = new Set(edges.flatMap((edge) => [edge.source, edge.target]));
  const connected = tables.filter((table) => linked.has(table.name));
  const standalone = tables.filter((table) => !linked.has(table.name));

  const graph = layoutConnected(connected, edges);
  const tallest = Math.max(0, ...standalone.map(nodeHeight));
  const startX = connected.length > 0 ? graph.width + GAP * 2 : 0;
  const positions = new Map([...graph.positions, ...layoutStandalone(standalone, startX, Math.max(graph.height, tallest))]);

  const nodes = tables.map((table) => ({ id: table.name, type: 'table', position: positions.get(table.name), data: { table } }));
  return { nodes, edges };
};

export const styleEdges = (edges, focus) =>
  edges.map((edge) => {
    const active = focus !== null && (edge.source === focus || edge.target === focus);
    const color = active ? 'var(--accent)' : 'var(--edge)';
    return {
      ...edge,
      className: active ? 'is-active' : focus !== null ? 'is-dim' : undefined,
      zIndex: active ? 1 : 0,
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 }
    };
  });
