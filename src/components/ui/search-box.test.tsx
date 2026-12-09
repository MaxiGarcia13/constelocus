import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBox } from '@/components/ui/search-box';

const options = [
  { id: 'ori', label: 'Orion' },
  { id: 'lyr', label: 'Lyra' },
];

function Harness({ onSelect }: { onSelect: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const visible = query
    ? options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()))
    : options;

  return (
    <SearchBox
      label="Search"
      placeholder="Orion, Vega…"
      query={query}
      onQueryChange={setQuery}
      options={visible}
      onSelect={onSelect}
    />
  );
}

describe('searchBox', () => {
  it('keeps options hidden until the field is opened', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);

    expect(screen.queryByRole('option', { name: 'Orion' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Orion' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Lyra' })).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Lyra' }));
    expect(onSelect).toHaveBeenCalledWith('lyr');
    expect(screen.queryByRole('option', { name: 'Lyra' })).not.toBeInTheDocument();
  });
});
