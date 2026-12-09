import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DetailPanel } from '@/components/discovery/detail-panel';
import { constellations } from '@/data/constellations';
import { starsById } from '@/data/stars';
import { sightingForConstellation } from '@/domain/tonight';

describe('detailPanel', () => {
  it('renders where-to-look guidance for a selected constellation', () => {
    const orion = constellations.find((item) => item.id === 'ori')!;
    const sighting = sightingForConstellation(
      orion,
      starsById,
      { latitudeDegrees: 40, longitudeDegrees: -74 },
      new Date(Date.UTC(2024, 0, 15, 2, 0, 0)),
    );

    render(<DetailPanel sighting={sighting} />);

    expect(screen.getByTestId('detail-panel')).toBeInTheDocument();
    expect(screen.getByText('Orion')).toBeInTheDocument();
    expect(screen.getByText(/Look |Currently below/)).toBeInTheDocument();
  });
});
