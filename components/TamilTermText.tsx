import React from 'react';
import type { TamilTerm } from '../utils/tamilCalendarData';

/** A Tamil word with its Latin spelling and its Spanish gloss below. */
const TamilTermText: React.FC<{ term: TamilTerm; className?: string }> = ({
  term,
  className = '',
}) => (
  <span className={`tamil-term ${className}`}>
    <span className="tamil-term__ta" lang="ta">
      {term.ta}
    </span>
    <span className="tamil-term__latin">{term.latin}</span>
    <span className="tamil-term__es">{term.es}</span>
  </span>
);

export default TamilTermText;
