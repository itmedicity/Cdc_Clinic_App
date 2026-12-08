import React from 'react';
import { useColorScheme } from '@mui/joy/styles';
import { Sheet, Table, IconButton } from '@mui/joy';
import { Edit } from '@mui/icons-material';

export default function MasterTableCommon({
  columns = [],
  data = [],
  loading = false,
  onEdit,
  emptyMessage = 'No records available.',
  maxHeight = 520
}) {
  const { mode } = useColorScheme();
  const isDark = mode === 'dark';

  return (
    <Sheet
      variant="outlined"
      sx={{
        borderRadius: '4px',
        overflow: 'auto',
        maxHeight: maxHeight,
        bgcolor: isDark ? 'background.surface' : '#FFFFFF',
        borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1'
      }}
    >
      <Table
        stripe={isDark ? 'none' : 'odd'}
        hoverRow
        size="sm"
        sx={{
          '& th': {
            bgcolor: isDark ? 'background.level2' : '#F8FAFC',
            fontWeight: 700,
            color: isDark ? 'text.primary' : '#334155',
            fontSize: '12.5px',
            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1'
          },
          '& td': {
            fontSize: '12.5px',
            color: isDark ? 'text.primary' : '#1E293B',
            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #F1F5F9',
            py: 1
          }
        }}
      >
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th
                key={col.key || col.header || idx}
                style={{
                  width: col.width,
                  textAlign: col.align || 'left'
                }}
              >
                {col.header}
              </th>
            ))}
            {onEdit && (
              <th style={{ width: 60, textAlign: 'center' }}>Edit</th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr key={row.id || row.therapy_type_id || row.therapist_master_id || row.room_id || rowIndex}>
                {columns.map((col, colIndex) => {
                  let cellContent = '—';
                  if (col.render) {
                    cellContent = col.render(row, rowIndex);
                  } else if (col.key && row[col.key] !== undefined && row[col.key] !== null) {
                    cellContent = row[col.key];
                  }

                  return (
                    <td
                      key={col.key || colIndex}
                      style={{
                        textAlign: col.align || 'left',
                        fontWeight: col.fontWeight || 'normal'
                      }}
                    >
                      {cellContent}
                    </td>
                  );
                })}
                {onEdit && (
                  <td style={{ textAlign: 'center' }}>
                    <IconButton
                      size="sm"
                      variant="plain"
                      color="primary"
                      onClick={() => onEdit(row)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length + (onEdit ? 1 : 0)}
                style={{ textAlign: 'center', padding: '1.5rem', color: isDark ? '#94A3B8' : '#64748B' }}
              >
                {loading ? 'Loading records...' : emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Sheet>
  );
}
