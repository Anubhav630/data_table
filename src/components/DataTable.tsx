'use client';
import EditableRow, { EditableRowHandle } from './EditableRow';

import React, { useMemo, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '@/store/store';
import { setSearch, setSort, setPage, setPageSize, updateRow, deleteRow, reorderColumns } from '@/store/tableSlice';
import type { Row } from '@/types';

import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TableSortLabel,
  TextField, IconButton, TableFooter, TablePagination, Button, Box
} from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ManageColumnsModal from './ManageColumnsModal';
import ImportExport from './ImportExport';
import { UseFormReturn } from 'react-hook-form';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';



export default function DataTable() {
  const dispatch = useDispatch();
  const table = useSelector((s: RootState) => s.table);
  const { rows, columns, search, sortBy, page, pageSize } = table;

  const [managing, setManaging] = useState(false);
  const [editingIds, setEditingIds] = useState<string[]>([]);


  const childRefs = useRef<Record<string, EditableRowHandle | null>>({});



  const formRefs = useRef<Record<string, UseFormReturn<any>>>({});

  const visibleColumns = columns.filter(c => c.visible);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    let out = rows.filter(r => {
      if (!q) return true;
      return Object.keys(r).some(k => {
        const v = r[k];
        return String(v ?? '').toLowerCase().includes(q);
      });
    });

    if (sortBy) {
      out = out.slice().sort((a, b) => {
        const A = a[sortBy.id];
        const B = b[sortBy.id];
        if (A == null && B == null) return 0;
        if (A == null) return sortBy.direction === 'asc' ? -1 : 1;
        if (B == null) return sortBy.direction === 'asc' ? 1 : -1;
        if (A < B) return sortBy.direction === 'asc' ? -1 : 1;
        if (A > B) return sortBy.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return out;
  }, [rows, search, sortBy]);

  const pageSlice = useMemo(() => {
    const start = page * pageSize;
    const end = start + pageSize;
    return filtered.slice(start, end);
  }, [filtered, page, pageSize]);

  const handleSort = (colId: string) => {
    if (sortBy?.id === colId) {
      const next = sortBy.direction === 'asc' ? 'desc' : 'asc';
      dispatch(setSort({ id: colId, direction: next }));
    } else {
      dispatch(setSort({ id: colId, direction: 'asc' }));
    }
  };

  const startEdit = (row: Row) => {
  if (!editingIds.includes(row.id)) setEditingIds(prev => [...prev, row.id]);
};


  const saveRow = async (id: string) => {
    const methods = formRefs.current[id];
    if (!methods) return;
    const valid = await methods.trigger();
    if (!valid) return;
    const values = methods.getValues();
    dispatch(updateRow({ id, changes: values }));
    setEditingIds(prev => prev.filter(x => x !== id));
    delete formRefs.current[id];
  };

  const saveAll = async () => {
  const ids = [...editingIds];
  for (const id of ids) {

    const inst = childRefs.current[id];

    if (!inst) continue;

    const ok = await inst.trigger();

    if (!ok) {

      return;
    }
  }

  for (const id of ids) {
    const inst = childRefs.current[id];
    if (!inst) continue;
    const values = inst.getValues();
    dispatch(updateRow({ id, changes: values }));
    delete childRefs.current[id];
  }

  setEditingIds([]);
};


  const cancelAll = () => {
  for (const id of editingIds) {
    delete childRefs.current[id];
  }
  setEditingIds([]);
};


  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    dispatch(reorderColumns({ from: result.source.index, to: result.destination.index }));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField placeholder="Search..." value={search} onChange={(e) => dispatch(setSearch(e.target.value))} />
        <Button variant="outlined" onClick={() => setManaging(true)}>Manage Columns</Button>
        <ImportExport visibleColumns={visibleColumns} rows={rows} />
        {editingIds.length > 0 && (
          <>
            <Button variant="contained" onClick={saveAll}>Save All</Button>
            <Button variant="outlined" onClick={cancelAll}>Cancel All</Button>
          </>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="cols" direction="horizontal">
                {(provided) => (
                  <TableRow ref={provided.innerRef} {...provided.droppableProps}>
                    {visibleColumns.map((col, idx) => (
                      <Draggable draggableId={col.id} index={idx} key={col.id}>
                        {(dragProv) => (
                          <TableCell ref={dragProv.innerRef} {...dragProv.draggableProps} {...dragProv.dragHandleProps} key={col.id}>
                            <TableSortLabel
                              active={sortBy?.id === col.id}
                              direction={sortBy?.id === col.id ? sortBy.direction : 'asc'}
                              onClick={() => handleSort(col.id)}
                            >
                              {col.label}
                            </TableSortLabel>
                          </TableCell>
                        )}
                      </Draggable>
                    ))}
                    <TableCell>Actions</TableCell>
                    {provided.placeholder}
                  </TableRow>
                )}
              </Droppable>
            </DragDropContext>
          </TableHead>

          <TableBody>
  {pageSlice.map(row => {
    const isEditing = editingIds.includes(row.id);

    return isEditing ? (
      <EditableRow
        key={row.id}
        ref={(inst) => {
          if (inst) childRefs.current[row.id] = inst;
          else delete childRefs.current[row.id];
        }}
        row={row}
        visibleColumns={visibleColumns}
        onSave={(id, values) => {
          dispatch(updateRow({ id, changes: values }));
          setEditingIds(prev => prev.filter(x => x !== id));
          delete childRefs.current[id];
        }}
        onCancel={(id) => {
          setEditingIds(prev => prev.filter(x => x !== id));
          delete childRefs.current[id];
        }}
        onDelete={(id) => {
          dispatch(deleteRow(id));
          setEditingIds(prev => prev.filter(x => x !== id));
          delete childRefs.current[id];
        }}
      />
    ) : (
      <TableRow key={row.id}>
        {visibleColumns.map(col => (
          <TableCell key={col.id} onDoubleClick={() => startEdit(row)}>
            {String(row[col.id] ?? '')}
          </TableCell>
        ))}
        <TableCell>
          <IconButton onClick={() => startEdit(row)}><EditIcon/></IconButton>
          <IconButton onClick={() => dispatch(deleteRow(row.id))}><DeleteIcon/></IconButton>
        </TableCell>
      </TableRow>
    );
  })}
</TableBody>


          <TableFooter>
            <TableRow>
              <TablePagination
                count={filtered.length}
                page={page}
                onPageChange={(_, p) => dispatch(setPage(p))}
                rowsPerPage={pageSize}
                onRowsPerPageChange={(e) => dispatch(setPageSize(parseInt(e.target.value, 10)))}
                rowsPerPageOptions={[5, 10, 25]}
                component="td"
                colSpan={visibleColumns.length + 1}
              />
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>

      <ManageColumnsModal open={managing} onClose={() => setManaging(false)} />
    </Box>
  );
}
