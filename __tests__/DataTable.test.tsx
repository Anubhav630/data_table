import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import DataTable from '@/components/DataTable';

test('renders table heading', () => {
  render(<Provider store={store}><DataTable /></Provider>);
  expect(screen.getByPlaceholderText(/Search/i)).toBeInTheDocument();
});
