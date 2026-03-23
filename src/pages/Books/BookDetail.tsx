import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Space,
  Descriptions,
  Progress,
  Tabs,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Spin,
  Popconfirm,
  Dropdown,
  Tooltip,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  ExportOutlined,
  BarChartOutlined,
  FileTextOutlined,
  AuditOutlined,
  SyncOutlined,
  LeftOutlined,
  MoreOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { BookConfig, ChapterMeta } from '../../types/inkos';
import TruthFilesPanel from '../../components/TruthFiles/TruthFilesPanel';

const { Option } = Select;
const { TabPane } = Tabs;

const ChapterActions: React.FC<{ record: ChapterMeta; onView: () => void; onAudit: () => void; auditing: boolean; currentAuditChapter: number | null }> = ({ record, onView, onAudit, auditing, currentAuditChapter }) => {
  return (
    <Dropdown
      menu={{
        items: [
          {
            key: 'view',
            label: '查看',
            onClick: onView,
          },
          {
            key: 'audit',
            label: '审计',
            onClick: onAudit,
            disabled: auditing && currentAuditChapter !== record.number,
          },
        ],
      }}
      trigger={['click']}
      getPopupContainer={(trigger) => trigger.parentElement as HTMLElement}
    >
      <span>
        <Button type="text" size="small" icon={<MoreOutlined />} />
      </span>
    </Dropdown>
  );
};

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [book, setBook] = useState<BookConfig | null>(null);
  const [chapters, setChapters] = useState<ChapterMeta[]>([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewChapterTitle, setViewChapterTitle] = useState('');
  const [viewChapterContent, setViewChapterContent] = useState('');
  const [editingChapter, setEditingChapter] = useState(false);
  const [editingContent, setEditingContent] = useState('');
  const [savingChapter, setSavingChapter] = useState(false);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [currentChapterNum, setCurrentChapterNum] = useState<number>(0);
  const [rewriteModalVisible, setRewriteModalVisible] = useState(false);
  const [rewriteChapter, setRewriteChapter] = useState<number>(1);
  const [form] = Form.useForm();

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    setLoading(true);
    try {
      const result = await api.getBook(id!);
      if (result.success) {
        setBook(result.data.book);
        setChapters(result.data.chapters || []);
      } else {
        message.error(result.error || '获取书籍信息失败');
      }
    } catch (error) {
      console.error('Failed to fetch book:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewChapter = async (record: ChapterMeta) => {
    setViewChapterTitle(record.title || `第${record.number}章`);
    setCurrentChapterNum(record.number);
    setEditingChapter(false);
    setChapterLoading(true);
    setViewModalVisible(true);
    try {
      const result = await api.getChapter(id!, record.number);
      if (result.success) {
        setViewChapterContent(result.data.content || '暂无内容');
        setEditingContent(result.data.content || '暂无内容');
      } else {
        setViewChapterContent(result.error || '获取章节内容失败');
        setEditingContent(result.error || '获取章节内容失败');
      }
    } catch (error: any) {
      setViewChapterContent(error.message || '获取章节内容失败');
      setEditingContent(error.message || '获取章节内容失败');
    } finally {
      setChapterLoading(false);
    }
  };

  const handleSaveChapter = async () => {
    setSavingChapter(true);
    try {
      const result = await api.saveChapter(id!, currentChapterNum, editingContent);
      if (result.success) {
        message.success('保存成功');
        setViewChapterContent(editingContent);
        setEditingChapter(false);
      } else {
        message.error(result.error || '保存失败');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSavingChapter(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingContent(viewChapterContent);
    setEditingChapter(false);
  };

  const handleUpdate = async (values: any) => {
    try {
      const result = await api.updateBook(id!, {
        chapterWords: values.chapterWordCount,
        targetChapters: values.targetChapters,
        status: values.status,
      });

      if (result.success) {
        message.success('更新成功');
        setEditModalVisible(false);
        fetchBook();
      } else {
        message.error(result.error || '更新失败');
      }
    } catch (error: any) {
      message.error(error.message || '更新失败');
    }
  };

  const [auditing, setAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<{ passed: boolean; issues: any[] } | null>(null);
  const [auditModalVisible, setAuditModalVisible] = useState(false);
  const [currentAuditChapter, setCurrentAuditChapter] = useState<number | null>(null);

  const handleAudit = async (chapter: number) => {
    setAuditing(true);
    setAuditResult(null);
    setCurrentAuditChapter(chapter);
    setAuditModalVisible(true);
    try {
      const result = await api.auditChapter(id!, chapter);
      if (result.success) {
        setAuditResult(result.data);
      } else {
        setAuditResult({ passed: false, issues: [{ severity: 'critical', category: 'error', description: result.error || '审计失败' }] });
      }
    } catch (error: any) {
      setAuditResult({ passed: false, issues: [{ severity: 'critical', category: 'error', description: error.message || '审计失败' }] });
    } finally {
      setAuditing(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'green',
      paused: 'orange',
      completed: 'blue',
      outlining: 'purple',
      drafted: 'cyan',
      'ready-for-review': 'gold',
      approved: 'green',
      rejected: 'red',
      'audit-failed': 'magenta',
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      active: '写作中',
      paused: '已暂停',
      completed: '已完成',
      outlining: '大纲阶段',
      drafted: '草稿',
      drafting: '写作中',
      'card-generated': '卡片生成',
      'ready-for-review': '待审核',
      approved: '已通过',
      rejected: '已拒绝',
      'audit-failed': '审核失败',
      published: '已发布',
    };
    return texts[status] || status;
  };

  const chapterColumns = [
    {
      title: '章节',
      dataIndex: 'number',
      key: 'number',
      width: 80,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: ChapterMeta) => (
        <Button type="link" onClick={() => handleViewChapter(record)}>
          {title || `第${record.number}章`}
        </Button>
      ),
    },
    {
      title: '字数',
      dataIndex: 'wordCount',
      key: 'wordCount',
      render: (count: number) => count?.toLocaleString() || 0,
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
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => date ? new Date(date).toLocaleString('zh-CN') : '-',
    },
    {
      title: '',
      key: 'actions',
      width: 50,
      render: (_: any, record: ChapterMeta) => (
        <ChapterActions
          record={record}
          onView={() => handleViewChapter(record)}
          onAudit={() => handleAudit(record.number)}
          auditing={auditing}
          currentAuditChapter={currentAuditChapter}
        />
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

  if (!book) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          书籍不存在或已被删除
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button icon={<LeftOutlined />} onClick={() => navigate('/books')} size="large" />
          <div>
            <h1 style={{ margin: 0 }}>{book.title}</h1>
            <Space style={{ marginTop: 8 }}>
              <Tag color={getStatusColor(book.status)}>{getStatusText(book.status)}</Tag>
              <Tag>{book.genre}</Tag>
              <Tag>{book.platform}</Tag>
            </Space>
          </div>
        </div>
        <Space>
          <Tooltip title="刷新">
            <Button icon={<SyncOutlined />} onClick={() => fetchBook()} />
          </Tooltip>
          <Button icon={<EditOutlined />} onClick={() => {
            form.setFieldsValue(book);
            setEditModalVisible(true);
          }}>
            编辑
          </Button>
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/books/${id}/write`)}>
            写作
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Row gutter={16}>
              <Col xs={24} sm={12} md={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 600 }}>{chapters.length}</div>
                  <div style={{ color: '#999' }}>已完成章节</div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 600 }}>{book.targetChapters}</div>
                  <div style={{ color: '#999' }}>目标章节</div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 600 }}>{book.chapterWordCount}</div>
                  <div style={{ color: '#999' }}>每章字数</div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ textAlign: 'center' }}>
                  <Progress
                    type="circle"
                    percent={Math.round((chapters.length / book.targetChapters) * 100) || 0}
                    format={(percent) => `${percent}%`}
                  />
                </div>
              </Col>
            </Row>
          </Card>
        </Col>

        <Col span={24}>
          <Card>
            <Tabs defaultActiveKey="chapters">
              <TabPane tab="章节列表" key="chapters">
                <Table
                  columns={chapterColumns}
                  dataSource={chapters}
                  rowKey="number"
                  pagination={{ pageSize: 20 }}
                  size="small"
                />
              </TabPane>
              <TabPane tab="快捷操作" key="actions">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Card size="small" title="写作控制">
                    <Space wrap>
                      <Button type="primary" onClick={() => navigate(`/books/${id}/write`)}>
                        写下一章
                      </Button>
                      <Button onClick={() => navigate(`/books/${id}/write`)}>
                        连续写作
                      </Button>
                      <Button danger onClick={() => setRewriteModalVisible(true)}>重写</Button>
                    </Space>
                  </Card>
                  <Card size="small" title="导出">
                    <Space wrap>
                      <Button icon={<ExportOutlined />} onClick={() => navigate(`/books/${id}/export`)}>
                        导出书籍
                      </Button>
                    </Space>
                  </Card>
                  <Card size="small" title="分析">
                    <Space wrap>
                      <Button icon={<BarChartOutlined />} onClick={() => navigate(`/books/${id}/analytics`)}>
                        数据统计
                      </Button>
                      <Button icon={<AuditOutlined />} onClick={() => navigate(`/books/${id}/detect`)}>
                        AIGC 检测
                      </Button>
                      <Button icon={<FileTextOutlined />} onClick={() => navigate(`/books/${id}/style`)}>
                        风格分析
                      </Button>
                    </Space>
                  </Card>
                  <TruthFilesPanel bookId={id!} />
                </Space>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>

      <Modal
        title="编辑书籍"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdate}
        >
          <Form.Item name="chapterWordCount" label="每章字数">
            <InputNumber min={1000} max={10000} step={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="targetChapters" label="目标章节数">
            <InputNumber min={1} max={2000} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Option value="outlining">大纲阶段</Option>
              <Option value="active">写作中</Option>
              <Option value="paused">已暂停</Option>
              <Option value="completed">已完成</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">保存</Button>
              <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={viewChapterTitle}
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={
          editingChapter ? [
            <Button key="cancel" onClick={handleCancelEdit}>
              取消编辑
            </Button>,
            <Button key="save" type="primary" loading={savingChapter} onClick={handleSaveChapter}>
              保存
            </Button>,
          ] : [
            <Button key="edit" onClick={() => setEditingChapter(true)}>
              编辑
            </Button>,
            <Button key="close" onClick={() => setViewModalVisible(false)}>
              关闭
            </Button>,
          ]
        }
        width={900}
        style={{ top: 20 }}
        styles={{ body: { height: 'calc(100vh - 200px)', overflow: 'auto', padding: '16px' } }}
      >
        {chapterLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : editingChapter ? (
          <Input.TextArea
            value={editingContent}
            onChange={(e) => setEditingContent(e.target.value)}
            style={{
              width: '100%',
              height: '100%',
              minHeight: '500px',
              fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif',
              whiteSpace: 'pre-wrap',
            }}
          />
        ) : (
          <pre style={{
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            margin: 0,
            padding: '8px',
            lineHeight: 1.8,
            fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif',
          }}>
            {viewChapterContent}
          </pre>
        )}
      </Modal>

      <Modal
        title={`审计结果${currentAuditChapter ? ` - 第${currentAuditChapter}章` : ''}`}
        open={auditModalVisible}
        onCancel={() => setAuditModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setAuditModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {auditing ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
            <p>正在审计第 {currentAuditChapter} 章...</p>
          </div>
        ) : auditResult ? (
          <div>
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontWeight: 600 }}>审计状态：</span>
              <Tag color={auditResult.passed ? 'green' : 'red'}>
                {auditResult.passed ? '通过' : '未通过'}
              </Tag>
            </div>
            {auditResult.issues.length > 0 ? (
              <div>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>问题列表：</div>
                {auditResult.issues.map((issue: any, index: number) => (
                  <Card key={index} size="small" style={{ marginBottom: 8 }}>
                    <Space>
                      <Tag color={issue.severity === 'critical' ? 'red' : issue.severity === 'warning' ? 'orange' : 'blue'}>
                        {issue.severity}
                      </Tag>
                      <Tag>{issue.category}</Tag>
                    </Space>
                    <div style={{ marginTop: 8 }}>{issue.description}</div>
                    {issue.suggestion && (
                      <div style={{ marginTop: 4, color: '#52c41a' }}>建议：{issue.suggestion}</div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <div>未发现问题</div>
            )}
          </div>
        ) : (
          <div>暂无审计结果</div>
        )}
      </Modal>

      <Modal
        title="重写章节"
        open={rewriteModalVisible}
        onCancel={() => setRewriteModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setRewriteModalVisible(false)}>
            取消
          </Button>,
          <Button
            key="confirm"
            type="primary"
            danger
            onClick={async () => {
              const result = await api.rewriteChapter(id!, rewriteChapter, { force: true });
              if (result.success) {
                message.success('重写任务已提交');
                setRewriteModalVisible(false);
                fetchBook();
              } else {
                message.error(result.error || '重写失败');
              }
            }}
          >
            确定重写
          </Button>,
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <p style={{ color: '#ff4d4f' }}>警告：重写会删除第 {rewriteChapter} 章及之后所有章节，请谨慎操作！</p>
        </div>
        <Form layout="vertical">
          <Form.Item label="选择要重写的章节">
            <InputNumber
              min={1}
              max={chapters.length || 1}
              value={rewriteChapter}
              onChange={(value) => setRewriteChapter(value || 1)}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BookDetail;
