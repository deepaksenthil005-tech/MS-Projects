"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BellRing,
  Megaphone,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import CommonTable, {
  type CommonTableColumn,
} from "@/components/ui/CommonTable";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Pagination from "@/components/ui/Pagination";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import Tooltip from "@/components/ui/Tooltip";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useAllTenantsNotificationAccess,
  useNotificationDeliveryLogs,
  useNotificationTypes,
  useSendPlatformBroadcast,
  useUpdateTenantNotificationAccess,
} from "@/hooks/useNotifications";
import { useTenants } from "@/hooks/useTenants";
import { showToast } from "@/utils/toast";
import type {
  NotificationDeliveryLogDto,
  SendNotificationRequestDto,
  TenantNotificationAccessDto,
  UpdateTenantNotificationAccessRequestDto,
} from "@/types/notification";
import NotificationComposerForm from "../components/NotificationComposerForm";

type SuperAdminNotifTab = "access" | "broadcast" | "logs";

const ACCESS_PAGE_SIZE = 10;
const LOGS_PAGE_SIZE = 15;

interface ToggleSwitchProps {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  disabled = false,
  label,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
      disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
    } ${checked ? "bg-indigo-600" : "bg-slate-200"}`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
        checked ? "translate-x-4" : "translate-x-0"
      }`}
    />
  </button>
);

function getDeliveryStatusVariant(
  status: string,
): "success" | "danger" | "warning" | "neutral" {
  const normalized = status.toLowerCase();
  if (normalized === "sent") return "success";
  if (normalized === "failed") return "danger";
  if (normalized === "pending") return "warning";
  return "neutral";
}

export default function SuperAdminNotificationsView() {
  const [activeTab, setActiveTab] = useState<SuperAdminNotifTab>("access");

  // Tenant Access state
  const [accessSearch, setAccessSearch] = useState("");
  const debouncedAccessSearch = useDebouncedValue(accessSearch, 350);
  const [accessPage, setAccessPage] = useState(1);
  const [updatingTenantId, setUpdatingTenantId] = useState<number | null>(null);

  // Delivery Logs state
  const [logTenantId, setLogTenantId] = useState<string>("");
  const [logChannel, setLogChannel] = useState<string>("");
  const [logStatus, setLogStatus] = useState<string>("");
  const [logEventCode, setLogEventCode] = useState<string>("");
  const [logsPage, setLogsPage] = useState(1);

  const accessQuery = useAllTenantsNotificationAccess({
    start: (accessPage - 1) * ACCESS_PAGE_SIZE,
    length: ACCESS_PAGE_SIZE,
    search: debouncedAccessSearch || undefined,
  });

  const updateAccessMutation = useUpdateTenantNotificationAccess({
    onSuccess: (res) => {
      setUpdatingTenantId(null);
      showToast.success(
        res.message || "Tenant notification access updated successfully.",
      );
    },
    onError: (err) => {
      setUpdatingTenantId(null);
      showToast.error(
        err.message || "Failed to update tenant notification access.",
      );
    },
  });

  const broadcastMutation = useSendPlatformBroadcast({
    onSuccess: (res) => {
      showToast.success(
        res.message || "Platform broadcast queued successfully.",
      );
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to send platform broadcast.");
    },
  });

  const typesQuery = useNotificationTypes({
    enabled: activeTab === "logs",
  });

  const tenantsForFilterQuery = useTenants(
    { start: 0, length: 100, sortCol: "tenantName", sortDir: "asc" },
    { enabled: activeTab === "logs" },
  );

  const logsQuery = useNotificationDeliveryLogs(
    {
      start: (logsPage - 1) * LOGS_PAGE_SIZE,
      length: LOGS_PAGE_SIZE,
      tenantId: logTenantId ? Number(logTenantId) : undefined,
      channel: logChannel || undefined,
      status: logStatus || undefined,
      eventCode: logEventCode || undefined,
    },
    { enabled: activeTab === "logs" },
  );

  const handleToggleField = (
    row: TenantNotificationAccessDto,
    field: keyof UpdateTenantNotificationAccessRequestDto,
  ) => {
    const nextValue = !row[field];
    const nextPayload: UpdateTenantNotificationAccessRequestDto = {
      isEnabled: field === "isEnabled" ? nextValue : row.isEnabled,
      inAppEnabled: field === "inAppEnabled" ? nextValue : row.inAppEnabled,
      emailEnabled: field === "emailEnabled" ? nextValue : row.emailEnabled,
      smsEnabled: field === "smsEnabled" ? nextValue : row.smsEnabled,
      whatsAppEnabled:
        field === "whatsAppEnabled" ? nextValue : row.whatsAppEnabled,
      canSendAnnouncements:
        field === "canSendAnnouncements" ? nextValue : row.canSendAnnouncements,
    };

    // Default In-App on when turning master notification switch on for the first time
    if (
      field === "isEnabled" &&
      nextValue &&
      !nextPayload.inAppEnabled &&
      !nextPayload.emailEnabled &&
      !nextPayload.smsEnabled &&
      !nextPayload.whatsAppEnabled
    ) {
      nextPayload.inAppEnabled = true;
    }

    setUpdatingTenantId(row.tenantId);
    updateAccessMutation.mutate({
      tenantId: row.tenantId,
      payload: nextPayload,
    });
  };

  const handleSendBroadcast = async (payload: SendNotificationRequestDto) => {
    await broadcastMutation.mutateAsync(payload);
  };

  const tabs: TabItem<SuperAdminNotifTab>[] = [
    {
      id: "access",
      label: "Tenant Access",
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: "broadcast",
      label: "Platform Broadcast",
      icon: <Megaphone className="w-4 h-4" />,
    },
    {
      id: "logs",
      label: "Delivery Logs",
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  const accessItems = accessQuery.data?.data?.items ?? [];
  const accessTotalCount = accessQuery.data?.data?.totalCount ?? 0;
  const accessTotalPages = Math.max(
    1,
    Math.ceil(accessTotalCount / ACCESS_PAGE_SIZE),
  );

  const accessColumns: CommonTableColumn<TenantNotificationAccessDto>[] = [
    {
      key: "tenantName",
      header: "Academy / Tenant",
      className: "px-4 py-3.5 text-left",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.tenantName}</p>
          <p className="text-xs text-slate-500">/{row.tenantSlug}</p>
        </div>
      ),
    },
    {
      key: "isEnabled",
      header: "Enabled",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.isEnabled}
          disabled={updatingTenantId === row.tenantId}
          label={`Enable notifications for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "isEnabled")}
        />
      ),
    },
    {
      key: "inAppEnabled",
      header: "In-App",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.inAppEnabled}
          disabled={!row.isEnabled || updatingTenantId === row.tenantId}
          label={`Enable In-App for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "inAppEnabled")}
        />
      ),
    },
    {
      key: "emailEnabled",
      header: "Email",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.emailEnabled}
          disabled={!row.isEnabled || updatingTenantId === row.tenantId}
          label={`Enable Email for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "emailEnabled")}
        />
      ),
    },
    {
      key: "smsEnabled",
      header: "SMS",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.smsEnabled}
          disabled={!row.isEnabled || updatingTenantId === row.tenantId}
          label={`Enable SMS for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "smsEnabled")}
        />
      ),
    },
    {
      key: "whatsAppEnabled",
      header: "WhatsApp",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.whatsAppEnabled}
          disabled={!row.isEnabled || updatingTenantId === row.tenantId}
          label={`Enable WhatsApp for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "whatsAppEnabled")}
        />
      ),
    },
    {
      key: "canSendAnnouncements",
      header: "Announcements",
      className: "px-3 py-3.5 text-center",
      render: (row) => (
        <ToggleSwitch
          checked={row.canSendAnnouncements}
          disabled={!row.isEnabled || updatingTenantId === row.tenantId}
          label={`Allow announcements for ${row.tenantName}`}
          onChange={() => handleToggleField(row, "canSendAnnouncements")}
        />
      ),
    },
  ];

  const logItems = logsQuery.data?.data?.items ?? [];
  const logsTotalCount = logsQuery.data?.data?.totalCount ?? 0;
  const logsTotalPages = Math.max(
    1,
    Math.ceil(logsTotalCount / LOGS_PAGE_SIZE),
  );

  const tenantFilterOptions = useMemo<DropdownOption[]>(() => {
    const tenants = tenantsForFilterQuery.data?.data?.items ?? [];
    return [
      { value: "", label: "All Tenants" },
      ...tenants.map((t) => ({ value: String(t.id), label: t.tenantName })),
    ];
  }, [tenantsForFilterQuery.data?.data?.items]);

  const eventCodeOptions = useMemo<DropdownOption[]>(() => {
    const types = typesQuery.data?.data ?? [];
    return [
      { value: "", label: "All Events" },
      ...types.map((t) => ({
        value: t.code,
        label: `${t.displayName} (${t.code})`,
      })),
    ];
  }, [typesQuery.data?.data]);

  const channelOptions: DropdownOption[] = [
    { value: "", label: "All Channels" },
    { value: "InApp", label: "In-App" },
    { value: "Email", label: "Email" },
    { value: "Sms", label: "SMS" },
    { value: "WhatsApp", label: "WhatsApp" },
  ];

  const statusOptions: DropdownOption[] = [
    { value: "", label: "All Statuses" },
    { value: "Sent", label: "Sent" },
    { value: "Pending", label: "Pending" },
    { value: "Failed", label: "Failed" },
    { value: "Skipped", label: "Skipped" },
  ];

  const logColumns: CommonTableColumn<NotificationDeliveryLogDto>[] = [
    {
      key: "createdAt",
      header: "Time",
      className: "px-4 py-3 text-left whitespace-nowrap text-xs text-slate-500",
      render: (row) => new Date(row.createdAt).toLocaleString(),
    },
    {
      key: "tenantName",
      header: "Tenant",
      className: "px-3 py-3 text-left text-xs",
      render: (row) => (
        <span className="font-medium text-slate-700">
          {row.tenantName || "Platform"}
        </span>
      ),
    },
    {
      key: "title",
      header: "Event & Title",
      className: "px-3 py-3 text-left",
      render: (row) => (
        <div className="max-w-xs">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {row.title}
          </p>
          <p className="text-[11px] text-slate-500">{row.eventCode}</p>
        </div>
      ),
    },
    {
      key: "recipientName",
      header: "Recipient",
      className: "px-3 py-3 text-left",
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-slate-800">
            {row.recipientName}
          </p>
          {row.destination && (
            <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
              {row.destination}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "channel",
      header: "Channel",
      className: "px-3 py-3 text-left",
      render: (row) => (
        <Badge variant="neutral" size="sm">
          {row.channel}
        </Badge>
      ),
    },
    {
      key: "deliveryStatus",
      header: "Status",
      className: "px-3 py-3 text-left",
      render: (row) => (
        <div className="space-y-0.5">
          <Badge
            variant={getDeliveryStatusVariant(row.deliveryStatus)}
            size="sm"
          >
            {row.deliveryStatus}
          </Badge>
          {row.errorMessage && (
            <p
              title={row.errorMessage}
              className="text-[10px] text-rose-600 max-w-[180px] truncate"
            >
              {row.errorMessage}
            </p>
          )}
        </div>
      ),
    },
  ];

  const isRefreshingActiveTab =
    activeTab === "access"
      ? accessQuery.isFetching
      : activeTab === "logs"
        ? logsQuery.isFetching
        : false;

  const handleRefreshActiveTab = () => {
    if (activeTab === "access") {
      void accessQuery.refetch();
    } else if (activeTab === "logs") {
      void Promise.all([logsQuery.refetch(), typesQuery.refetch()]);
    } else {
      void accessQuery.refetch();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Notification Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Control tenant channel permissions, send platform broadcasts, and
              audit delivery logs.
            </p>
          </div>
        </div>

        <Tooltip content="Refresh">
          <button
            type="button"
            onClick={handleRefreshActiveTab}
            disabled={isRefreshingActiveTab}
            aria-label="Refresh notifications data"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/60 disabled:opacity-60 flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshingActiveTab ? "animate-spin text-indigo-600" : ""}`}
            />
          </button>
        </Tooltip>
      </div>

      <div className="w-full overflow-x-auto pb-1">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="min-w-max"
        />
      </div>

      {activeTab === "access" && (
        <Card className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="w-full sm:w-80">
              <Input
                placeholder="Search tenants by name, slug, or email..."
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
                value={accessSearch}
                onChange={(e) => {
                  setAccessSearch(e.target.value);
                  setAccessPage(1);
                }}
              />
            </div>
            <p className="text-xs text-slate-500">
              {accessTotalCount} tenant{accessTotalCount === 1 ? "" : "s"}
            </p>
          </div>

          {accessQuery.isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 rounded-xl bg-slate-100/80 animate-pulse"
                />
              ))}
            </div>
          ) : accessQuery.isError ? (
            <ErrorState
              title="Failed to load tenant notification access"
              description={accessQuery.error?.message}
              onRetry={() => accessQuery.refetch()}
            />
          ) : !accessQuery.isLoading && accessItems.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="w-7 h-7" />}
              title="No tenants found"
              description="Try clearing your search filter to view tenant notification permissions."
            />
          ) : (
            <>
              {/* Mobile / Small Tablet Cards */}
              <div className="md:hidden space-y-3">
                {accessItems.map((row) => (
                  <div
                    key={row.tenantId}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate">
                          {row.tenantName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          /{row.tenantSlug}
                        </p>
                      </div>
                      <Badge
                        variant={row.isEnabled ? "success" : "neutral"}
                        size="sm"
                      >
                        {row.isEnabled ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          {
                            field: "isEnabled",
                            label: "Master",
                            disabled: updatingTenantId === row.tenantId,
                          },
                          {
                            field: "inAppEnabled",
                            label: "In-App",
                            disabled:
                              !row.isEnabled ||
                              updatingTenantId === row.tenantId,
                          },
                          {
                            field: "emailEnabled",
                            label: "Email",
                            disabled:
                              !row.isEnabled ||
                              updatingTenantId === row.tenantId,
                          },
                          {
                            field: "smsEnabled",
                            label: "SMS",
                            disabled:
                              !row.isEnabled ||
                              updatingTenantId === row.tenantId,
                          },
                          {
                            field: "whatsAppEnabled",
                            label: "WhatsApp",
                            disabled:
                              !row.isEnabled ||
                              updatingTenantId === row.tenantId,
                          },
                          {
                            field: "canSendAnnouncements",
                            label: "Announce",
                            disabled:
                              !row.isEnabled ||
                              updatingTenantId === row.tenantId,
                          },
                        ] as const
                      ).map((item) => (
                        <div
                          key={item.field}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 border border-slate-100 px-3 py-2"
                        >
                          <span className="text-xs font-medium text-slate-700">
                            {item.label}
                          </span>
                          <ToggleSwitch
                            checked={row[item.field]}
                            disabled={item.disabled}
                            label={`${item.label} for ${row.tenantName}`}
                            onChange={() => handleToggleField(row, item.field)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block rounded-2xl border border-slate-200/80 overflow-hidden bg-white">
                <CommonTable
                  columns={accessColumns}
                  data={accessItems}
                  getRowKey={(row) => row.tenantId}
                  headClassName="border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider"
                  bodyClassName="divide-y divide-slate-100"
                />
              </div>
            </>
          )}

          <Pagination
            page={accessPage}
            totalPages={accessTotalPages}
            totalCount={accessTotalCount}
            pageSize={ACCESS_PAGE_SIZE}
            isLoading={accessQuery.isFetching}
            onPageChange={setAccessPage}
            itemLabel="tenants"
            showPageNumbers
          />
        </Card>
      )}

      {activeTab === "broadcast" && (
        <Card className="overflow-hidden border border-slate-200/80">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              Send Platform Broadcast
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Broadcast messages to all academies or target a specific tenant
              and role across any channel.
            </p>
          </div>
          <NotificationComposerForm
            mode="broadcast"
            isSubmitting={broadcastMutation.isPending}
            onSubmit={handleSendBroadcast}
          />
        </Card>
      )}

      {activeTab === "logs" && (
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Dropdown
              label="Tenant"
              options={tenantFilterOptions}
              value={logTenantId}
              onChange={(val) => {
                setLogTenantId(val);
                setLogsPage(1);
              }}
              searchable
              fullWidth
              align="left"
            />
            <Dropdown
              label="Channel"
              options={channelOptions}
              value={logChannel}
              onChange={(val) => {
                setLogChannel(val);
                setLogsPage(1);
              }}
              fullWidth
              align="left"
            />
            <Dropdown
              label="Status"
              options={statusOptions}
              value={logStatus}
              onChange={(val) => {
                setLogStatus(val);
                setLogsPage(1);
              }}
              fullWidth
              align="left"
            />
            <Dropdown
              label="Event Type"
              options={eventCodeOptions}
              value={logEventCode}
              onChange={(val) => {
                setLogEventCode(val);
                setLogsPage(1);
              }}
              searchable
              fullWidth
              align="left"
            />
          </div>

          {logsQuery.isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-slate-100/80 animate-pulse"
                />
              ))}
            </div>
          ) : logsQuery.isError ? (
            <ErrorState
              title="Failed to load delivery logs"
              description={logsQuery.error?.message}
              onRetry={() => logsQuery.refetch()}
            />
          ) : !logsQuery.isLoading && logItems.length === 0 ? (
            <EmptyState
              icon={<Activity className="w-7 h-7" />}
              title="No delivery logs found"
              description="Notification audit records will appear here once events or broadcasts are dispatched."
            />
          ) : (
            <>
              {/* Mobile & Tablet Log Cards */}
              <div className="lg:hidden space-y-3">
                {logItems.map((row) => (
                  <div
                    key={row.recipientId}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 break-words">
                          {row.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {row.eventCode} · {row.tenantName || "Platform"}
                        </p>
                      </div>
                      <Badge
                        variant={getDeliveryStatusVariant(row.deliveryStatus)}
                        size="sm"
                      >
                        {row.deliveryStatus}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <div className="min-w-0">
                        <span className="font-medium text-slate-800">
                          {row.recipientName}
                        </span>
                        {row.destination && (
                          <p className="text-[11px] text-slate-400 break-all">
                            {row.destination}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="neutral" size="sm">
                          {row.channel}
                        </Badge>
                        <span className="text-[11px] text-slate-400">
                          {new Date(row.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {row.errorMessage && (
                      <p className="text-[11px] text-rose-600 bg-rose-50/70 border border-rose-100 rounded-lg px-2.5 py-1.5 break-words">
                        {row.errorMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block rounded-2xl border border-slate-200/80 overflow-hidden bg-white">
                <CommonTable
                  columns={logColumns}
                  data={logItems}
                  getRowKey={(row) => row.recipientId}
                  headClassName="border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider"
                  bodyClassName="divide-y divide-slate-100"
                />
              </div>
            </>
          )}

          <Pagination
            page={logsPage}
            totalPages={logsTotalPages}
            totalCount={logsTotalCount}
            pageSize={LOGS_PAGE_SIZE}
            isLoading={logsQuery.isFetching}
            onPageChange={setLogsPage}
            itemLabel="delivery logs"
            showPageNumbers
          />
        </Card>
      )}
    </div>
  );
}
