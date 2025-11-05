'use client';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { toggleColumnVisibility, addColumn } from '@/store/tableSlice';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, FormControlLabel, Checkbox, TextField, Box } from '@mui/material';

export default function ManageColumnsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dispatch = useDispatch();
  const columns = useSelector((s: RootState) => s.table.columns);
  const [newField, setNewField] = useState('');
  const [newLabel, setNewLabel] = useState('');

  const handleAdd = () => {
    if (!newField) return;
    const id = newField.trim().replace(/\s+/g, '_').toLowerCase();
    dispatch(addColumn({ id, label: newLabel || newField }));
    setNewField('');
    setNewLabel('');
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        {columns.map(c => (
          <Box key={c.id}>
            <FormControlLabel
              control={<Checkbox checked={c.visible} onChange={() => dispatch(toggleColumnVisibility(c.id))} />}
              label={c.label}
            />
          </Box>
        ))}

        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          <TextField placeholder="field key (e.g. department)" value={newField} onChange={(e) => setNewField(e.target.value)} />
          <TextField placeholder="Label (optional)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
          <Button variant="contained" onClick={handleAdd}>Add</Button>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
