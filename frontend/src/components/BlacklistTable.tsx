import { Table, Tag, Button, Space, Popconfirm, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { UserOutlined, CalendarOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import type { BlacklistItem } from "../types";
import { liftUserBlacklist } from "../api/client";

interface BlacklistTableProps {
  data: BlacklistItem[];
  onRefresh?: () => void;
  currentAdminId?: number;
}

export function BlacklistTable({ data, onRefresh, currentAdminId = 1 }: BlacklistTableProps) {
  const handleLift = async (record: BlacklistItem) => {
    try {
      await liftUserBlacklist(record.user_id, currentAdminId, "管理员手动移除");
      message.success(`已将 ${record.user_name} 从黑名单移除`);
      onRefresh?.();
    } catch (error) {
      message.error("移除失败，请重试");
    }
  };

  const columns: ColumnsType<BlacklistItem> = [
    {
      title: "用户",
      dataIndex: "user_name",
      key: "user_name",
      render: (text, record) => (
        <Space>
          <UserOutlined />
          <span>{text}</span>
          <Tag color="blue" style={{ fontSize: "12px" }}>
            ID: {record.user_id}
          </Tag>
        </Space>
      ),
    },
    {
      title: "违约次数",
      dataIndex: "violation_count",
      key: "violation_count",
      render: (count) => (
        <Space>
          <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />
          <span style={{ color: "#ff4d4f", fontWeight: "bold" }}>{count} 次</span>
        </Space>
      ),
    },
    {
      title: "拉黑原因",
      dataIndex: "reason",
      key: "reason",
      ellipsis: true,
    },
    {
      title: "拉黑时间",
      dataIndex: "blacklisted_at",
      key: "blacklisted_at",
      render: (date) => (
        <Space>
          <CalendarOutlined />
          <span>{new Date(date).toLocaleString("zh-CN")}</span>
        </Space>
      ),
    },
    {
      title: "剩余天数",
      dataIndex: "days_remaining",
      key: "days_remaining",
      render: (days) => {
        if (days === null) return <Tag>永久</Tag>;
        const color = days <= 7 ? "red" : days <= 15 ? "orange" : "green";
        return <Tag color={color}>{days} 天</Tag>;
      },
    },
    {
      title: "到期时间",
      dataIndex: "expires_at",
      key: "expires_at",
      render: (date) => (date ? new Date(date).toLocaleDateString("zh-CN") : "永久"),
    },
    {
      title: "操作",
      key: "action",
      render: (_, record) => (
        <Popconfirm
          title="确认移除黑名单"
          description={`确定要将 ${record.user_name} 从黑名单中移除吗？`}
          onConfirm={() => handleLift(record)}
          okText="确认"
          cancelText="取消"
        >
          <Button type="primary" size="small" danger>
            移除黑名单
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="id"
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条黑名单记录`,
      }}
    />
  );
}
