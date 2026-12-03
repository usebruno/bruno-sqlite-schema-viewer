import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

const TableNode = ({ data: { table }, selected }) => {
  const fkColumns = new Set(table.foreignKeys.map((fk) => fk.from));

  return (
    <div className={`table-node${selected ? ' selected' : ''}`} data-testid={`table-node-${table.name}`}>
      <div className="table-header">
        <span className="table-name">{table.name}</span>
        {table.withoutRowid && <span className="tag">without rowid</span>}
      </div>
      {table.columns.map((column) => (
        <div className="column-row" key={column.name} title={column.default !== null ? `DEFAULT ${column.default}` : undefined}>
          <Handle type="target" position={Position.Right} id={`${column.name}-in`} className="handle" />
          <span className="column-name">
            <span className="badges">
              {column.pk > 0 && <span className="badge badge-pk">PK</span>}
              {fkColumns.has(column.name) && <span className="badge badge-fk">FK</span>}
            </span>
            <span className={column.pk > 0 ? 'name is-key' : 'name'}>{column.name}</span>
          </span>
          <span className="column-type">
            {(column.type || 'any').toLowerCase()}
            <span className="nullable">{column.notNull || column.pk > 0 ? '' : '?'}</span>
          </span>
          <Handle type="source" position={Position.Left} id={`${column.name}-out`} className="handle" />
        </div>
      ))}
      {table.indexes.length > 0 && (
        <div className="indexes">
          <div className="indexes-title">Indexes</div>
          {table.indexes.map((index) => (
            <div key={index.name} className="index-row" title={index.name}>
              <span className="index-columns">{index.columns.join(', ')}</span>
              {index.unique && <span className="tag tag-unique">unique</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(TableNode);
