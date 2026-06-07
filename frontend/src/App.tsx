import { useEffect, useState, useCallback } from "react";
import { Button, ConfigProvider, Layout, Typography, theme, Empty, Spin } from "antd";
import { ApiOutlined, ReloadOutlined, WarningOutlined } from "@ant-design/icons";
import { fetchOverview } from "./api/client";
import { APP_CODE, APP_NAME, APP_THEME } from "./constants/app";
import { REQUEST_MESSAGES } from "./constants/messages";
import { createFallbackOverview } from "./state/dashboard";
import type { OverviewResponse } from "./types";
import { FeatureStrip } from "./components/FeatureStrip";
import { MetricGrid } from "./components/MetricGrid";
import { OperationsTable } from "./components/OperationsTable";
import { BlacklistTable } from "./components/BlacklistTable";

const { Header, Content } = Layout;
const { Title } = Typography;

export default function App() {
  const [overview, setOverview] = useState<OverviewResponse>(createFallbackOverview());
  const [notice, setNotice] = useState(REQUEST_MESSAGES.overviewFallback);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await fetchOverview();
      setOverview(payload);
      setNotice("后端服务已联通，当前展示实时接口数据。");
    } catch {
      setNotice(REQUEST_MESSAGES.overviewFallback);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    loadData();
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: APP_THEME.accent,
          colorText: APP_THEME.ink,
          colorBgBase: APP_THEME.paper,
          borderRadius: 8,
        },
      }}
    >
      <Layout className="app-shell">
        <Header className="topbar">
          <div className="brand-block">
            <span className="brand-code">{APP_CODE}</span>
            <h1 className="brand-title">{APP_NAME}</h1>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <Button
              type="default"
              icon={<ReloadOutlined spin={loading} />}
              onClick={handleRefresh}
            >
              刷新数据
            </Button>
            <Button
              type="primary"
              icon={<ApiOutlined />}
              href={REQUEST_MESSAGES.healthPath}
            >
              API Health
            </Button>
          </div>
        </Header>
        <Content className="workspace">
          <Spin spinning={loading} tip="加载中...">
            <section className="lead-grid">
              <article className="hero-panel">
                <span className="pill">{notice}</span>
                <Title level={2} style={{ marginTop: "16px" }}>
                  {overview.appName}
                </Title>
                <p>{overview.description}</p>
              </article>
              <MetricGrid items={overview.kpis} />
            </section>
            <FeatureStrip items={overview.features} />

            <section className="blacklist-panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <WarningOutlined style={{ fontSize: "20px", color: "#dc2626" }} />
                  <Title level={3} style={{ margin: 0, color: "#dc2626" }}>
                    黑名单管理
                  </Title>
                </div>
                <span style={{ color: "#6b7280" }}>
                  当前黑名单人数：
                  <strong style={{ color: "#dc2626", fontSize: "18px" }}>
                    {overview.blacklist.active_count}
                  </strong>{" "}
                  人
                </span>
              </div>

              {overview.blacklist.active_list.length > 0 ? (
                <BlacklistTable
                  data={overview.blacklist.active_list}
                  onRefresh={handleRefresh}
                  currentAdminId={1}
                />
              ) : (
                <Empty
                  description="当前没有黑名单用户"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </section>

            <section className="work-panel">
              <Title level={3}>运营任务流</Title>
              <OperationsTable records={overview.records} />
            </section>
          </Spin>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
