/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useMemo, useState } from 'react';

type AlertItem = { id: string; name: string; stock: number; threshold: number };

export default function NotificationCenter({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<AlertItem[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void fetch('/api/items?lowStock=true&pageSize=100').then((response) => response.json()).then((data: Array<{ id: string; name: string; stock: number; lowStockThreshold: number }>) => setItems(data.map((item) => ({ id: item.id, name: item.name, stock: item.stock, threshold: item.lowStockThreshold }))));
    try { setRead(JSON.parse(window.localStorage.getItem('inv_tracker_read_alerts') ?? '[]') as string[]); } catch { setRead([]); }
  }, []);

  const alerts = useMemo(() => items.map((item) => ({ ...item, title: item.stock === 0 ? 'Out of stock' : 'Low stock' })), [items]);
  const unread = alerts.filter((item) => !read.includes(item.id)).length;
  const markAllRead = () => { const ids = alerts.map((item) => item.id); setRead(ids); window.localStorage.setItem('inv_tracker_read_alerts', JSON.stringify(ids)); };

  return <div className="notification-bell-wrap"><button type="button" className="notification-bell" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>🔔{unread > 0 && <span className="notification-count">{unread}</span>}</button>{open && <section className="notification-dropdown" aria-label="Notifications"><div className="notification-dropdown-header"><div><h2>Notifications ({unread})</h2><p>{alerts.length} inventory alerts</p></div><button className="notification-mark-read" type="button" onClick={markAllRead} disabled={unread === 0}>Mark all read</button></div>{alerts.length === 0 ? <p className="notification-state">No active alerts.</p> : <div className="notification-list">{alerts.slice(0, 8).map((item) => <button type="button" className={`notification-item${read.includes(item.id) ? '' : ' notification-item--unread'}`} key={item.id} onClick={() => { setRead((current) => [...new Set([...current, item.id])]); window.location.href = `/items/${item.id}`; }}><span className="notification-icon">{item.stock === 0 ? '🔴' : '🟠'}</span><span className="notification-copy"><strong>{item.title}: {item.name}</strong><span>{item.stock} units remaining · threshold {item.threshold}</span></span></button>)}</div>}{isAdmin && <div className="notification-settings"><label><input type="checkbox" defaultChecked /> Include stock alerts</label></div>}</section>}</div>;
}
