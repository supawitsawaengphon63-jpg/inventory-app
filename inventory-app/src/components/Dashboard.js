import React, { useState } from 'react';
import Inventory from './Inventory';
import AllProducts from './AllProducts';
import '../styles/dashboard.css';

function Dashboard({ onLogout }) {
  const [page, setPage] = useState('menu'); // 'menu', 'inventory', 'all'

  if (page === 'inventory') {
    return (
      <div>
        <button onClick={() => setPage('menu')} className="menu-btn" style={{maxWidth:180,margin:'24px 0 0 24px',background:'#1e293b',color:'#fff'}}>
          ← กลับเมนูหลัก
        </button>
        <Inventory />
      </div>
    );
  }
  if (page === 'all') {
    return (
      <div>
        <button onClick={() => setPage('menu')} className="menu-btn" style={{maxWidth:180,margin:'24px 0 0 24px',background:'#1e293b',color:'#fff'}}>
          ← กลับเมนูหลัก
        </button>
        <AllProducts />
      </div>
    );
  }

  // หน้าเมนูหลัก
  return (
    <div className="dashboard-menu fade-in">
      <h2>ระบบจัดการสินค้า</h2>
      <button className="menu-btn" onClick={() => setPage('inventory')}>
        <span role="img" aria-label="manage">🛠️</span> จัดการสินค้า
      </button>
      <button className="menu-btn" onClick={() => setPage('all')}>
        <span role="img" aria-label="list">📋</span> ดูรายการทั้งหมด
      </button>
      <button className="menu-btn logout-btn" onClick={onLogout}>
        ออกจากระบบ
      </button>
    </div>
  );
}

export default Dashboard;