import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Row, ColumnConfig } from '@/types';
import { nanoid } from '@reduxjs/toolkit';

type TableState = {
  rows: Row[];
  columns: ColumnConfig[];
  search: string;
  sortBy?: { id: string; direction: 'asc' | 'desc' } | null;
  page: number;
  pageSize: number;
};

const defaultColumns: ColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true },
  { id: 'email', label: 'Email', visible: true },
  { id: 'age', label: 'Age', visible: true },
  { id: 'role', label: 'Role', visible: true },
];

const initialState: TableState = {
  rows: [
    { id: nanoid(), name: 'Alice Smith', email: 'alice@example.com', age: 28, role: 'Admin' },
    { id: nanoid(), name: 'Bob Johnson', email: 'bob@example.com', age: 34, role: 'Member' },
    { id: nanoid(), name: 'Carol Lee', email: 'carol@example.com', age: 22, role: 'Member' },
  ],
  columns: defaultColumns,
  search: '',
  sortBy: null,
  page: 0,
  pageSize: 10,
};

const slice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    addRow(state, action: PayloadAction<Partial<Row>>) {
      const payload = action.payload;
      state.rows.unshift({ id: nanoid(), name: payload.name || '', email: payload.email || '', age: payload.age || 0, role: payload.role || '' , ...payload});
    },
    updateRow(state, action: PayloadAction<{ id: string; changes: Partial<Row> }>) {
      const { id, changes } = action.payload;
      const idx = state.rows.findIndex(r => r.id === id);
      if (idx !== -1) state.rows[idx] = { ...state.rows[idx], ...changes };
    },
    deleteRow(state, action: PayloadAction<string>) {
      state.rows = state.rows.filter(r => r.id !== action.payload);
    },
    setRows(state, action: PayloadAction<Row[]>) {
      state.rows = action.payload;
    },
    setColumns(state, action: PayloadAction<ColumnConfig[]>) {
      state.columns = action.payload;
    },
    addColumn(state, action: PayloadAction<{ id: string; label: string }>) {
      state.columns.push({ id: action.payload.id, label: action.payload.label, visible: true });
      state.rows = state.rows.map(r => ({ ...r, [action.payload.id]: r[action.payload.id] ?? '' }));
    },
    toggleColumnVisibility(state, action: PayloadAction<string>) {
      const col = state.columns.find(c => c.id === action.payload);
      if (col) col.visible = !col.visible;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 0;
    },
    setSort(state, action: PayloadAction<{ id: string; direction: 'asc' | 'desc' } | null>) {
      state.sortBy = action.payload;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setPageSize(state, action: PayloadAction<number>) {
      state.pageSize = action.payload;
    },
    reorderColumns(state, action: PayloadAction<{ from: number; to: number }>) {
      const { from, to } = action.payload;
      const cols = state.columns.slice();
      const [m] = cols.splice(from, 1);
      cols.splice(to, 0, m);
      state.columns = cols;
    }
  }
});

export const {
  addRow, updateRow, deleteRow, setRows, setColumns, addColumn, toggleColumnVisibility, setSearch, setSort, setPage, setPageSize, reorderColumns
} = slice.actions;

export default slice.reducer;
