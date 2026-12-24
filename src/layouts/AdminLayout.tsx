import {
  DashboardOutlined,
  FileExcelOutlined,
  LogoutOutlined,
  MedicineBoxOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { ProLayout } from '@ant-design/pro-components';
import { App, Dropdown } from 'antd';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logout as logoutApi } from '../api';
import { clearSession, getCurrentUser } from '../utils/auth';

const menuRoute = {
  path: '/',
  routes: [
    { path: '/dashboard', name: '工作台', icon: <DashboardOutlined /> },
    { path: '/quotation', name: '报价单', icon: <FileExcelOutlined /> },
    { path: '/medicines', name: '药材管理', icon: <MedicineBoxOutlined /> },
  ],
};

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const user = getCurrentUser();

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // 退出登录失败也照样清本地登录态
    }
    clearSession();
    message.success('已退出登录');
    navigate('/login', { replace: true });
  };

  return (
    <ProLayout
      title="药材管理系统"
      logo={`${import.meta.env.BASE_URL}favicon.svg`}
      layout="side"
      fixSiderbar
      fixedHeader
      siderWidth={216}
      route={menuRoute}
      location={{ pathname: location.pathname }}
      menuItemRender={(item, dom) =>
        item.path ? <Link to={item.path}>{dom}</Link> : dom
      }
      avatarProps={{
        icon: <UserOutlined />,
        size: 'small',
        title: user?.name ?? '未登录',
        render: (_props, dom) => (
          <Dropdown
            menu={{
              items: [
                {
                  key: 'user',
                  disabled: true,
                  label: `${user?.name ?? ''}（${user?.username ?? ''}）`,
                },
                { type: 'divider' },
                {
                  key: 'logout',
                  icon: <LogoutOutlined />,
                  label: '退出登录',
                  onClick: handleLogout,
                },
              ],
            }}
          >
            {dom}
          </Dropdown>
        ),
      }}
    >
      <Outlet />
    </ProLayout>
  );
}
