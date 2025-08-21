import React, { useEffect, useState, useMemo } from 'react';
import { db, auth } from '../firebase';
import { ref, push, onValue, remove, set, get } from 'firebase/database';
import { signOut } from 'firebase/auth';
import '../styles/inventory.css';

function Inventory({ onLogout }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const itemsRef = ref(db, 'products');
    const unsub = onValue(itemsRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setItems([]);
        return;
      }
      setItems(Object.entries(data).map(([id, v]) => ({ id, ...v })));
    }, (e) => setErr(e.message));
    return () => unsub();
  }, []);

  const totalValue = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.quantity)||0) * (Number(it.price)||0), 0),
    [items]
  );

  const resetForm = () => {
    setName('');
    setQty('');
    setPrice('');
  };

  const addItem = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) { setErr('Name required'); return; }
    const qNum = Number(qty);
    const pNum = Number(price);
    if (isNaN(qNum) || qNum < 0) { setErr('Qty invalid'); return; }
    if (isNaN(pNum) || pNum < 0) { setErr('Price invalid'); return; }
    setAdding(true);
    try {
      const itemsRef = ref(db, 'products');
      await push(itemsRef, {
        name: name.trim(),
        quantity: qNum,
        price: pNum,
        createdAt: Date.now()
      });
      resetForm();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('ต้องการลบสินค้านี้ใช่หรือไม่?')) {
      try {
        await remove(ref(db, `products/${id}`));
      } catch (e) {
        setErr('ลบสินค้าไม่สำเร็จ');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onLogout();
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    const qNum = Number(editItem.quantity);
    const pNum = Number(editItem.price);
    if (isNaN(qNum) || qNum < 0) { setErr('Qty invalid'); return; }
    if (isNaN(pNum) || pNum < 0) { setErr('Price invalid'); return; }
    try {
      const itemRef = ref(db, `products/${editItem.id}`);
      await set(itemRef, {
        name: editItem.name.trim(),
        quantity: qNum,
        price: pNum,
        createdAt: editItem.createdAt
      });
      setEditItem(null);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const handleAddStock = async (id) => {
    setErr(null);
    try {
      const itemRef = ref(db, `products/${id}`);
      const snap = await get(itemRef);
      if (!snap.exists()) return setErr('ไม่พบสินค้า');
      const item = snap.val();
      const newQty = (Number(item.quantity) || 0) + 1;
      await set(itemRef, { ...item, quantity: newQty });
    } catch (e) {
      setErr('เพิ่มสต๊อกไม่สำเร็จ');
    }
  };

  const handleRemoveStock = async (id) => {
    setErr(null);
    try {
      const itemRef = ref(db, `products/${id}`);
      const snap = await get(itemRef);
      if (!snap.exists()) return setErr('ไม่พบสินค้า');
      const item = snap.val();
      const oldQty = Number(item.quantity) || 0;
      if (oldQty <= 0) return setErr('จำนวนสินค้าเป็นศูนย์แล้ว');
      const newQty = oldQty - 1;
      await set(itemRef, { ...item, quantity: newQty });
    } catch (e) {
      setErr('ตัดสต๊อกไม่สำเร็จ');
    }
  };

  return (
    <div className="inv-wrapper fade-in">
      <div className="inv-header">
        <h2>จัดการสินค้า</h2>
        <button className="btn-out" onClick={handleLogout}>ออกจากระบบ</button>
      </div>

      <form className="inv-form" onSubmit={addItem}>
        <input
          placeholder="ชื่อสินค้า"
          value={name}
          onChange={e=>setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="จำนวน"
          value={qty}
          min="0"
          onChange={e=>setQty(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="ราคา"
          value={price}
          min="0"
          step="0.01"
          onChange={e=>setPrice(e.target.value)}
          required
        />
        <button type="submit" disabled={adding || !name || qty==='' || price===''}>
          {adding ? 'กำลังเพิ่ม...' : 'เพิ่มสินค้า'}
        </button>
      </form>

      <input
        placeholder="ค้นหาสินค้า"
        value={search}
        onChange={e=>setSearch(e.target.value)}
        style={{marginBottom:12, width:'100%'}}
      />

      {err && <div className="inv-error">⚠ {err}</div>}

      <div className="inv-table-wrap">
        <table className="inv-table">
          <thead>
            <tr>
              <th style={{width:'34%'}}>ชื่อสินค้า</th>
              <th>จำนวน</th>
              <th>ราคา</th>
              <th>รวมย่อย</th>
              <th>ลบ</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan="5" className="inv-empty">ไม่มีสินค้า</td>
              </tr>
            )}
            {items.filter(it => it.name.toLowerCase().includes(search.trim().toLowerCase())).map(it => {
              const qNum = Number(it.quantity)||0;
              const pNum = Number(it.price)||0;
              return (
                <tr key={it.id}>
                  <td>{it.name}</td>
                  <td>{qNum}</td>
                  <td>{pNum.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                  <td>{(qNum*pNum).toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                  <td>
                    <button onClick={() => setEditItem(it)}>แก้ไข</button>
                    <button
                      style={{
                        background:'#ef4444', color:'#fff', border:'none',
                        borderRadius:6, padding:'6px 14px', cursor:'pointer'
                      }}
                      onClick={() => handleDelete(it.id)}
                      title="ลบสินค้า"
                    >ลบ</button>
                    <button onClick={() => handleAddStock(it.id)}>+ เพิ่มสต๊อก</button>
                    <button onClick={() => handleRemoveStock(it.id)}>- ตัดสต๊อก</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="4" className="inv-total-label">มูลค่ารวม</td>
              <td className="inv-total-value">
                {totalValue.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {editItem && (
        <div className="modal">
          <form onSubmit={handleEditSubmit}>
            <input value={editItem.name} onChange={e=>setEditItem({...editItem, name:e.target.value})} />
            <input type="number" value={editItem.quantity} onChange={e=>setEditItem({...editItem, quantity:e.target.value})} />
            <input type="number" value={editItem.price} onChange={e=>setEditItem({...editItem, price:e.target.value})} />
            <button type="submit">บันทึก</button>
            <button type="button" onClick={()=>setEditItem(null)}>ยกเลิก</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Inventory;
