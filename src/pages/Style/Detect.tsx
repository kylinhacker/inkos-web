import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Space,
  Statistic,
  Progress,
  message,
  Spin,
  Empty,
  InputNumber,
  Typography,
} from 'antd';
import {
  ScanOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  BarChartOutlined,
  WarningOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { DetectionResult, DetectionStats } from '../../types/inkos';

const { Text, Title } = Typography;

const Detect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detectingAll, setDetectingAll] = useState(false);
  const [stats, setStats] = useState<DetectionStats | null>(null);
  const [results, setResults] = useState<DetectionResult[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchStats();
    }
  }, [id]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const result = await api.getDetectStats(id!);
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch detection stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDetect = async () => {
    if (!selectedChapter) {
      message.error('请选择要检测的章节');
      return;
    }

    setDetecting(true);
    try {
      const result = await api.detectChapter(id!, selectedChapter);
      if (result.success) {
        setResults([result.data]);
        message.success('检测完成');
      } else {
        message.error(result.error || '检测失败');
      }
    } catch (error: any) {
      message.error(error.message || '检测失败');
    } finally {
      setDetecting(false);
    }
  };

  const handleDetectAll = async () => {
    setDetectingAll(true);
    try {
      const result = await api.detectAll(id!);
      if (result.success) {
        setResults(result.data);
        message.success('全部检测完成');
        fetchStats();
      } else {
        message.error(result.error || '检测失败');
      }
    } catch (error: any) {
      message.error(error.message || '检测失败');
    } finally {
      setDetectingAll(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score <= 0.3) return '#52c41a';
    if (score <= 0.6) return '#faad14';
    return '#ff4d4f';
  };

  const getScoreStatus = (score: number) => {
    if (score <= 0.3) return 'success';
    if (score <= 0.6) return 'normal';
    return 'exception';
  };

  const columns = [
    {
      title: '章节',
      dataIndex: 'chapterNumber',
      key: 'chapterNumber',
    },
    {
      title: '检测分数',
      dataIndex: ['detection', 'score'],
      key: 'score',
      render: (score: number) => (
        <Progress
          percent={Math.round((1 - score) * 100)}
          size="small"
          status={getScoreStatus(score)}
          format={() => score.toFixed(2)}
        />
      ),
      sorter: (a: DetectionResult, b: DetectionResult) => 
        a.detection.score - b.detection.score,
    },
    {
      title: '检测提供商',
      dataIndex: ['detection', 'provider'],
      key: 'provider',
    },
    {
      title: '状态',
      dataIndex: 'passed',
      key: 'passed',
      render: (passed: boolean) => (
        passed ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>通过</Tag>
        ) : (
          <Tag color="error" icon={<CloseCircleOutlined />}>未通过</Tag>
        )
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button icon={<LeftOutlined />} onClick={() => navigate(`/books/${id}`)} size="large" />
          <div>
            <h1 style={{ margin: 0 }}><ScanOutlined /> AIGC 检测</h1>
            <p style={{ margin: '8px 0 0 0' }}>检测章节内容的 AI 生成特征</p>
          </div>
        </div>
        <Button onClick={fetchStats}>刷新统计</Button>
      </div>

      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="总检测次数"
                value={stats.totalDetections}
                prefix={<ScanOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="总重写次数"
                value={stats.totalRewrites}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="平均原始分数"
                value={stats.avgOriginalScore?.toFixed(2)}
                valueStyle={{ color: getScoreColor(stats.avgOriginalScore) }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="通过率"
                value={stats.passRate}
                suffix="%"
                valueStyle={{ color: stats.passRate >= 80 ? '#3f8600' : '#cf1322' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card title="检测操作" style={{ marginBottom: 16 }}>
        <Space wrap>
          <InputNumber
            min={1}
            placeholder="章节号"
            value={selectedChapter}
            onChange={(v) => setSelectedChapter(v)}
          />
          <Button
            type="primary"
            icon={<ScanOutlined />}
            onClick={handleDetect}
            loading={detecting}
          >
            检测选中章节
          </Button>
          <Button
            icon={<ScanOutlined />}
            onClick={handleDetectAll}
            loading={detectingAll}
          >
            检测全部章节
          </Button>
        </Space>
      </Card>

      {results.length > 0 && (
        <Card title="检测结果">
          <Table
            columns={columns}
            dataSource={results}
            rowKey="chapterNumber"
            pagination={{ pageSize: 20 }}
          />
        </Card>
      )}

      {stats?.chapterBreakdown && stats.chapterBreakdown.length > 0 && (
        <Card title="章节检测详情" style={{ marginTop: 16 }}>
          <Table
            columns={[
              {
                title: '章节',
                dataIndex: 'chapterNumber',
                key: 'chapterNumber',
              },
              {
                title: '原始分数',
                dataIndex: 'originalScore',
                key: 'originalScore',
                render: (score: number) => (
                  <Progress
                    percent={Math.round((1 - score) * 100)}
                    size="small"
                    status={getScoreStatus(score)}
                    format={() => score.toFixed(2)}
                  />
                ),
              },
              {
                title: '最终分数',
                dataIndex: 'finalScore',
                key: 'finalScore',
                render: (score: number) => (
                  <Progress
                    percent={Math.round((1 - score) * 100)}
                    size="small"
                    status={getScoreStatus(score)}
                    format={() => score.toFixed(2)}
                  />
                ),
              },
              {
                title: '重写次数',
                dataIndex: 'rewriteAttempts',
                key: 'rewriteAttempts',
              },
            ]}
            dataSource={stats.chapterBreakdown}
            rowKey="chapterNumber"
            pagination={{ pageSize: 20 }}
            size="small"
          />
        </Card>
      )}

      <Card title="检测说明" style={{ marginTop: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>什么是 AIGC 检测？</Text>
            <br />
            <Text type="secondary">
              AIGC 检测用于分析文本是否具有 AI 生成的特征，分数越低表示越像真人写作
            </Text>
          </div>
          <div>
            <Text strong>分数解读：</Text>
            <br />
            <Text type="secondary">
              <Tag color="success">0.0 - 0.3</Tag> 低风险，接近真人写作风格
              <br />
              <Tag color="warning">0.3 - 0.6</Tag> 中等风险，建议优化
              <br />
              <Tag color="error">0.6 - 1.0</Tag> 高风险，强烈建议重写
            </Text>
          </div>
          <div>
            <Text strong>注意事项：</Text>
            <br />
            <Text type="secondary">
              检测结果仅供参考，实际发布时请遵循平台规则
            </Text>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default Detect;
