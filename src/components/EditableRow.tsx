

'use client';
import React, { forwardRef, useImperativeHandle } from 'react';
import { useForm } from 'react-hook-form';
import type { Row, ColumnConfig } from '@/types';
import { Button, IconButton, TableRow, TableCell } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export type EditableRowHandle = {
  trigger: () => Promise<boolean>;
  getValues: () => any;
  reset: (r: Row) => void;
};

type Props = {
  row: Row;
  visibleColumns: ColumnConfig[];
  onSave: (id: string, values: any) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
};

const EditableRow = forwardRef<EditableRowHandle, Props>(({ row, visibleColumns, onSave, onCancel, onDelete }, ref) => {
  const methods = useForm({ defaultValues: row });

  useImperativeHandle(ref, () => ({
    trigger: methods.trigger,
    getValues: methods.getValues,
    reset: (r: Row) => methods.reset(r),
  }), [methods]);

  return (
    <TableRow>
      {visibleColumns.map(col => (
        <TableCell key={col.id}>
          <input
            {...methods.register(col.id, {
              validate: (v) => {
                if (col.id === 'age') {
                  if (v === '' || v === null || v === undefined) return true;
                  return /^\d+$/.test(String(v)) || 'Age must be a number';
                }
                return true;
              }
            })}
            defaultValue={row[col.id] ?? ''}
          />
          {methods.formState.errors[col.id] && (
            <div style={{ color: 'red' }}>{String(methods.formState.errors[col.id]?.message ?? 'Invalid')}</div>
          )}
        </TableCell>
      ))}

      <TableCell>
        <Button size="small" onClick={async () => {
          const ok = await methods.trigger();
          if (!ok) return;
          onSave(row.id, methods.getValues());
        }}>Save</Button>

        <Button size="small" onClick={() => {
          methods.reset(row);
          onCancel(row.id);
        }}>Cancel</Button>

        <IconButton onClick={() => onDelete(row.id)} aria-label="delete">
          <DeleteIcon />
        </IconButton>
      </TableCell>
    </TableRow>
  );
});

export default EditableRow;
