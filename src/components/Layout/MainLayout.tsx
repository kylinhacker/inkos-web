import React, { useState, useEffect } from 'react';
import { Layout, Menu, Dropdown, Button, Space, Tooltip, message, Modal, Input, Badge, List, Avatar } from 'antd';
import {
  BookOutlined,
  EditOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  RadarChartOutlined,
  BarChartOutlined,
  HomeOutlined,
  PlusOutlined,
  FolderOutlined,
  ApiOutlined,
  ClusterOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../api/inkos';
import { storage } from '../../utils/storage';
import type { ProjectStatus } from '../../types/inkos';
import { useNotification } from '../Notification/NotificationContext';

const { Header, Sider, Content } = Layout;

const parseMarkdown = (text: string): string => {
  let html = text
    .replace(/^### (.*$)/gim, '<h3 style="margin:16px 0 8px;font-size:16px;font-weight:600;font-family:Microsoft YaHei,微软雅黑,sans-serif;">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 style="margin:20px 0 10px;font-size:18px;font-weight:600;font-family:Microsoft YaHei,微软雅黑,sans-serif;">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 style="margin:20px 0 12px;font-size:20px;font-weight:600;font-family:Microsoft YaHei,微软雅黑,sans-serif;">$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:#f5f5f5;padding:2px 6px;border-radius:4px;font-family:Consolas,monospace;">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#1890ff;">$1</a>')
    .replace(/^- (.*$)/gim, '<li style="margin:4px 0;">$1</li>')
    .replace(/^(\d+)\. (.*$)/gim, '<li style="margin:4px 0;list-style-type:decimal;">$2</li>')
    .replace(/\n\n/g, '</p><p style="margin:8px 0;font-family:Microsoft YaHei,微软雅黑,sans-serif;">')
    .replace(/\n/g, '<br/>');
  html = `<p style="margin:8px 0;font-family:Microsoft YaHei,微软雅黑,sans-serif;">${html}</p>`;
  html = html.replace(/<p style="margin:8px 0;font-family:Microsoft YaHei,微软雅黑,sans-serif;"><(h[1-3]|ul|ol|li)/g, '<$1');
  html = html.replace(/<\/(h[1-3]|li)><br\/>/g, '</$1>');
  return html;
};

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [switchModalVisible, setSwitchModalVisible] = useState(false);
  const [targetPath, setTargetPath] = useState('');
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [readmeContent, setReadmeContent] = useState('');
  const [readmeLoading, setReadmeLoading] = useState(false);
  const { messages } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchProjectStatus();
  }, []);

  const fetchReadme = async () => {
    setHelpModalVisible(true);
    if (readmeContent) return;
    setReadmeLoading(true);
    try {
      const response = await fetch('https://raw.githubusercontent.com/Narcooo/inkos/master/README.md');
      const text = await response.text();
      setReadmeContent(text);
    } catch (error) {
      setReadmeContent('加载失败，请检查网络连接或稍后重试。');
    } finally {
      setReadmeLoading(false);
    }
  };

  const fetchProjectStatus = async () => {
    try {
      const result = await api.getStatus();
      if (result.success) {
        setProjectStatus(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch project status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchProject = async () => {
    if (!targetPath) {
      message.error('请输入项目路径');
      return;
    }

    try {
      const result = await api.setWorkDir(targetPath);
      if (result.success) {
        storage.setProjectPath(targetPath);
        message.success('项目切换成功');
        setSwitchModalVisible(false);
        setTargetPath('');
        fetchProjectStatus();
      } else {
        message.error(result.error || '切换项目失败');
      }
    } catch (error: any) {
      message.error(error.message || '切换项目失败');
    }
  };

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: '/books',
      icon: <BookOutlined />,
      label: '书籍管理',
    },
    {
      key: '/review',
      icon: <CheckCircleOutlined />,
      label: '审核管理',
    },
    {
      key: '/radar',
      icon: <RadarChartOutlined />,
      label: '市场雷达',
    },
    {
      key: '/genre',
      icon: <ClusterOutlined />,
      label: '题材管理',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '配置管理',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const projectMenu = (
    <Menu
      items={[
        {
          key: 'init',
          icon: <PlusOutlined />,
          label: '新建项目',
          onClick: () => navigate('/init'),
        },
        {
          key: 'switch',
          icon: <FolderOutlined />,
          label: '切换项目',
          onClick: () => setSwitchModalVisible(true),
        },
      ]}
    />
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        style={{
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <EditOutlined style={{ fontSize: 24, color: '#1890ff' }} />
          {!collapsed && (
            <span style={{ marginLeft: 8, fontSize: 18, fontWeight: 600 }}>InkOS</span>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}
        >
          <Space>
            <Tooltip title={projectStatus?.projectPath || '未选择项目'}>
              <Dropdown overlay={projectMenu} trigger={['click']}>
                <Button type="text">
                  <Space>
                    <FolderOutlined />
                    {projectStatus?.projectName || '未选择项目'}
                  </Space>
                </Button>
              </Dropdown>
            </Tooltip>
          </Space>
          <Space>
            <Dropdown
              open={notificationVisible}
              onOpenChange={setNotificationVisible}
              dropdownRender={() => (
                <div style={{
                  background: '#fff',
                  borderRadius: 8,
                  boxShadow: '0 6px 16px rgba(0,0,0,0.14)',
                  width: 320,
                  maxHeight: 400,
                  overflow: 'auto',
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontWeight: 600 }}>
                    通知消息
                  </div>
                  {messages.length === 0 ? (
                    <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>
                      暂无通知
                    </div>
                  ) : (
                    <List
                      dataSource={messages}
                      renderItem={(item) => (
                        <List.Item style={{ padding: '12px 16px', cursor: 'pointer' }}
                          onClick={() => setNotificationVisible(false)}>
                          <List.Item.Meta
                            avatar={
                              <Avatar style={{
                                backgroundColor: item.type === 'success' ? '#52c41a' : item.type === 'error' ? '#ff4d4f' : '#1890ff',
                                verticalAlign: 'middle',
                              }} icon={
                                item.type === 'success' ? <CheckCircleOutlined /> : item.type === 'error' ? <ClusterOutlined /> : <BellOutlined />
                              } />
                            }
                            title={item.title}
                            description={<span style={{ fontSize: 12, color: '#999' }}>{item.message}</span>}
                          />
                        </List.Item>
                      )}
                    />
                  )}
                </div>
              )}
              trigger={['click']}
            >
              <Badge count={messages.length} size="small" offset={[-2, 2]}>
                <Button type="text" icon={<BellOutlined />} />
              </Badge>
            </Dropdown>
            <Tooltip title="检查环境">
              <Button
                type="text"
                icon={<ApiOutlined />}
                onClick={async () => {
                  try {
                    const result = await api.doctor();
                    if (result.success) {
                      message.success('环境检查通过');
                    }
                  } catch (error) {
                    message.error('环境检查失败');
                  }
                }}
              />
            </Tooltip>
            <Tooltip title="帮助">
              <Button
                type="text"
                icon={<QuestionCircleOutlined />}
                onClick={fetchReadme}
              />
            </Tooltip>
          </Space>
        </Header>
        <Content
          style={{
            margin: 0,
            minHeight: 280,
            background: '#f0f2f5',
          }}
        >
          {children}
        </Content>
      </Layout>

      <Modal
        title="切换项目"
        open={switchModalVisible}
        onOk={handleSwitchProject}
        onCancel={() => {
          setSwitchModalVisible(false);
          setTargetPath('');
        }}
        okText="确定"
        cancelText="取消"
      >
        <Input
          placeholder="输入项目路径，如：D:\\projects\\my-novel"
          value={targetPath}
          onChange={(e) => setTargetPath(e.target.value)}
          addonAfter={<FolderOutlined />}
          onPressEnter={handleSwitchProject}
        />
        <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
          当前项目路径：{projectStatus?.projectPath || '无'}
        </div>
      </Modal>

      <Modal
        title="帮助"
        open={helpModalVisible}
        onCancel={() => setHelpModalVisible(false)}
        footer={null}
        width={800}
      >
        {readmeLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <LoadingOutlined style={{ fontSize: 24 }} />
            <div style={{ marginTop: 8 }}>加载中...</div>
          </div>
        ) : (
          <>
            <div
              style={{
                maxHeight: 500,
                overflow: 'auto',
                lineHeight: 1.6,
                padding: 8,
              }}
              dangerouslySetInnerHTML={{ __html: parseMarkdown(readmeContent) }}
            />
            <div style={{ borderTop: '1px solid #f0f0f0', padding: '12px 8px', textAlign: 'center' }}>
              <div style={{ marginBottom: 8, color: '#666', fontSize: 13 }}>项目地址</div>
              <a href="https://github.com/Narcooo/inkos" target="_blank" rel="noopener noreferrer" style={{ color: '#1890ff', fontSize: 13, marginRight: 16 }}>
                inkos
              </a>
              <a href="https://github.com/kylinhacker/inkos-web" target="_blank" rel="noopener noreferrer" style={{ color: '#1890ff', fontSize: 13 }}>
                inkos-web
              </a>
            </div>
          </>
        )}
      </Modal>
    </Layout>
  );
};

export default MainLayout;
