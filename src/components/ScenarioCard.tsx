import React, { useState } from 'react';
import { ChoiceOption, ScenarioSlide } from '../data/slides';
import { sound } from '../utils/sound';

type ScenarioCardProps = {
  slide: ScenarioSlide;
  selectedOption?: ChoiceOption['id'];
  onSelect: (optionId: ChoiceOption['id']) => void;
};

export const ScenarioCard: React.FC<ScenarioCardProps> = ({
  slide,
  selectedOption,
  onSelect,
}) => {
  const [lockedId, setLockedId] = useState<ChoiceOption['id'] | null>(null);

  const handlePick = (id: ChoiceOption['id']) => {
    if (lockedId) return;
    setLockedId(id);
    sound.click();
    window.setTimeout(() => {
      onSelect(id);
    }, 170);
  };

  return (
    <div className="slide-body scenario-slide">
      <div className="slide-tag-row">
        <span className="act-pill">{slide.actLabel}</span>
        <span className="tag-mono">{slide.tag}</span>
      </div>

      <h2 className="slide-title">{slide.title}</h2>
      <p className="slide-context">{slide.context}</p>

      <div className="choice-list" role="radiogroup" aria-label={slide.title}>
        {slide.options.map((opt) => {
          const isPicked = lockedId === opt.id || (!lockedId && selectedOption === opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isPicked}
              className={`choice-btn ${isPicked ? 'is-selected' : ''}`}
              onClick={() => handlePick(opt.id)}
            >
              <span className="choice-letter">{opt.id}</span>
              <span className="choice-text">{opt.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
