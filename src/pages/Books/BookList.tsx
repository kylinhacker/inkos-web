import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Table,
  Tag,
  Space,
  Tooltip,
  Empty,
  Spin,
  message,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  ExportOutlined,
  DeleteOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  FileTextOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';
import type { BookConfig } from '../../types/inkos';

const { Option } = Select;
const { Search } = Input;

const BookList: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState<BookConfig[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<BookConfig[]>([]);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [modalVisible, setModalVisible] = useState(false);
  const [creating, setCreating] = useState(false);
  const [genres, setGenres] = useState<string[]>([]);
  const [genresLoading, setGenresLoading] = useState(false);
  const [briefPath, setBriefPath] = useState('');
  const [briefContent, setBriefContent] = useState('');
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBooks();
    fetchGenres();
  }, []);

  useEffect(() => {
    setFilteredBooks(books);
  }, [books]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const result = await api.getBooks();
      if (result.success) {
        setBooks(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGenres = async () => {
    setGenresLoading(true);
    try {
      const result = await api.getGenres();
      if (result.success) {
        setGenres(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch genres:', error);
    } finally {
      setGenresLoading(false);
    }
  };

  const handlePreviewBrief = async () => {
    if (!briefPath.trim()) {
      message.error('请输入设定文档路径');
      return;
    }

    setPreviewLoading(true);
    setPreviewModalVisible(true);

    try {
      const result = await api.readFile(briefPath.trim());
      if (result.success) {
        setBriefContent(result.data.content);
      } else {
        setBriefContent('无法读取文件内容: ' + (result.error || '未知错误'));
      }
    } catch (error: any) {
      setBriefContent('无法读取文件内容: ' + (error.message || '未知错误'));
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCreate = async (values: any) => {
    if (!briefPath.trim()) {
      message.error('请输入设定文档路径');
      return;
    }

    setCreating(true);
    try {
      const result = await api.createBook({
        title: values.title,
        genre: values.genre,
        platform: values.platform,
        chapterWords: values.chapterWords,
        targetChapters: values.targetChapters,
        brief: briefPath.trim(),
      });

      if (result.success) {
        message.success('书籍创建成功');
        setModalVisible(false);
        form.resetFields();
        setBriefPath('');
        setBriefContent('');
        fetchBooks();
      } else {
        message.error(result.error || '创建失败');
      }
    } catch (error: any) {
      message.error(error.message || '创建失败');
    } finally {
      setCreating(false);
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
    form.resetFields();
    setBriefPath('');
    setBriefContent('');
  };

  const handleSearch = (value: string) => {
    const filtered = books.filter(
      book =>
        book.title.toLowerCase().includes(value.toLowerCase()) ||
        book.genre.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredBooks(filtered);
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
      title: '平台',
      dataIndex: 'platform',
      key: 'platform',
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
      title: '目标章节',
      dataIndex: 'targetChapters',
      key: 'targetChapters',
    },
    {
      title: '每章字数',
      dataIndex: 'chapterWordCount',
      key: 'chapterWordCount',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: BookConfig) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/books/${record.id}`)}>
            详情
          </Button>
          <Button type="link" size="small" onClick={() => navigate(`/books/${record.id}/write`)}>
            写作
          </Button>
          <Button type="link" size="small" onClick={() => navigate(`/books/${record.id}/export`)}>
            导出
          </Button>
        </Space>
      ),
    },
  ];

  const renderCard = (book: BookConfig) => (
    <Col xs={24} sm={12} md={8} lg={6} key={book.id}>
      <Card
        hoverable
        onClick={() => navigate(`/books/${book.id}`)}
        actions={[
          <Tooltip title="写作" key="write">
            <EditOutlined onClick={(e) => {
              e.stopPropagation();
              navigate(`/books/${book.id}/write`);
            }} />
          </Tooltip>,
          <Tooltip title="导出" key="export">
            <ExportOutlined onClick={(e) => {
              e.stopPropagation();
              navigate(`/books/${book.id}/export`);
            }} />
          </Tooltip>,
          <Tooltip title="删除">
            <Popconfirm
              key="delete"
              title="确定要删除这本书吗？"
              description="删除后无法恢复，所有章节和配置都将被删除。"
              onConfirm={async () => {
                try {
                  const result = await api.deleteBook(book.id);
                  if (result.success) {
                    message.success('删除成功');
                    fetchBooks();
                  } else {
                    message.error(result.error || '删除失败');
                  }
                } catch (error: any) {
                  message.error(error.message || '删除失败');
                }
              }}
            >
              <DeleteOutlined />
            </Popconfirm>
          </Tooltip>,
        ]}
      >
        <Card.Meta
          title={book.title}
          description={
            <div>
              <div style={{ marginBottom: 8 }}>
                <Tag>{book.genre}</Tag>
                <Tag color={getStatusColor(book.status)}>{getStatusText(book.status)}</Tag>
              </div>
              <div style={{ fontSize: 12, color: '#999' }}>
                目标: {book.targetChapters} 章 | 每章 {book.chapterWordCount} 字
              </div>
            </div>
          }
        />
      </Card>
    </Col>
  );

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
        <div>
          <h1>书籍管理</h1>
          <p>管理所有小说项目</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
          创建书籍
        </Button>
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Search
            placeholder="搜索书籍"
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
          <Space>
            <Button
              type={viewMode === 'card' ? 'primary' : 'default'}
              icon={<AppstoreOutlined />}
              onClick={() => setViewMode('card')}
            />
            <Button
              type={viewMode === 'list' ? 'primary' : 'default'}
              icon={<UnorderedListOutlined />}
              onClick={() => setViewMode('list')}
            />
          </Space>
        </div>

        {filteredBooks.length === 0 ? (
          <Empty description="暂无书籍" />
        ) : viewMode === 'card' ? (
          <Row gutter={[16, 16]}>
            {filteredBooks.map(renderCard)}
          </Row>
        ) : (
          <Table
            columns={columns}
            dataSource={filteredBooks}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      <Modal
        title="创建书籍"
        open={modalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{
            genre: genres.length > 0 ? genres[0] : 'xuanhuan',
            platform: 'tomato',
            chapterWords: 3000,
            targetChapters: 200,
          }}
        >
          <Form.Item
            name="title"
            label="书名"
            rules={[{ required: true, message: '请输入书名' }]}
          >
            <Input placeholder="输入书名" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="genre"
                label="题材"
                rules={[{ required: true }]}
              >
                <Select loading={genresLoading}>
                  {genres.length > 0 ? (
                    genres.map(genre => (
                      <Option key={genre} value={genre}>{genre}</Option>
                    ))
                  ) : (
                    <Option value="xuanhuan">玄幻</Option>
                  )}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="platform"
                label="平台"
                rules={[{ required: true }]}
              >
                <Select>
                  <Option value="tomato">番茄小说</Option>
                  <Option value="qidian">起点中文网</Option>
                  <Option value="custom">自定义</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="chapterWords"
                label="每章字数"
                rules={[{ required: true }]}
              >
                <InputNumber min={1000} max={10000} step={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="targetChapters"
                label="目标章节数"
                rules={[{ required: true }]}
              >
                <InputNumber min={1} max={2000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            label="设定文档路径"
            required
            extra="输入设定文档的完整路径，支持 .md, .txt 等格式"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Input
                placeholder="例如: D:\documents\设定.md"
                value={briefPath}
                onChange={(e) => setBriefPath(e.target.value)}
                suffix={
                  <Button
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={handlePreviewBrief}
                    disabled={!briefPath.trim()}
                    size="small"
                  >
                    预览
                  </Button>
                }
              />
            </Space>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={creating}
                disabled={!briefPath.trim()}
              >
                创建
              </Button>
              <Button onClick={handleModalClose}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="设定文档预览"
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
        style={{ top: 20 }}
        styles={{ body: { maxHeight: 'calc(100vh - 200px)', overflow: 'auto' } }}
      >
        {previewLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : (
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.8, fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif' }}>
            {briefContent}
          </pre>
        )}
      </Modal>
    </div>
  );
};

export default BookList;