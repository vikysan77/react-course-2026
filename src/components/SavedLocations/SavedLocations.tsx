import type { SavedLocation } from '../../types/weather';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet.</p>;
  }

  return (
    <ul>
      {locations.map((location) => (
        <SavedLocationItem
          key={location.id}
          location={location}
          onRefetch={onRefetch}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}
