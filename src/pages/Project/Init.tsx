import React, { useState } from 'react';
import { Card, Form, Input, Button, Select, message, Space, Alert } from 'antd';
import { FolderOpenOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/inkos';

const { Option } = Select;

const Init: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [projectPath, setProjectPath] = useState('');
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const handleInit = async (values: any) => {
    setLoading(true);
    try {
      const result = await api.initProject({
        name: values.name,
        path: values.path,
        createExample: values.createExample,
        llmConfig: {
          provider: values.provider,
          baseUrl: values.baseUrl,
          apiKey: values.apiKey,
          model: values.model,
          temperature: values.temperature,
          maxTokens: values.maxTokens,
          thinkingBudget: values.thinkingBudget,
        },
      });

      if (result.success) {
        setProjectPath(result.data?.path || values.path || '当前目录');
        message.success('项目初始化成功');
        setTimeout(() => {
          navigate('/books');
        }, 1000);
      } else {
        message.error(result.error || '初始化失败');
      }
    } catch (error: any) {
      message.error(error.message || '初始化失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>项目初始化</h1>
        <p>创建或初始化一个 InkOS 小说写作项目</p>
      </div>

      <Card>
        <Alert
          message="LLM 配置说明"
          description="配置大语言模型 API，用于小说写作。这些配置将保存到项目目录下的 .env 文件中。"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
        
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }}>
          <Form.Item
            name="name"
            label="项目名称"
            rules={[{ required: false }]}
            extra="可选，留空则在当前目录初始化"
          >
            <Input placeholder="输入项目名称（可选）" />
          </Form.Item>
          <Form.Item
            name="path"
            label="项目路径"
            extra="可选，留空则使用当前工作目录"
          >
            <Input 
              placeholder="输入项目路径（可选）" 
              addonAfter={<FolderOpenOutlined />}
            />
          </Form.Item>
          <Form.Item
            name="createExample"
            label="创建示例书籍"
            initialValue={false}
          >
            <Select>
              <Option value={false}>否</Option>
              <Option value={true}>是</Option>
            </Select>
          </Form.Item>

          <Form.Item style={{ marginTop: 32, marginBottom: 16 }}>
            <Space>
              <span style={{ fontSize: 16, fontWeight: 600 }}>LLM 配置</span>
            </Space>
          </Form.Item>

          <Form.Item
            name="provider"
            label="Provider"
          >
            <Select placeholder="选择 LLM 提供商" allowClear>
              <Option value="openai">OpenAI</Option>
              <Option value="anthropic">Anthropic</Option>
              <Option value="custom">自定义（兼容 OpenAI 接口）</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="baseUrl"
            label="Base URL"
            extra="API 基础地址，如 https://api.openai.com/v1"
          >
            <Input placeholder="输入 API Base URL" />
          </Form.Item>
          <Form.Item
            name="apiKey"
            label="API Key"
          >
            <Input.Password placeholder="输入 API Key" />
          </Form.Item>
          <Form.Item
            name="model"
            label="Model"
            extra="默认使用的模型，如 gpt-4o、claude-sonnet-4-20250514"
          >
            <Input placeholder="输入模型名称" />
          </Form.Item>
          <Form.Item
            name="temperature"
            label="Temperature"
            extra="温度参数，控制生成内容的随机性（0-1 之间），默认 0.7"
          >
            <Input type="number" step="0.1" min="0" max="1" placeholder="0.7" />
          </Form.Item>
          <Form.Item
            name="maxTokens"
            label="Max Tokens"
            extra="最大输出 token 数量，默认 8192"
          >
            <Input type="number" placeholder="8192" />
          </Form.Item>
          <Form.Item
            name="thinkingBudget"
            label="Thinking Budget"
            extra="Anthropic 扩展思考预算（仅 Anthropic 模型有效），默认 0"
          >
            <Input type="number" placeholder="0" />
          </Form.Item>
        </Form>

        <div style={{ marginTop: 24 }}>
          <Space>
            <Button 
              type="primary" 
              onClick={() => form.validateFields().then(values => handleInit(values))}
              loading={loading}
            >
              初始化项目
            </Button>
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default Init;
