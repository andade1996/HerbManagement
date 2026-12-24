import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { App, Button, Card, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../../api';
import { isLoggedIn, saveSession } from '../../utils/auth';
import '../../styles/admin.css';

interface LoginForm {
  username: string;
  password: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  if (isLoggedIn()) return <Navigate to="/dashboard" replace />;

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleFinish = async (values: LoginForm) => {
    setLoading(true);
    try {
      const { token, user } = await login(values);
      saveSession(token, user);
      message.success(`欢迎回来，${user.name}`);
      navigate(from, { replace: true });
    } catch (error) {
      message.error((error as Error).message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card" variant="borderless">
        <div className="login-brand">
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt="logo"
            width={44}
            height={44}
          />
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              药材管理系统
            </Typography.Title>
            <Typography.Text type="secondary">药材库存 · 取用 · 价值统计</Typography.Text>
          </div>
        </div>

        <Form<LoginForm>
          layout="vertical"
          size="large"
          initialValues={{ username: 'admin', password: 'admin123' }}
          onFinish={handleFinish}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="admin" autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="admin123"
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            登 录
          </Button>
        </Form>

        <Typography.Paragraph type="secondary" className="login-hint">
          演示账号：admin / admin123（数据保存在当前浏览器本地）
        </Typography.Paragraph>
      </Card>
    </div>
  );
}
