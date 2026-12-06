import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { COLORS } from '../../theme';
import type { CellKind, MasterCell, MasterColumn } from './masterCells';
import { cellLabel } from './masterCells';

const ROW_HEIGHT = 32;
const ROW_GAP = 4;
const COLUMN_GAP = 6;
const TIME_WIDTH = 56;
const SKELETON_ROWS = 12;

/** Identifies a selected cell: its column key and start time. */
export interface CellRef {
  columnKey: string;
  start: string;
}

/** Visual style of each cell kind, shared with the legend. */
export const CELL_STYLES: Readonly<
  Record<CellKind, { bgcolor: string; color: string; border: string }>
> = {
  accepted: { bgcolor: '#1D4ED8', color: '#FFFFFF', border: 'none' },
  pending: {
    bgcolor: COLORS.warningBackground,
    color: COLORS.warningTextStrong,
    border: `1px dashed ${COLORS.pendingBorder}`,
  },
  blocked: {
    bgcolor: COLORS.border,
    color: COLORS.textSecondary,
    border: 'none',
  },
  free: {
    bgcolor: '#FFFFFF',
    color: COLORS.textSecondary,
    border: `1px solid ${COLORS.border}`,
  },
};

const cellText = (cell: MasterCell) => {
  if (cell.booking) {
    return cell.booking.studentName;
  }
  return cell.kind === 'blocked' ? 'Mentenanță' : '';
};

/** Props of {@link MasterGrid}. */
export interface MasterGridProps {
  columns: MasterColumn[];
  selected: CellRef | null;
  onSelect: (cell: CellRef | null) => void;
}

/**
 * Calendar Master grid: one column per facility (or day), one row per start
 * time, each cell coloured by its booking state. Cells are buttons that
 * select the slot for the details panel.
 *
 * @param props The columns, the selected cell and the selection callback.
 * @return The rendered grid.
 */
export function MasterGrid({ columns, selected, onSelect }: MasterGridProps) {
  const isLoading = columns.some((column) => column.cells === undefined);
  const times = isLoading
    ? []
    : [
        ...new Set(
          columns.flatMap((column) =>
            (column.cells ?? []).map((cell) => cell.start),
          ),
        ),
      ].sort();
  const rowCount = isLoading ? SKELETON_ROWS : Math.max(times.length, 1);
  const template = `${TIME_WIDTH}px repeat(${columns.length}, minmax(150px, 1fr))`;

  const rowOf = (time: string) => times.indexOf(time) + 1;
  const spanOf = (cell: MasterCell) =>
    Math.max(
      1,
      times.filter((time) => time >= cell.start && time < cell.end).length,
    );

  const renderColumn = (column: MasterColumn, index: number) => {
    const gridColumn = index + 2;
    if (column.cells === undefined) {
      return Array.from({ length: SKELETON_ROWS }, (_, row) => (
        <Skeleton
          key={`${column.key}-${row}`}
          variant="rounded"
          height={ROW_HEIGHT}
          sx={{ gridColumn, gridRow: row + 1, borderRadius: '8px' }}
        />
      ));
    }
    if (column.cells.length === 0) {
      return (
        <Typography
          key={`${column.key}-closed`}
          sx={{
            gridColumn,
            gridRow: 1,
            alignSelf: 'center',
            px: '10px',
            fontSize: 12,
            color: 'text.secondary',
          }}
        >
          Închis
        </Typography>
      );
    }
    return column.cells.map((cell) => {
      const isSelected =
        selected?.columnKey === column.key && selected.start === cell.start;
      const style = CELL_STYLES[cell.kind];
      return (
        <ButtonBase
          key={`${column.key}-${cell.start}`}
          aria-label={cellLabel(column, cell)}
          aria-pressed={isSelected}
          onClick={() =>
            onSelect(
              isSelected ? null : { columnKey: column.key, start: cell.start },
            )
          }
          sx={{
            gridColumn,
            gridRow: `${rowOf(cell.start)} / span ${spanOf(cell)}`,
            minWidth: 0,
            px: '10px',
            justifyContent: 'flex-start',
            alignItems: spanOf(cell) > 1 ? 'flex-start' : 'center',
            pt: spanOf(cell) > 1 ? '8px' : 0,
            borderRadius: '8px',
            boxSizing: 'border-box',
            fontFamily: 'inherit',
            fontSize: 12,
            fontWeight: 600,
            textAlign: 'left',
            ...style,
            opacity: cell.isPast && cell.kind === 'free' ? 0.5 : 1,
            outline: isSelected ? `2px solid ${COLORS.textPrimary}` : 'none',
            outlineOffset: '1px',
            '&:hover': {
              filter: cell.kind === 'free' ? 'none' : 'brightness(0.97)',
              borderColor:
                cell.kind === 'free' ? COLORS.inputBorder : undefined,
            },
            '&.Mui-focusVisible': {
              outline: `2px solid ${COLORS.textPrimary}`,
              outlineOffset: '1px',
            },
          }}
        >
          <Box
            component="span"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {cellText(cell)}
          </Box>
        </ButtonBase>
      );
    });
  };

  return (
    <Card
      variant="outlined"
      sx={{
        px: '14px',
        pb: '14px',
        overflow: 'auto',
        maxHeight: { lg: 'max(420px, calc(100vh - 290px))' },
      }}
    >
      <Box sx={{ minWidth: TIME_WIDTH + columns.length * 156 }}>
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 2,
            bgcolor: 'background.paper',
            pt: '10px',
            mb: '4px',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: template,
              columnGap: `${COLUMN_GAP}px`,
              height: 25,
              borderBottom: `1px solid ${COLORS.border}`,
            }}
          >
            <Box />
            {columns.map((column) => (
              <Typography
                key={column.key}
                component="div"
                sx={{
                  fontSize: 13,
                  fontWeight: 700,
                  lineHeight: '16px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {column.title}
              </Typography>
            ))}
          </Box>
        </Box>
        <Box
          role="group"
          aria-label="Intervalele zilei"
          aria-busy={isLoading}
          sx={{
            display: 'grid',
            gridTemplateColumns: template,
            gridTemplateRows: `repeat(${rowCount}, ${ROW_HEIGHT}px)`,
            columnGap: `${COLUMN_GAP}px`,
            rowGap: `${ROW_GAP}px`,
          }}
        >
          {times.map((time) => (
            <Typography
              key={time}
              sx={{
                gridColumn: 1,
                gridRow: rowOf(time),
                alignSelf: 'center',
                fontSize: 12,
                color: 'text.secondary',
              }}
            >
              {time}
            </Typography>
          ))}
          {columns.map(renderColumn)}
        </Box>
      </Box>
    </Card>
  );
}
