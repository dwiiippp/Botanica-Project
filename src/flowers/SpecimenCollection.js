export function getNextSpecimenIndex(currentIndex, direction, specimenCount) {
  return ((currentIndex + direction) % specimenCount + specimenCount) % specimenCount;
}

export function listCollectionEntries(specimens, activeId) {
  return specimens.map((specimen) => ({
    ...specimen,
    label: `${specimen.name}, ${specimen.botanicalName}`,
    selected: specimen.id === activeId,
  }));
}
