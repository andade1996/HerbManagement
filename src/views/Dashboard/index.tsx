import {
  AccountBookOutlined,
  DatabaseOutlined,
  MedicineBoxOutlined,
  ReloadOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { App, Button, Card, Col, Empty, Row, Space, Statistic } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { fetchStats, type DashboardStats } from '../../api';
import { getCurrentUser } from '../../utils/auth';
import { LOW_STOCK_THRESHOLD } from '../../utils/constants';
import '../../styles/admin.css';
import MedicineRow from './MedicineRow';

const TODAY = new Date().toLocaleDateString('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
});

const statCards = [
  {
    key: 'totalMedicines' as const,
    title: '药材种类',
    icon: <MedicineBoxOutlined />,
    color: '#1677ff',
    background: 'rgba(22, 119, 255, 0.1)',
  },
  {
    key: 'totalStock' as const,
    title: '库存总量',
    icon: <DatabaseOutlined />,
    color: '#13c2c2',
    background: 'rgba(19, 194, 194, 0.1)',
  },
  {
    key: 'totalValue' as const,
    title: '库存总值',
    icon: <AccountBookOutlined />,
    color: '#52c41a',
    background: 'rgba(82, 196, 26, 0.1)',
  },
  {
    key: 'lowStockCount' as const,
    title: '库存预警',
    icon: <WarningOutlined />,
    color: '#fa8c16',
    background: 'rgba(250, 140, 22, 0.1)',
  },
];

export default function DashboardPage() {
  const { message } = App.useApp();
  const user = getCurrentUser();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStats(await fetchStats());
    } catch (error) {
      message.error((error as Error).message || '加载统计失败');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PageContainer
      title="工作台"
      subTitle={`${TODAY} · 欢迎回来，${user?.name ?? ''}`}
      extra={
        <Button icon={<ReloadOutlined />} loading={loading} onClick={load}>
          刷新
        </Button>
      }
    >
      <Row gutter={[16, 16]}>
        {statCards.map((card) => (
          <Col key={card.key} xs={24} sm={12} xl={6}>
            <Card>
              <Space size={16} align="center">
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    color: card.color,
                    background: card.background,
                  }}
                >
                  {card.icon}
                </div>
                <Statistic
                  title={card.title}
                  value={stats?.[card.key] ?? 0}
                  precision={card.key === 'totalValue' ? 2 : 0}
                  prefix={card.key === 'totalValue' ? '¥' : undefined}
                  styles={
                    card.key === 'lowStockCount' && (stats?.lowStockCount ?? 0) > 0
                      ? { content: { color: '#fa8c16' } }
                      : undefined
                  }
                  loading={loading}
                />
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title={`库存预警（库存 ≤ ${LOW_STOCK_THRESHOLD}）`}
            loading={loading}
            styles={{ body: { paddingTop: 4, paddingBottom: 4 } }}
          >
            {stats && stats.lowStock.length > 0 ? (
              stats.lowStock.map((item) => <MedicineRow key={item.id} item={item} />)
            ) : (
              <Empty description="暂无低库存药材" style={{ padding: '24px 0' }} />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="最近更新的药材"
            loading={loading}
            styles={{ body: { paddingTop: 4, paddingBottom: 4 } }}
          >
            {(stats?.recentMedicines ?? []).map((item) => (
              <MedicineRow key={item.id} item={item} />
            ))}
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
}
