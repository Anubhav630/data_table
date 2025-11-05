'use client';
import React, { useRef } from 'react';
import Papa from 'papaparse';
import { useDispatch } from 'react-redux';
import { setRows } from '@/store/tableSlice';
import { Button } from '@mui/material';
import { saveAs } from 'file-saver';
import type { Row, ColumnConfig } from '@/types';

export default function ImportExport({ visibleColumns, rows }: { visibleColumns: ColumnConfig[]; rows: Row[] }) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useDispatch();

  const handleImportClick = () => fileRef.current?.click();

  const handleFile = (f: File | null) => {
    if (!f) return;
    Papa.parse(f, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (res) => {
        if (res.errors.length) {
          console.error('CSV Errors:', res.errors);
          alert('Some rows could not be parsed. Check console for details.');
        }
        const data = res.data as any[];
        const normalized = data.map((r) => ({ id: r.id ?? Math.random().toString(36).slice(2), ...r }));
        dispatch(setRows(normalized));
      },
      error: (err) => {
        console.error(err);
        alert('Failed to parse CSV');
      }
    });
  };

  const exportCsv = () => {
    const cols = visibleColumns.map(c => c.id);
    const header = visibleColumns.map(c => c.label).join(',') + '\n';
    const body = rows.map(r => cols.map(k => (r[k] ?? '')).join(',')).join('\n');
    const csv = header + body;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'export.csv');
  };

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <input ref={fileRef} type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
      <Button variant="outlined" onClick={handleImportClick}>Import CSV</Button>
      <Button variant="contained" onClick={exportCsv}>Export CSV</Button>
    </div>
  );
}
