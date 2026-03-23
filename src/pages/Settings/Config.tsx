import React, { useEffect, useState } from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  Select,
  Button,
  Space,
  message,
  Spin,
  Table,
  Divider,
  Alert,
  InputNumber,
} from 'antd';
import {
  SaveOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ApiOutlined,
  SettingOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { api } from '../../api/inkos';

const { Option } = Select;
const { TabPane } = Tabs;
const { Password } = Input;

interface ModelConfigItem {
  agent: string;
  model: string;
  provider?: string;
  baseUrl?: string;
}

interface ProjectEnvConfig {
  INKOS_LLM_PROVIDER?: string;
  INKOS_LLM_BASE_URL?: string;
  INKOS_LLM_API_KEY?: string;
  INKOS_LLM_MODEL?: string;
  INKOS_LLM_TEMPERATURE?: string;
  INKOS_LLM_MAX_TOKENS?: string;
  INKOS_LLM_THINKING_BUDGET?: string;
}

const Config: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<any>({});
  const [globalConfig, setGlobalConfig] = useState<any>({});
  const [modelConfigs, setModelConfigs] = useState<ModelConfigItem[]>([]);
  const [doctorResult, setDoctorResult] = useState<any>(null);
  const [projectEnvConfig, setProjectEnvConfig] = useState<ProjectEnvConfig>({});
  const [globalForm] = Form.useForm();
  const [projectForm] = Form.useForm();
  const [modelForm] = Form.useForm();

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const [globalResult, modelsResult, envResult] = await Promise.all([
        api.getGlobalConfig(),
        api.getModels(),
        api.getProjectEnv(),
      ]);

      if (globalResult.success) {
        setGlobalConfig(globalResult.data);
        globalForm.setFieldsValue(globalResult.data?.llm || {});
      }
      if (modelsResult.success) {
        const data = modelsResult.data as any;
        if (Array.isArray(data)) {
          setModelConfigs(data);
        } else if (typeof data === 'object' && data !== null && data.overrides) {
          const overrides = data.overrides;
          const configs: ModelConfigItem[] = Object.entries(overrides).map(([agent, cfg]: [string, any]) => ({
            agent,
            model: cfg.model || '',
            provider: cfg.provider,
            baseUrl: cfg.baseUrl,
          }));
          setModelConfigs(configs);
        } else if (typeof data === 'object' && data !== null) {
          const configs: ModelConfigItem[] = Object.entries(data).map(([agent, cfg]: [string, any]) => ({
            agent,
            model: cfg.model || cfg || '',
            provider: cfg.provider,
            baseUrl: cfg.baseUrl,
          }));
          setModelConfigs(configs);
        } else {
          setModelConfigs([]);
        }
      }
      if (envResult.success) {
        setProjectEnvConfig(envResult.data || {});
        projectForm.setFieldsValue({
          provider: envResult.data.INKOS_LLM_PROVIDER,
          baseUrl: envResult.data.INKOS_LLM_BASE_URL,
          apiKey: envResult.data.INKOS_LLM_API_KEY,
          model: envResult.data.INKOS_LLM_MODEL,
          temperature: envResult.data.INKOS_LLM_TEMPERATURE ? parseFloat(envResult.data.INKOS_LLM_TEMPERATURE) : undefined,
          maxTokens: envResult.data.INKOS_LLM_MAX_TOKENS ? parseInt(envResult.data.INKOS_LLM_MAX_TOKENS) : undefined,
          thinkingBudget: envResult.data.INKOS_LLM_THINKING_BUDGET ? parseInt(envResult.data.INKOS_LLM_THINKING_BUDGET) : undefined,
        });
      }
    } catch (error) {
      console.error('Failed to fetch configs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGlobalConfig = async (values: any) => {
    setSaving(true);
    try {
      const result = await api.setGlobalConfig({
        provider: values.provider,
        baseUrl: values.baseUrl,
        apiKey: values.apiKey,
        model: values.model,
      });

      if (result.success) {
        message.success('全局配置保存成功');
        fetchConfigs();
      } else {
        message.error(result.error || '保存失败');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProjectConfig = async (values: any) => {
    setSaving(true);
    try {
      const envVars: Record<string, string> = {};
      
      if (values.provider) {
        envVars.INKOS_LLM_PROVIDER = values.provider;
      }
      if (values.baseUrl) {
        envVars.INKOS_LLM_BASE_URL = values.baseUrl;
      }
      if (values.apiKey) {
        envVars.INKOS_LLM_API_KEY = values.apiKey;
      }
      if (values.model) {
        envVars.INKOS_LLM_MODEL = values.model;
      }
      if (values.temperature !== undefined && values.temperature !== null && values.temperature !== '') {
        envVars.INKOS_LLM_TEMPERATURE = String(values.temperature);
      }
      if (values.maxTokens !== undefined && values.maxTokens !== null && values.maxTokens !== '') {
        envVars.INKOS_LLM_MAX_TOKENS = String(values.maxTokens);
      }
      if (values.thinkingBudget !== undefined && values.thinkingBudget !== null && values.thinkingBudget !== '') {
        envVars.INKOS_LLM_THINKING_BUDGET = String(values.thinkingBudget);
      }
      
      const result = await api.setProjectEnv(envVars);

      if (result.success) {
        message.success('项目配置保存成功');
        fetchConfigs();
      } else {
        message.error(result.error || '保存失败');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSetModel = async (values: any) => {
    setSaving(true);
    try {
      const result = await api.setModel({
        agent: values.agent,
        model: values.model,
        provider: values.provider,
        baseUrl: values.baseUrl,
        apiKeyEnv: values.apiKeyEnv,
      });

      if (result.success) {
        message.success('模型配置保存成功');
        modelForm.resetFields();
        fetchConfigs();
      } else {
        message.error(result.error || '保存失败');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveModel = async (agent: string) => {
    try {
      const result = await api.removeModel(agent);
      if (result.success) {
        message.success('模型配置已移除');
        fetchConfigs();
      } else {
        message.error(result.error || '移除失败');
      }
    } catch (error: any) {
      message.error(error.message || '移除失败');
    }
  };

  const handleDoctor = async () => {
    try {
      const result = await api.doctor();
      setDoctorResult(result);
    } catch (error: any) {
      message.error(error.message || '检查失败');
    }
  };

  const modelColumns = [
    {
      title: 'Agent',
      dataIndex: 'agent',
      key: 'agent',
    },
    {
      title: '模型',
      dataIndex: 'model',
      key: 'model',
    },
    {
      title: 'Provider',
      dataIndex: 'provider',
      key: 'provider',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: ModelConfigItem) => (
        <Button
          type="link"
          danger
          onClick={() => handleRemoveModel(record.agent)}
        >
          移除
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
        <h1>配置管理</h1>
        <p>管理 LLM 配置和系统设置</p>
      </div>

      <Tabs defaultActiveKey="project">
        <TabPane tab="项目配置" key="project">
          <Card>
            <Alert
              message="项目 LLM 配置说明"
              description="配置当前项目的大语言模型 API，这些配置将保存到项目目录下的 .env 文件中。"
              type="info"
              showIcon
              style={{ marginBottom: 24 }}
            />
            <Form
              form={projectForm}
              layout="vertical"
              onFinish={handleSaveProjectConfig}
              style={{ maxWidth: 600 }}
            >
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
                <InputNumber min={0} max={1} step={0.1} style={{ width: '100%' }} placeholder="0.7" />
              </Form.Item>
              <Form.Item
                name="maxTokens"
                label="Max Tokens"
                extra="最大输出 token 数量，默认 8192"
              >
                <InputNumber min={1} max={100000} style={{ width: '100%' }} placeholder="8192" />
              </Form.Item>
              <Form.Item
                name="thinkingBudget"
                label="Thinking Budget"
                extra="Anthropic 扩展思考预算（仅 Anthropic 模型有效），默认 0"
              >
                <InputNumber min={0} max={100000} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
                  保存配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>

        <TabPane tab="全局配置" key="global">
          <Card>
            <Form
              form={globalForm}
              layout="vertical"
              onFinish={handleSaveGlobalConfig}
              style={{ maxWidth: 600 }}
            >
              <Form.Item name="provider" label="Provider">
                <Select placeholder="选择 LLM 提供商" allowClear>
                  <Option value="openai">OpenAI</Option>
                  <Option value="anthropic">Anthropic</Option>
                  <Option value="custom">自定义</Option>
                </Select>
              </Form.Item>
              <Form.Item name="baseUrl" label="Base URL">
                <Input placeholder="https://api.openai.com/v1" />
              </Form.Item>
              <Form.Item name="apiKey" label="API Key">
                <Password placeholder="输入 API Key" />
              </Form.Item>
              <Form.Item name="model" label="默认模型">
                <Input placeholder="gpt-4o" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
                  保存配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>

        <TabPane tab="Agent 模型" key="models">
          <Card>
            <Alert
              message="Agent 模型覆盖"
              description="为不同的 Agent 指定不同的模型，例如让 writer 使用 gpt-4o，auditor 使用 claude-sonnet。"
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Form
              form={modelForm}
              layout="inline"
              onFinish={handleSetModel}
              style={{ marginBottom: 16 }}
            >
              <Form.Item name="agent" rules={[{ required: true }]}>
                <Select placeholder="选择 Agent" style={{ width: 150 }}>
                  <Option value="writer">Writer</Option>
                  <Option value="auditor">Auditor</Option>
                  <Option value="architect">Architect</Option>
                  <Option value="reviser">Reviser</Option>
                </Select>
              </Form.Item>
              <Form.Item name="model" rules={[{ required: true }]}>
                <Input placeholder="模型名称" style={{ width: 150 }} />
              </Form.Item>
              <Form.Item name="baseUrl">
                <Input placeholder="Base URL" style={{ width: 180 }} />
              </Form.Item>
              <Form.Item name="provider">
                <Select placeholder="Provider" style={{ width: 120 }} allowClear>
                  <Option value="openai">OpenAI</Option>
                  <Option value="anthropic">Anthropic</Option>
                  <Option value="custom">自定义</Option>
                </Select>
              </Form.Item>
              <Form.Item name="apiKeyEnv">
                <Input placeholder="API Key 环境变量名" style={{ width: 150 }} />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={saving}>
                  添加
                </Button>
              </Form.Item>
            </Form>
            <Table
              columns={modelColumns}
              dataSource={modelConfigs}
              rowKey="agent"
              pagination={false}
              size="small"
            />
          </Card>
        </TabPane>

        <TabPane tab="环境检查" key="doctor">
          <Card>
            <Button icon={<CheckCircleOutlined />} onClick={handleDoctor} style={{ marginBottom: 16 }}>
              运行环境检查
            </Button>
            {doctorResult && (
              <div className="log-output">
                <pre>{doctorResult.stdout || doctorResult.data || '检查完成'}</pre>
              </div>
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Config;
