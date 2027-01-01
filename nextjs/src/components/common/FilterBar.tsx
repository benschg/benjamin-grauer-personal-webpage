'use client';

import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { toggleButton } from './styles';

export interface Filter<Value extends string> {
  value: Value;
  label: string;
  count: number;
  icon?: ReactNode;
}

interface FilterBarProps<Value extends string> {
  filters: Filter<Value>[];
  selected: Value;
  onSelect: (value: Value) => void;
}

/** A row of buttons of which exactly one is active. */
const FilterBar = <Value extends string>({ filters, selected, onSelect }: FilterBarProps<Value>) => (
  <Box role="group" aria-label="Show" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
    {filters.map(({ value, label, count, icon }) => (
      <Box
        key={value}
        component="button"
        type="button"
        aria-pressed={value === selected}
        onClick={() => onSelect(value)}
        sx={toggleButton(value === selected)}
      >
        {icon}
        <span>
          {label} ({count})
        </span>
      </Box>
    ))}
  </Box>
);

export default FilterBar;
