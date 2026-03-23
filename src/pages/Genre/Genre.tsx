import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  message,
  Spin,
  Modal,
  Form,
  Input,
  Select,
  Tabs,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  ReloadOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { api } from '../../api/inkos';

interface GenreItem {
  name: string;
  stdout?: string;
}

const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

const Genre: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState<string[]>([]);
  const [allGenres, setAllGenres] = useState<string[]>([]);
  const [builtInGenres, setBuiltInGenres] = useState<string[]>([]);
  const [rawStdout, setRawStdout] = useState<string>('');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [genreContent, setGenreContent] = useState<string>('');
  const [detailLoading, setDetailLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('all');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchGenres();
  }, []);

  const fetchGenres = async () => {
    setLoading(true);
    try {
      const result = await api.getGenres();
      if (result.success) {
        const genreList = result.data || [];
        setAllGenres(genreList);
        setGenres(genreList);
        setRawStdout(result.stdout || '');
        const lines = (result.stdout || '').split('\n');
        const builtIn = genreList.filter((g: string) => {
          for (const line of lines) {
            if (line.includes(g) && line.includes('[builtin]')) return true;
          }
          return false;
        });
        setBuiltInGenres(builtIn);
      } else {
        message.error(result.error || '获取题材列表失败');
      }
    } catch (error: any) {
      message.error(error.message || '获取题材列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (genreId: string) => {
    setSelectedGenre(genreId);
    setDetailModalVisible(true);
    setDetailLoading(true);
    setIsEditing(false);
    try {
      const result = await api.getGenre(genreId);
      if (result.success) {
        setGenreContent(result.data?.content || '');
        setEditContent(result.data?.content || '');
      } else {
        setGenreContent('');
        setEditContent('');
        message.error(result.error || '获取题材详情失败');
      }
    } catch (error: any) {
      setGenreContent('');
      setEditContent('');
      message.error(error.message || '获取题材详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateGenre = async (values: { name: string; from?: string }) => {
    setCreateLoading(true);
    try {
      const result = await api.createGenre(values);
      if (result.success) {
        message.success('题材创建成功');
        setCreateModalVisible(false);
        createForm.resetFields();
        fetchGenres();
      } else {
        message.error(result.error || '创建失败');
      }
    } catch (error: any) {
      message.error(error.message || '创建失败');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedGenre) return;
    setSaving(true);
    try {
      const result = await api.saveGenre(selectedGenre, editContent);
      if (result.success) {
        message.success('保存成功');
        setGenreContent(editContent);
        setIsEditing(false);
      } else {
        message.error(result.error || '保存失败');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(genreContent);
    setIsEditing(false);
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (key === 'all') {
      setGenres(allGenres);
    } else if (key === 'builtin') {
      setGenres(builtInGenres);
    } else if (key === 'project') {
      setGenres(allGenres.filter((g) => !builtInGenres.includes(g)));
    }
  };

  const getGenreType = (genreName: string, stdout: string): 'builtin' | 'project' => {
    const lines = stdout.split('\n');
    for (const line of lines) {
      if (line.includes(genreName)) {
        if (line.includes('[project]')) return 'project';
        if (line.includes('[builtin]')) return 'builtin';
      }
    }
    return 'project';
  };

  const columns: Array<{
    title: string;
    dataIndex?: string;
    key: string;
    render?: (text: string, record: GenreItem) => React.ReactNode;
  }> = [
    {
      title: '题材ID',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => text,
    },
    {
      title: '类型',
      key: 'type',
      render: (_: string, record: GenreItem) => {
        const type = getGenreType(record.name, rawStdout);
        if (type === 'project') return <span style={{ color: '#52c41a' }}>项目</span>;
        return <span style={{ color: '#1890ff' }}>内置</span>;
      },
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: string, record: GenreItem) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record.name)}
        >
          查看详情
        </Button>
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
      <div className="page-header">
        <h1>题材管理</h1>
        <p>管理内置题材和项目题材</p>
      </div>

      <Card>
        <Tabs activeKey={activeTab} onChange={handleTabChange}>
          <TabPane tab={`全部 (${allGenres.length})`} key="all" />
          <TabPane tab={`内置 (${builtInGenres.length})`} key="builtin" />
          <TabPane tab={`项目 (${allGenres.length - builtInGenres.length})`} key="project" />
        </Tabs>

        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#999' }}>
            {activeTab === 'all' && '显示所有可用题材'}
            {activeTab === 'builtin' && 'InkOS 内置题材'}
            {activeTab === 'project' && '项目内自建题材'}
          </span>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchGenres}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalVisible(true)}>
              创建题材
            </Button>
          </Space>
        </div>

        {genres.length === 0 ? (
          <Empty description="暂无题材" />
        ) : (
          <Table<GenreItem>
            columns={columns}
            dataSource={genres.map((g) => ({ name: g }))}
            pagination={{ pageSize: 10 }}
            size="middle"
            rowKey="name"
          />
        )}
      </Card>

      <Modal
        title={isEditing ? `编辑题材 - ${selectedGenre}` : `题材详情 - ${selectedGenre}`}
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setSelectedGenre(null);
          setGenreContent('');
          setEditContent('');
          setIsEditing(false);
        }}
        width={900}
        footer={
          isEditing ? (
            <Space>
              <Button onClick={handleCancelEdit} icon={<CloseOutlined />}>
                取消
              </Button>
              <Button type="primary" onClick={handleSaveEdit} loading={saving} icon={<SaveOutlined />}>
                保存
              </Button>
            </Space>
          ) : (
            <Space>
              <Button onClick={() => setDetailModalVisible(false)}>关闭</Button>
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => setIsEditing(true)}
                disabled={getGenreType(selectedGenre || '', rawStdout) === 'builtin'}
              >
                编辑
              </Button>
            </Space>
          )
        }
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : isEditing ? (
          <TextArea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={20}
            style={{ fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif', fontSize: 12 }}
          />
        ) : (
          <div>
            <div style={{ marginBottom: 8, color: '#999', fontSize: 12 }}>
              项目题材可直接编辑，内置题材仅可查看
            </div>
            <pre
              style={{
                maxHeight: 500,
                overflow: 'auto',
                background: '#f5f5f5',
                padding: 16,
                borderRadius: 4,
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif',
              }}
            >
              {genreContent || '暂无内容'}
            </pre>
          </div>
        )}
      </Modal>

      <Modal
        title="创建题材"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          createForm.resetFields();
        }}
        footer={null}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateGenre}
        >
          <Form.Item
            name="name"
            label="题材名称"
            rules={[{ required: true, message: '请输入题材名称' }]}
          >
            <Input placeholder="输入新题材名称，如：my-genre" />
          </Form.Item>
          <Form.Item
            name="from"
            label="基于题材"
            extra="可选，选择一个现有题材作为基础"
          >
            <Select placeholder="选择基础题材（可选）" allowClear>
              {allGenres.map((g) => (
                <Option key={g} value={g}>
                  {g}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={createLoading}>
                创建
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Genre;