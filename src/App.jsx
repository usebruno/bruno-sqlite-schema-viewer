import { useMemo, useState } from 'react';
import { ReactFlow, ReactFlowProvider, Background, BackgroundVariant, Controls, MiniMap } from '@xyflow/react';
import TableNode from './TableNode';
import { buildGraph, styleEdges } from './layout';
import { useTheme } from './useTheme';

const nodeTypes = { table: TableNode };

const Logo = () => (
  <svg className="logo" viewBox="0 0 24 24" aria-hidden="true">
    <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
    <path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" />
    <path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12" />
  </svg>
);

const Legend = () => (
  <div className="legend" aria-label="Legend">
    <span><span className="badge badge-pk">PK</span> primary key</span>
    <span><span className="badge badge-fk">FK</span> foreign key</span>
    <span><span className="nullable">?</span> nullable</span>
  </div>
);

const SunIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);

const App = ({ versions }) => {
  const [theme, toggleTheme] = useTheme();
  const [versionId, setVersionId] = useState(versions[0]?.id);
  const [focus, setFocus] = useState(null);
  const version = versions.find((v) => v.id === versionId) ?? versions[0];
  const { nodes, edges } = useMemo(() => buildGraph(version?.tables ?? []), [version]);
  const styledEdges = useMemo(() => styleEdges(edges, focus), [edges, focus]);

  const selectVersion = (id) => {
    setFocus(null);
    setVersionId(id);
  };

  return (
    <div className="viewer">
      <header className="toolbar">
        <div className="brand">
          <Logo />
          <h1>
            <span className="scope">@usebruno/</span>sqlite
          </h1>
        </div>
        <select value={version?.id} onChange={(event) => selectVersion(event.target.value)} data-testid="version-select">
          {versions.map((v) => (
            <option key={v.id} value={v.id}>{v.id === 'main' ? `main · ${v.commit}` : v.id}</option>
          ))}
        </select>
        {version && (
          <div className="stats">
            <span className="chip"><strong>{version.tables.length}</strong> tables</span>
            <span className="chip"><strong>{version.migrations.length}</strong> migrations</span>
            <span className="chip">{version.date}</span>
          </div>
        )}
        <Legend />
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>
      <ReactFlowProvider>
        <ReactFlow
          key={version?.id}
          defaultNodes={nodes}
          edges={styledEdges}
          nodeTypes={nodeTypes}
          onSelectionChange={({ nodes: selected }) => setFocus(selected[0]?.id ?? null)}
          fitView
          fitViewOptions={{ padding: 0.12, maxZoom: 1 }}
          minZoom={0.1}
          nodesConnectable={false}
          edgesFocusable={false}
          colorMode={theme}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} />
          <Controls showInteractive={false} position="bottom-left" />
          <MiniMap pannable zoomable nodeBorderRadius={6} nodeColor="var(--minimap-node)" maskColor="var(--minimap-mask)" />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  );
};

export default App;
