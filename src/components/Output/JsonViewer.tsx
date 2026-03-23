import React from 'react';
import ReactJson from '@microlink/react-json-view';

interface JsonViewerProps {
  src: object;
  name?: string;
  collapsed?: boolean | number;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ src, name = 'root', collapsed = 2 }) => {
  return (
    <div
      style={{
        background: '#1e1e1e',
        borderRadius: 8,
        padding: 16,
        maxHeight: 600,
        overflow: 'auto',
      }}
    >
      <ReactJson
        src={src}
        name={name}
        collapsed={collapsed}
        theme="monokai"
        displayDataTypes={false}
        displayObjectSize={true}
        enableClipboard={true}
        indentWidth={2}
      />
    </div>
  );
};

export default JsonViewer;
