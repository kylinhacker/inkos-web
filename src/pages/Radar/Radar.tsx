import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Space,
  Tag,
  Progress,
  message,
  Empty,
  Spin,
  Typography,
  Divider,
  List,
  Modal,
} from 'antd';
import {
  RadarChartOutlined,
  SyncOutlined,
  BookOutlined,
  FireOutlined,
  HistoryOutlined,
  FileTextOutlined,
  DeleteOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { RadarResult, RadarRecommendation, RadarHistoryItem } from '../../types/inkos';

const { Text, Title, Paragraph } = Typography;

const Radar: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RadarResult | null>(null);
  const [history, setHistory] = useState<RadarHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RadarHistoryItem | null>(null);
  const [recordLoading, setRecordLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await api.getRadarHistory();
      if (res.success) {
        setHistory(res.data);
      }
    } catch (error: any) {
      console.error('Failed to load history:', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleScan = async () => {
    setLoading(true);
    try {
      const res = await api.radarScan();
      if (res.success) {
        setResult(res.data);
        message.success('市场扫描完成');
        loadHistory();
      } else {
        message.error(res.error || '扫描失败');
      }
    } catch (error: any) {
      message.error(error.message || '扫描失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewRecord = async (record: RadarHistoryItem) => {
    setSelectedRecord(record);
    setRecordLoading(true);
    try {
      const res = await api.getRadarRecord(record.fileName);
      if (res.success) {
        setResult(res.data);
        setHistoryModalVisible(false);
        message.success('已加载历史记录');
      } else {
        message.error(res.error || '加载失败');
      }
    } catch (error: any) {
      message.error(error.message || '加载失败');
    } finally {
      setRecordLoading(false);
    }
  };

  const columns = [
    {
      title: '平台',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform: string) => {
        const colors: Record<string, string> = {
          tomato: 'orange',
          qidian: 'blue',
        };
        return <Tag color={colors[platform] || 'default'}>{platform}</Tag>;
      },
    },
    {
      title: '题材',
      dataIndex: 'genre',
      key: 'genre',
    },
    {
      title: '概念',
      dataIndex: 'concept',
      key: 'concept',
      ellipsis: true,
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      render: (confidence: number) => (
        <Progress
          percent={Math.round(confidence * 100)}
          size="small"
          status={confidence >= 0.7 ? 'success' : 'normal'}
        />
      ),
      sorter: (a: RadarRecommendation, b: RadarRecommendation) => a.confidence - b.confidence,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: RadarRecommendation) => (
        <Button
          type="link"
          icon={<BookOutlined />}
          onClick={() => navigate('/books')}
        >
          创建书籍
        </Button>
      ),
    },
  ];

  const expandedRowRender = (record: RadarRecommendation) => (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 16 }}>
        <Text strong>推荐理由：</Text>
        <Paragraph style={{ margin: 0 }}>{record.reasoning}</Paragraph>
      </div>
      {record.benchmarkTitles && record.benchmarkTitles.length > 0 && (
        <div>
          <Text strong>标杆作品：</Text>
          <div>
            {record.benchmarkTitles.map((title, index) => (
              <Tag key={index} style={{ marginBottom: 4 }}>{title}</Tag>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const historyColumns = [
    {
      title: '文件名',
      dataIndex: 'fileName',
      key: 'fileName',
      render: (fileName: string) => <FileTextOutlined />,
    },
    {
      title: '扫描时间',
      dataIndex: 'scannedAt',
      key: 'scannedAt',
      render: (scannedAt: string) => new Date(scannedAt).toLocaleString('zh-CN'),
    },
    {
      title: '推荐数量',
      dataIndex: 'recommendationCount',
      key: 'recommendationCount',
      render: (count: number) => <Tag color="blue">{count} 条</Tag>,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: RadarHistoryItem) => (
        <Button
          type="link"
          onClick={() => handleViewRecord(record)}
          loading={recordLoading && selectedRecord?.fileName === record.fileName}
        >
          查看
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button icon={<LeftOutlined />} onClick={() => navigate('/')} size="large" />
          <div>
            <h1 style={{ margin: 0 }}><RadarChartOutlined /> 市场雷达</h1>
            <p style={{ margin: '8px 0 0 0' }}>扫描市场趋势，获取写作灵感</p>
          </div>
        </div>
        <Space>
          <Button
            icon={<HistoryOutlined />}
            onClick={() => setHistoryModalVisible(true)}
            loading={historyLoading}
          >
            历史记录 ({history.length})
          </Button>
          <Button
            type="primary"
            icon={<SyncOutlined spin={loading} />}
            onClick={handleScan}
            loading={loading}
            size="large"
          >
            开始扫描
          </Button>
        </Space>
      </div>

      {loading && (
        <Card>
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>
              <Text>正在扫描市场数据...</Text>
            </div>
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">这可能需要几分钟时间</Text>
            </div>
          </div>
        </Card>
      )}

      {!loading && !result && (
        <Card>
          <Empty
            description="点击上方按钮开始市场扫描"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Text type="secondary">
              扫描将分析番茄小说、起点中文网等平台的热门作品，为您推荐写作方向
            </Text>
          </Empty>
        </Card>
      )}

      {result && (
        <>
          <Card style={{ marginBottom: 16 }}>
            <Title level={4}><FireOutlined /> 市场概览</Title>
            <Paragraph>{result.marketSummary}</Paragraph>
            {result.savedTo && (
              <Text type="secondary">报告已保存至: {result.savedTo}</Text>
            )}
          </Card>

          <Card title="推荐题材">
            <Table
              columns={columns}
              dataSource={result.recommendations}
              rowKey={(record, index) => `${record.platform}-${record.genre}-${index}`}
              expandable={{
                expandedRowRender,
                rowExpandable: () => true,
              }}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </>
      )}

      <Card title="扫描说明" style={{ marginTop: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>扫描范围：</Text>
            <Text>番茄小说、起点中文网等主流网文平台</Text>
          </div>
          <div>
            <Text strong>分析内容：</Text>
            <Text>热门题材、市场趋势、读者偏好</Text>
          </div>
          <div>
            <Text strong>输出结果：</Text>
            <Text>推荐题材、置信度评分、标杆作品</Text>
          </div>
          <Divider />
          <Text type="secondary">
            注意：市场扫描需要消耗 LLM API 调用，请确保已配置有效的 API Key
          </Text>
        </Space>
      </Card>

      <Modal
        title={<><HistoryOutlined /> 历史扫描记录</>}
        open={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        footer={null}
        width={700}
      >
        {historyLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : history.length === 0 ? (
          <Empty description="暂无历史记录" />
        ) : (
          <Table
            columns={historyColumns}
            dataSource={history}
            rowKey="fileName"
            pagination={{ pageSize: 5 }}
          />
        )}
      </Modal>
    </div>
  );
};

export default Radar;