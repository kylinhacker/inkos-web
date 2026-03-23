import React, { useEffect, useState } from 'react';
import {
  Tree,
  Card,
  Button,
  Modal,
  Input,
  message,
  Spin,
  Tooltip,
} from 'antd';
import {
  FileTextOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { api } from '../../api/inkos';

interface TruthFile {
  name: string;
  path: string;
  size: number;
  mtime: string;
}

interface TreeDataNode {
  key: string;
  title: React.ReactNode;
  icon?: React.ReactNode;
  children?: TreeDataNode[];
}

const fileDescriptions: Record<string, string> = {
  current_state: '世界状态：角色位置、关系网络、已知信息、情感弧线',
  particle_ledger: '资源账本：物品、金钱、物资数量及衰减追踪',
  pending_hooks: '未闭合伏笔：铺垫、对读者的承诺、未解决冲突',
  chapter_summaries: '各章摘要：出场人物、关键事件、状态变化、伏笔动态',
  subplot_board: '支线进度板：A/B/C 线状态、停滞检测',
  emotional_arcs: '情感弧线：按角色追踪情绪变化和成长',
  character_matrix: '角色交互矩阵：相遇记录、信息边界',
};

const TruthFilesPanel: React.FC<{ bookId: string }> = ({ bookId }) => {
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<TruthFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingContent, setEditingContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);

  const fetchTruthFiles = async () => {
    setLoading(true);
    try {
      const result = await api.getTruthFiles(bookId);
      if (result.success) {
        setFiles(result.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch truth files:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTruthFiles();
  }, [bookId]);

  const handleViewFile = async (fileName: string) => {
    setSelectedFile(fileName);
    setFileLoading(true);
    setViewModalVisible(true);
    setIsEditing(false);
    try {
      const result = await api.getTruthFile(bookId, fileName);
      if (result.success) {
        setEditingContent(result.data?.content || '');
        setOriginalContent(result.data?.content || '');
      } else {
        message.error(result.error || '读取文件失败');
        setEditingContent('');
        setOriginalContent('');
      }
    } catch (error: any) {
      message.error(error.message || '读取文件失败');
      setEditingContent('');
      setOriginalContent('');
    } finally {
      setFileLoading(false);
    }
  };

  const handleSaveFile = async () => {
    if (!selectedFile) return;
    setSaving(true);
    try {
      const result = await api.saveTruthFile(bookId, selectedFile, editingContent);
      if (result.success) {
        message.success('保存成功');
        setOriginalContent(editingContent);
        setIsEditing(false);
        fetchTruthFiles();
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
    setEditingContent(originalContent);
    setIsEditing(false);
  };

  const getFileDescription = (fileName: string): string => {
    const baseName = fileName.replace('.md', '');
    return fileDescriptions[baseName] || baseName;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getTreeData = (): TreeDataNode[] => {
    return [
      {
        key: 'story',
        title: (
          <span style={{ fontWeight: 600 }}>
            story (长期记忆文件目录)
          </span>
        ),
        icon: <FileTextOutlined />,
        children: files.map((file) => ({
          key: file.name,
          title: (
            <span onClick={() => handleViewFile(file.name)} style={{ cursor: 'pointer' }}>
              {file.name.replace('.md', '')}
              <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>
                ({formatFileSize(file.size)})
              </span>
              <div style={{ fontSize: 11, color: '#888', marginTop: 2, marginLeft: 20 }}>
                {getFileDescription(file.name)}
              </div>
            </span>
          ),
          icon: <FileTextOutlined />,
        })),
      },
    ];
  };

  return (
    <div>
      <Card
        size="small"
        title={
          <span>
            <FileTextOutlined style={{ marginRight: 8 }} />
            长期记忆文件
          </span>
        }
        extra={
          <Tooltip title="刷新">
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={fetchTruthFiles}
              loading={loading}
            />
          </Tooltip>
        }
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 20 }}>
            <Spin />
          </div>
        ) : files.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
            暂无可用的长期记忆文件
          </div>
        ) : (
          <Tree
            showIcon
            defaultExpandAll
            treeData={getTreeData()}
          />
        )}
      </Card>

      <Modal
        title={selectedFile ? `${selectedFile.replace('.md', '')} - ${getFileDescription(selectedFile)}` : '文件查看'}
        open={viewModalVisible}
        onCancel={() => {
          setViewModalVisible(false);
          setIsEditing(false);
          setEditingContent(originalContent);
        }}
        width={900}
        style={{ top: 20 }}
        styles={{ body: { height: 'calc(100vh - 200px)', overflow: 'auto', padding: '16px' } }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ color: '#666', fontSize: 12 }}>
              {selectedFile && getFileDescription(selectedFile)}
            </div>
            <div>
              {isEditing ? (
                <>
                  <Button
                    icon={<CloseOutlined />}
                    onClick={handleCancelEdit}
                    style={{ marginRight: 8 }}
                  >
                    取消编辑
                  </Button>
                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    loading={saving}
                    onClick={handleSaveFile}
                  >
                    保存
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="primary"
                    icon={<EditOutlined />}
                    onClick={() => setIsEditing(true)}
                  >
                    编辑
                  </Button>
                  <Button
                    onClick={() => {
                      setViewModalVisible(false);
                      setIsEditing(false);
                    }}
                    style={{ marginLeft: 8 }}
                  >
                    关闭
                  </Button>
                </>
              )}
            </div>
          </div>
        }
      >
        {fileLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
            <p style={{ marginTop: 16, color: '#666' }}>正在加载文件...</p>
          </div>
        ) : isEditing ? (
          <Input.TextArea
            value={editingContent}
            onChange={(e) => setEditingContent(e.target.value)}
            style={{
              width: '100%',
              height: '100%',
              minHeight: '500px',
              fontFamily: '"Microsoft YaHei", "微软雅黑", Consolas, monospace',
              whiteSpace: 'pre-wrap',
              fontSize: 14,
              lineHeight: 1.8,
            }}
            placeholder="请输入文件内容..."
          />
        ) : (
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              margin: 0,
              padding: '8px',
              lineHeight: 1.8,
              fontFamily: '"Microsoft YaHei", "微软雅黑", Consolas, monospace',
              fontSize: 14,
              minHeight: '500px',
              backgroundColor: '#fafafa',
              borderRadius: 4,
            }}
          >
            {editingContent || '暂无内容'}
          </pre>
        )}
      </Modal>
    </div>
  );
};

export default TruthFilesPanel;