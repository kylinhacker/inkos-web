import React from 'react';
import { Spin } from 'antd';

interface FullScreenLoaderProps {
  tip?: string;
}

const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({ tip = '加载中...' }) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.8)',
        zIndex: 1000,
      }}
    >
      <Spin size="large" tip={tip} />
    </div>
  );
};

export default FullScreenLoader;
