import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  PageContainer,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { App, Button, Popconfirm } from 'antd';
import { useRef, useState } from 'react';
import {
  createMedicine,
  deleteMedicine,
  fetchMedicines,
  takeMedicine,
  updateMedicine,
  type Medicine,
  type MedicineInput,
} from '../../api';
import { formatMoney } from '../../utils/constants';
import BackupButtons from './BackupButtons';
import { medicineColumns } from './columns';
import MedicineFormModal from './MedicineFormModal';
import TakeModal from './TakeModal';

interface ListSummary {
  total: number;
  totalStock: number;
  totalValue: number;
}

/** 药材管理页：只负责组装列表、调用接口和刷新，展示细节拆到子组件 */
export default function MedicinesPage() {
  const { message } = App.useApp();
  const actionRef = useRef<ActionType>(undefined);
  const [summary, setSummary] = useState<ListSummary>({
    total: 0,
    totalStock: 0,
    totalValue: 0,
  });

  // 新增 / 编辑弹窗
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [saving, setSaving] = useState(false);

  // 取用弹窗
  const [takeTarget, setTakeTarget] = useState<Medicine | null>(null);
  const [taking, setTaking] = useState(false);

  /* ---------------- 新增 / 编辑 ---------------- */

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (medicine: Medicine) => {
    setEditing(medicine);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (values: MedicineInput) => {
    setSaving(true);
    try {
      if (editing) {
        await updateMedicine(editing.id, values);
        message.success(`已更新药材「${values.name}」`);
      } else {
        await createMedicine(values);
        message.success(`已新增药材「${values.name}」`);
      }
      closeForm();
      actionRef.current?.reload();
    } catch (error) {
      message.error((error as Error).message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (medicine: Medicine) => {
    try {
      await deleteMedicine(medicine.id);
      message.success(`已删除药材「${medicine.name}」`);
      actionRef.current?.reload();
    } catch (error) {
      message.error((error as Error).message || '删除失败');
    }
  };

  /* ---------------- 取用 ---------------- */

  const handleTake = async (quantity: number) => {
    if (!takeTarget) return;
    setTaking(true);
    try {
      const result = await takeMedicine(takeTarget.id, quantity);
      message.success(
        `已取用 ${result.takenQuantity} ${takeTarget.unit}「${takeTarget.name}」：` +
          `剩余 ${result.remainingStock} ${takeTarget.unit}，剩余价值 ${formatMoney(result.remainingValue)}`,
      );
      setTakeTarget(null);
      actionRef.current?.reload();
    } catch (error) {
      message.error((error as Error).message || '取用失败');
    } finally {
      setTaking(false);
    }
  };

  const columns: ProColumns<Medicine>[] = [
    ...medicineColumns,
    {
      title: '操作',
      valueType: 'option',
      key: 'option',
      width: 160,
      fixed: 'right',
      render: (_, record) => [
        <Button
          key="take"
          type="link"
          size="small"
          icon={<MinusCircleOutlined />}
          disabled={record.stock === 0}
          onClick={() => setTakeTarget(record)}
        >
          取用
        </Button>,
        <Button key="edit" type="link" size="small" onClick={() => openEdit(record)}>
          编辑
        </Button>,
        <Popconfirm
          key="delete"
          title={`确认删除「${record.name}」？`}
          description="删除后不可恢复"
          okText="删除"
          okButtonProps={{ danger: true }}
          cancelText="取消"
          onConfirm={() => handleDelete(record)}
        >
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer
      title="药材管理"
      subTitle="药材名称、计量单位、单价、库存数量；取用时自动计算剩余数量和剩余价值"
    >
      <ProTable<Medicine>
        headerTitle="药材列表"
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        scroll={{ x: 1020 }}
        search={{ labelWidth: 'auto' }}
        pagination={{ defaultPageSize: 10, showSizeChanger: true }}
        tableExtraRender={() => (
          <div className="summary-bar">
            <span>
              当前筛选：<b>{summary.total}</b> 种药材
            </span>
            <span>
              库存合计：<b>{summary.totalStock}</b>
            </span>
            <span>
              库存总值：<b>{formatMoney(summary.totalValue)}</b>
            </span>
          </div>
        )}
        request={async (params, sort) => {
          try {
            const [sortField, sortOrder] = Object.entries(sort ?? {})[0] ?? [];
            const result = await fetchMedicines({
              current: params.current ?? 1,
              pageSize: params.pageSize ?? 10,
              keyword: params.keyword as string | undefined,
              unit: params.unit as string | undefined,
              sortField: sortOrder ? sortField : undefined,
              sortOrder: sortOrder ?? undefined,
            });
            setSummary({
              total: result.total,
              totalStock: result.summary.totalStock,
              totalValue: result.summary.totalValue,
            });
            return { data: result.list, total: result.total, success: true };
          } catch (error) {
            message.error((error as Error).message || '加载药材列表失败');
            return { data: [], total: 0, success: false };
          }
        }}
        toolBarRender={() => [
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增药材
          </Button>,
          <BackupButtons
            key="backup"
            onImported={() => {
              actionRef.current?.reload();
            }}
          />,
        ]}
      />

      <MedicineFormModal
        open={formOpen}
        editing={editing}
        saving={saving}
        onCancel={closeForm}
        onSubmit={handleSubmit}
      />

      <TakeModal
        medicine={takeTarget}
        taking={taking}
        onCancel={() => setTakeTarget(null)}
        onConfirm={handleTake}
      />
    </PageContainer>
  );
}
