import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';

function exportToCSV(data) {
  const header = ['ชื่อสินค้า', 'จำนวน', 'ราคา', 'รวมย่อย'];
  const rows = data.map(it => [
    `"${it.name}"`,
    it.quantity,
    Number(it.price).toFixed(2),
    (Number(it.quantity) * Number(it.price)).toFixed(2)
  ]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'products.csv';
  a.click();
  URL.revokeObjectURL(url);
}

const PAGE_SIZE = 10;

function AllProducts() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const itemsRef = ref(db, 'products');
    const unsub = onValue(itemsRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setItems([]);
        return;
      }
      setItems(Object.entries(data).map(([id, v]) => ({ id, ...v })));
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(
    () => items.filter(it => it.name.toLowerCase().includes(search.trim().toLowerCase())),
    [items, search]
  );

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let va, vb;
      if (sortBy === 'name') {
        va = a.name.toLowerCase();
        vb = b.name.toLowerCase();
      } else if (sortBy === 'quantity') {
        va = Number(a.quantity) || 0;
        vb = Number(b.quantity) || 0;
      } else if (sortBy === 'price') {
        va = Number(a.price) || 0;
        vb = Number(b.price) || 0;
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [filtered, sortBy, sortDir]);

  const totalValue = useMemo(
    () => filtered.reduce((sum, it) => sum + (Number(it.quantity)||0) * (Number(it.price)||0), 0),
    [filtered]
  );

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  return (
    <div>
      <h3>รายการสินค้าทั้งหมด</h3>
      <input
        placeholder="ค้นหาสินค้า"
        value={search}
        onChange={e => { setSearch(e.target.value); setPage(1); }}
        style={{
          marginBottom: 16,
          width: '100%',
          fontSize: 22,
          padding: '14px 18px',
          borderRadius: 8,
          border: '1.5px solidrgb(11, 12, 14)',
          boxSizing: 'border-box'
        }}
      />
      <div style={{ marginBottom: 12 }}>
        พบทั้งหมด {filtered.length} รายการ | มูลค่ารวม {totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท
        <button style={{ float: 'right' }} onClick={() => exportToCSV(sorted)}>Export CSV</button>
      </div>
      <table className="pretty-table">
        <thead>
          <tr>
            <th style={{ cursor: 'pointer' }} onClick={() => handleSort('name')}>
              ชื่อสินค้า {sortBy === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
            </th>
            <th style={{ cursor: 'pointer' }} onClick={() => handleSort('quantity')}>
              จำนวน {sortBy === 'quantity' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
            </th>
            <th style={{ cursor: 'pointer' }} onClick={() => handleSort('price')}>
              ราคา {sortBy === 'price' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
            </th>
            <th>รวมย่อย</th>
          </tr>
        </thead>
        <tbody>
          {paged.length === 0 ? (
            <tr><td colSpan="4">ไม่พบสินค้า</td></tr>
          ) : paged.map((it, idx) => (
            <tr key={it.id} style={{ background: idx % 2 === 0 ? '#f8fafc' : '#fff' }}>
              <td>
                <button style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', textDecoration: 'underline', fontSize: 18 }}
                  onClick={() => setDetail(it)}>
                  {it.name}
                </button>
              </td>
              <td>
                {isNaN(Number(it.quantity)) ? 0 : Number(it.quantity).toLocaleString()}
              </td>
              <td>
                {isNaN(Number(it.price)) ? '0.00' : Number(it.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td>
                {isNaN(Number(it.quantity)) || isNaN(Number(it.price))
                  ? '0.00'
                  : (Number(it.quantity) * Number(it.price)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 12 }}>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            style={{
              marginRight: 4,
              background: page === i + 1 ? '#2563eb' : '#e5e7eb',
              color: page === i + 1 ? '#fff' : '#000',
              border: 'none',
              borderRadius: 4,
              padding: '2px 10px',
              cursor: 'pointer'
            }}
            onClick={() => setPage(i + 1)}
          >{i + 1}</button>
        ))}
      </div>
      {detail && (
        <div className="modal" style={{
          position: 'fixed', left: 0, top: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            padding: 32,
            borderRadius: 14,
            minWidth: 340,
            maxWidth: 420,
            boxShadow: '0 4px 24px #0002',
            fontSize: 19,
            color: '#1e293b',
            position: 'relative'
          }}>
            <div style={{display:'flex', alignItems:'center', marginBottom: 18}}>
              <span style={{fontSize: 32, marginRight: 12}}>📦</span>
              <h3 style={{margin:0, fontWeight:'bold', fontSize: 24, color:'#2563eb'}}>รายละเอียดสินค้า</h3>
            </div>
            <hr style={{margin: '0 0 18px 0', borderColor:'#e2e8f0'}} />
            <div style={{marginBottom: 12}}>
              <span style={{fontWeight:'bold', color:'#334155'}}>ชื่อสินค้า:</span>
              <span style={{marginLeft: 8}}>{detail.name}</span>
            </div>
            <div style={{marginBottom: 12}}>
              <span style={{fontWeight:'bold', color:'#334155'}}>จำนวน:</span>
              <span style={{marginLeft: 8}}>{Number(detail.quantity).toLocaleString()}</span>
            </div>
            <div style={{marginBottom: 12}}>
              <span style={{fontWeight:'bold', color:'#334155'}}>ราคา:</span>
              <span style={{marginLeft: 8}}>{Number(detail.price).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท</span>
            </div>
            <div style={{marginBottom: 12}}>
              <span style={{fontWeight:'bold', color:'#334155'}}>รวมย่อย:</span>
              <span style={{marginLeft: 8, color:'#16a34a', fontWeight:'bold'}}>
                {(Number(detail.quantity) * Number(detail.price)).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท
              </span>
            </div>
            <div style={{marginBottom: 12}}>
              <span style={{fontWeight:'bold', color:'#334155'}}>วันที่เพิ่ม:</span>
              <span style={{marginLeft: 8}}>{detail.createdAt ? new Date(detail.createdAt).toLocaleString() : '-'}</span>
            </div>
            <button
              style={{
                marginTop: 18,
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '10px 28px',
                fontSize: 18,
                cursor: 'pointer',
                fontWeight: 'bold',
                letterSpacing: 1
              }}
              onClick={() => setDetail(null)}
            >ปิด</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AllProducts;