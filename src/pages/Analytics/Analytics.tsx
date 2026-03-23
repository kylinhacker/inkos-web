import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Spin,
  message,
  Empty,
  Select,
  Button,
} from 'antd';
import {
  BarChartOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { AnalyticsData } from '../../types/inkos';

const { Option } = Select;

const Analytics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    if (id) {
      fetchAnalytics();
    }
  }, [id]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const result = await api.getAnalytics(id!);
      if (result.success) {
        setData(result.data);
      } else {
        message.error(result.error || '获取数据失败');
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card>
        <Empty description="暂无数据" />
      </Card>
    );
  }

  const chapterWordCountOption = {
    title: {
      text: '章节字数分布',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: data.tokenStats?.recentTrend?.map((t) => `第${t.chapter}章`) || [],
    },
    yAxis: {
      type: 'value',
      name: '字数',
    },
    series: [
      {
        data: data.tokenStats?.recentTrend?.map((t) => t.totalTokens) || [],
        type: 'bar',
        itemStyle: {
          color: '#1890ff',
        },
      },
    ],
  };

  const statusDistributionOption = {
    title: {
      text: '章节状态分布',
      left: 'center',
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: Object.entries(data.statusDistribution || {}).map(([name, value]) => ({
          name,
          value,
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  const issueCategoryOption = {
    title: {
      text: '问题分类统计',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: data.topIssueCategories?.map((c) => c.category) || [],
    },
    yAxis: {
      type: 'value',
      name: '数量',
    },
    series: [
      {
        data: data.topIssueCategories?.map((c) => c.count) || [],
        type: 'bar',
        itemStyle: {
          color: '#ff4d4f',
        },
      },
    ],
  };

  const tokenTrendOption = {
    title: {
      text: 'Token 消耗趋势',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: data.tokenStats?.recentTrend?.map((t) => `第${t.chapter}章`) || [],
    },
    yAxis: {
      type: 'value',
      name: 'Token',
    },
    series: [
      {
        data: data.tokenStats?.recentTrend?.map((t) => t.totalTokens) || [],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#52c41a',
        },
        areaStyle: {
          color: 'rgba(82, 196, 26, 0.2)',
        },
      },
    ],
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button icon={<LeftOutlined />} onClick={() => navigate(`/books/${id}`)} size="large" />
          <div>
            <h1 style={{ margin: 0 }}>数据分析</h1>
            <p style={{ margin: '8px 0 0 0' }}>书籍统计和数据分析</p>
          </div>
        </div>
        <Button onClick={fetchAnalytics}>刷新数据</Button>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总章节数"
              value={data.totalChapters}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总字数"
              value={data.totalWords}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="平均每章字数"
              value={Math.round(data.avgWordsPerChapter)}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="审核通过率"
              value={data.auditPassRate}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: data.auditPassRate >= 80 ? '#3f8600' : '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {data.tokenStats && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="总 Prompt Tokens"
                value={data.tokenStats.totalPromptTokens}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="总 Completion Tokens"
                value={data.tokenStats.totalCompletionTokens}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="总 Tokens"
                value={data.tokenStats.totalTokens}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="平均每章 Tokens"
                value={Math.round(data.tokenStats.avgTokensPerChapter)}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={statusDistributionOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactECharts option={issueCategoryOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      {data.tokenStats?.recentTrend && data.tokenStats.recentTrend.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card>
              <ReactECharts option={tokenTrendOption} style={{ height: 300 }} />
            </Card>
          </Col>
        </Row>
      )}

      {data.chaptersWithMostIssues && data.chaptersWithMostIssues.length > 0 && (
        <Card title="问题最多的章节" style={{ marginTop: 16 }}>
          <Row gutter={[16, 16]}>
            {data.chaptersWithMostIssues.slice(0, 5).map((item) => (
              <Col xs={24} sm={12} md={8} lg={4} key={item.chapter}>
                <Card size="small">
                  <Statistic
                    title={`第 ${item.chapter} 章`}
                    value={item.issueCount}
                    suffix="个问题"
                    valueStyle={{ color: '#cf1322' }}
                    prefix={<WarningOutlined />}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  );
};

export default Analytics;
