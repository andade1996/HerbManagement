import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { App, Button, Space } from 'antd';
import { useRef, type ChangeEvent } from 'react';
import { exportBackup, importBackup } from '../../api';

interface BackupButtonsProps {
  /** 导入成功后通知页面刷新列表 */
  onImported: () => void;
}

/** 导出 / 导入 JSON 备份：浏览器本地数据被清掉时可以恢复 */
export default function BackupButtons({ onImported }: BackupButtonsProps) {
  const { message, modal } = App.useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    try {
      const json = exportBackup();
      const count = (JSON.parse(json) as { count: number }).count;
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.href = url;
      link.download = `药材备份-${stamp}.json`;
      link.click();
      URL.revokeObjectURL(url);
      message.success(`已导出 ${count} 条药材数据`);
    } catch (error) {
      message.error((error as Error).message || '导出失败');
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      message.error('读取文件失败');
      return;
    }
    modal.confirm({
      title: '导入备份',
      content: `将用「${file.name}」覆盖当前全部药材数据，确定继续吗？`,
      okText: '覆盖导入',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        try {
          const count = importBackup(text);
          message.success(`已导入 ${count} 条药材数据`);
          onImported();
        } catch (error) {
          message.error((error as Error).message || '导入失败');
        }
      },
    });
  };

  return (
    <Space>
      <Button icon={<DownloadOutlined />} onClick={handleExport}>
        导出备份
      </Button>
      <Button icon={<UploadOutlined />} onClick={() => fileRef.current?.click()}>
        导入备份
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Space>
  );
}
