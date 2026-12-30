/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { LanguageSelector, useLanguage } from './language-context';

type AlertItem = { id: string; name: string; stock: number; threshold: number };
type InventoryChangedEvent = CustomEvent<{ message?: string; kind?: 'success' | 'error' }>;

export default function NotificationCenterIntegrated({ isAdmin }: { isAdmin: boolean }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<AlertItem[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activityUnread, setActivityUnread] = useState(0);

  useEffect(() => {
    let dismissTimer: ReturnType<typeof setTimeout> | undefined;
    const refreshAlerts = () => {
      void fetch('/api/items?lowStock=true&pageSize=100')
        .then((response) => (response.ok ? response.json() : []))
        .then((data: Array<{ id: string; name: string; stock: number; lowStockThreshold: number }>) => {
          setItems(data.map((item) => ({ id: item.id, name: item.name, stock: item.stock, threshold: item.lowStockThreshold })));
        });
    };
    const handleInventoryChanged = (event: Event) => {
      const detail = (event as InventoryChangedEvent).detail;
      const message = detail?.message;
      if (message) {
        setActivityUnread((count) => count + 1);
        setToast(`${detail.kind === 'error' ? 'Operation failed: ' : ''}${message}`);
        if (dismissTimer) clearTimeout(dismissTimer);
        dismissTimer = setTimeout(() => setToast(null), 4500);
      }
      refreshAlerts();
    };

    refreshAlerts();
    try { setRead(JSON.parse(window.localStorage.getItem('inv_tracker_read_alerts') ?? '[]') as string[]); } catch { setRead([]); }
    window.addEventListener('inv_tracker_inventory_changed', handleInventoryChanged);
    return () => {
      window.removeEventListener('inv_tracker_inventory_changed', handleInventoryChanged);
      if (dismissTimer) clearTimeout(dismissTimer);
    };
  }, []);

  const alerts = useMemo(() => items.map((item) => ({ ...item, title: item.stock === 0 ? 'Out of stock' : 'Low stock' })), [items]);
  const unread = alerts.filter((item) => !read.includes(item.id)).length + activityUnread;
  const markAllRead = () => { const ids = alerts.map((item) => item.id); setRead(ids); setActivityUnread(0); window.localStorage.setItem('inv_tracker_read_alerts', JSON.stringify(ids)); };

  return <div className="notification-controls"><LanguageSelector /><div className="notification-bell-wrap">
    {toast && <div className="notification-toast" role="status" aria-live="polite"><span className="notification-toast-content"><strong>Inventory updated</strong><span>{toast}</span></span><button type="button" className="notification-toast-dismiss" onClick={() => setToast(null)} aria-label="Dismiss notification">×</button></div>}
    <button type="button" className="notification-bell" aria-label={`${t('notifications')}, ${unread} unread`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>🔔{unread > 0 && <span className="notification-count">{unread}</span>}</button>
    {open && <section className="notification-dropdown" aria-label={t('notifications')}><div className="notification-dropdown-header"><div><h2>{t('notifications')} ({unread})</h2><p>{alerts.length} inventory alerts</p></div><button className="notification-mark-read" type="button" onClick={markAllRead} disabled={unread === 0}>{t('markAllRead')}</button></div>{alerts.length === 0 ? <p className="notification-state">No active alerts.</p> : <div className="notification-list">{alerts.slice(0, 8).map((item) => <button type="button" className={`notification-item${read.includes(item.id) ? '' : ' notification-item--unread'}`} key={item.id} onClick={() => { setRead((current) => [...new Set([...current, item.id])]); window.location.href = `/items/${item.id}`; }}><span className="notification-icon" aria-hidden="true">{item.stock === 0 ? '🔴' : '🟠'}</span><span className="notification-copy"><strong>{item.title}: {item.name}</strong><span>{item.stock} units remaining · threshold {item.threshold}</span></span>{!read.includes(item.id) && <span className="notification-unread-dot" aria-label="Unread" />}</button>)}</div>}{isAdmin && <div className="notification-settings"><label><input type="checkbox" defaultChecked /> Include stock alerts</label></div>}</section>}
  </div></div>;
}
