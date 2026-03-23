import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Button, Table, Tag, Space, Progress, Tooltip, Empty, Spin } from 'antd';
import {
  BookOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  EditOutlined,
  RadarChartOutlined,
  PlusOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { ProjectStatus, BookConfig } from '../../types/inkos';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus | null>(null);
  const [books, setBooks] = useState<BookConfig[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statusResult, booksResult] = await Promise.all([
        api.getStatus(),
        api.getBooks(),
      ]);

      if (statusResult.success) {
        setProjectStatus(statusResult.data);
      }
      if (booksResult.success) {
        setBooks(booksResult.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'green',
      paused: 'orange',
      completed: 'blue',
      outlining: 'purple',
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      active: '写作中',
      paused: '已暂停',
      completed: '已完成',
      outlining: '大纲阶段',
    };
    return texts[status] || status;
  };

  const recentBooks = books
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const columns = [
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: BookConfig) => (
        <a onClick={() => navigate(`/books/${record.id}`)}>{text}</a>
      ),
    },
    {
      title: '题材',
      dataIndex: 'genre',
      key: 'genre',
      render: (genre: string) => <Tag>{genre}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: '进度',
      key: 'progress',
      render: (_: any, record: BookConfig) => {
        const progress = record.targetChapters > 0 
          ? Math.round((record.chapterWordCount / record.targetChapters) * 100)
          : 0;
        return (
          <Progress 
            percent={Math.min(progress, 100)} 
            size="small" 
            status={progress >= 100 ? 'success' : 'active'}
          />
        );
      },
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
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
      <div className="page-header">
        <h1>控制台</h1>
        <p>InkOS 小说写作管理系统</p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="书籍总数"
              value={projectStatus?.books?.length || books.length || 0}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="章节总数"
              value={projectStatus?.totalChapters || 0}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="总字数"
              value={projectStatus?.totalWords || 0}
              prefix={<EditOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="待审核"
              value={projectStatus?.pendingReviews || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: projectStatus?.pendingReviews ? '#cf1322' : '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>快捷操作</h3>
        </div>
        <Space wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/books')}>
            创建书籍
          </Button>
          <Button icon={<EditOutlined />} onClick={() => navigate('/review')}>
            审核列表
          </Button>
          <Button icon={<RadarChartOutlined />} onClick={() => navigate('/radar')}>
            市场扫描
          </Button>
          <Button icon={<SyncOutlined />} onClick={fetchData}>
            刷新数据
          </Button>
        </Space>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>最近书籍</h3>
          <Button type="link" onClick={() => navigate('/books')}>
            查看全部
          </Button>
        </div>
        {recentBooks.length > 0 ? (
          <Table
            columns={columns}
            dataSource={recentBooks}
            rowKey="id"
            pagination={false}
            size="small"
          />
        ) : (
          <Empty description="暂无书籍，点击上方按钮创建" />
        )}
      </Card>

      {projectStatus?.projectPath && (
        <Card style={{ marginTop: 16 }}>
          <h3 style={{ margin: 0, marginBottom: 16 }}>项目信息</h3>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Statistic title="项目名称" value={projectStatus.projectName || '未命名项目'} />
            </Col>
            <Col span={12}>
              <Tooltip title={projectStatus.projectPath}>
                <Statistic 
                  title="项目路径" 
                  value={projectStatus.projectPath.length > 30 
                    ? '...' + projectStatus.projectPath.slice(-30) 
                    : projectStatus.projectPath} 
                />
              </Tooltip>
            </Col>
          </Row>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
