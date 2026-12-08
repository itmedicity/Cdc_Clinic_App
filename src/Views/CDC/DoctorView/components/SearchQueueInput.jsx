import React from 'react';
import { FormControl, FormLabel, Input } from '@mui/joy';
import { Search } from '@mui/icons-material';

export default function SearchQueueInput({ searchQuery = '', setSearchQuery }) {
  return (
    <FormControl fullWidth>
      <FormLabel startDecorator={<Search color="primary" />} sx={{ fontWeight: 700 }}>
        Search Queue
      </FormLabel>
      <Input
        placeholder="Search patient by name or token number..."
        value={searchQuery}
        onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
        sx={{ borderRadius: 'md' }}
      />
    </FormControl>
  );
}
