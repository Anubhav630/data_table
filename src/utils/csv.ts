import Papa from 'papaparse';
import type { Row } from '@/types';

export function parseCsvFile(file: File): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (res) => {
        if (res.errors.length) return reject(res.errors);
        const data = (res.data as any[]).map(r => ({ id: r.id ?? Math.random().toString(36).slice(2), ...r }));
        resolve(data);
      },
      error: reject
    });
  });
}
