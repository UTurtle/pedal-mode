import React from 'react';
import { ArchetypeId } from '../data/slides';

export type Mood = 'idle' | 'happy' | 'hyped' | 'sweat' | 'shock' | 'smug' | 'sleepy';

type CharProps = {
  mood?: Mood;
  size?: number;
  className?: string;
};

/**
 * Accel (엑셀이) — round terracotta sprinter representing Locomotion
 */
export const AccelChar: React.FC<CharProps> = ({ mood = 'idle', size = 64, className = '' }) => {
  const isHyped = mood === 'hyped' || mood === 'happy';
  const isSweat = mood === 'sweat' || mood === 'shock';
  const isSleepy = mood === 'sleepy';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`char-svg char-accel is-${mood} ${className}`}
      aria-hidden="true"
    >
      {/* Shadow */}
      <ellipse cx="40" cy="72" rx="20" ry="4" fill="rgba(26,25,23,0.12)" />
      {/* Legs */}
      <line x1="33" y1="60" x2="29" y2="70" stroke="#1A1917" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="47" y1="60" x2="53" y2="69" stroke="#1A1917" strokeWidth="3.5" strokeLinecap="round" />
      {/* Body */}
      <circle cx="40" cy="43" r="21" fill="#D94E28" stroke="#1A1917" strokeWidth="3" />
      {/* Racing cap */}
      <path d="M21 31 C24 18, 56 18, 59 31 Z" fill="#1A1917" />
      <path d="M52 27 L67 29 L57 33 Z" fill="#1A1917" />
      <circle cx="40" cy="24" r="3.2" fill="#F7F4EC" />

      {/* Eyes */}
      {isSleepy ? (
        <>
          <line x1="30" y1="42" x2="36" y2="42" stroke="#1A1917" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="44" y1="42" x2="50" y2="42" stroke="#1A1917" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : mood === 'shock' ? (
        <>
          <circle cx="33" cy="41" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
          <circle cx="47" cy="41" r="4.5" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2" />
          <circle cx="33" cy="41" r="1.8" fill="#1A1917" />
          <circle cx="47" cy="41" r="1.8" fill="#1A1917" />
        </>
      ) : (
        <>
          <circle cx="33" cy="41" r="3.4" fill="#1A1917" />
          <circle cx="47" cy="41" r="3.4" fill="#1A1917" />
          <circle cx="34.2" cy="39.8" r="1.2" fill="#FFFFFF" />
          <circle cx="48.2" cy="39.8" r="1.2" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth */}
      {isHyped ? (
        <path d="M32 48 Q40 57 48 48 Z" fill="#FFFFFF" stroke="#1A1917" strokeWidth="2.2" />
      ) : mood === 'shock' ? (
        <circle cx="40" cy="51" r="4" fill="#1A1917" />
      ) : mood === 'sweat' ? (
        <path d="M34 52 Q40 48 46 52" fill="none" stroke="#1A1917" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d="M34 49 Q40 54 46 49" fill="none" stroke="#1A1917" strokeWidth="2.6" strokeLinecap="round" />
      )}

      {/* Sweat drop */}
      {isSweat && (
        <path d="M62 34 C65 38, 65 42, 62 42 C59 42, 59 38, 62 34 Z" fill="#6BB6E8" stroke="#1A1917" strokeWidth="1.4" />
      )}
      {/* Speed sparks when hyped */}
      {mood === 'hyped' && (
        <g stroke="#D94E28" strokeWidth="2.4" strokeLinecap="round">
          <line x1="10" y1="36" x2="16" y2="39" />
          <line x1="8" y1="45" x2="15" y2="45" />
        </g>
      )}
    </svg>
  );
};

/**
 * Brake (브레이크) — square cobalt inspector with glasses representing Assessment
 */
export const BrakeChar: React.FC<CharProps> = ({ mood = 'idle', size = 64, className = '' }) => {
  const isSweat = mood === 'sweat' || mood === 'shock';
  const isSmug = mood === 'smug' || mood === 'happy';
  const isSleepy = mood === 'sleepy';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`char-svg char-brake is-${mood} ${className}`}
      aria-hidden="true"
    >
      {/* Shadow */}
      <ellipse cx="40" cy="72" rx="20" ry="4" fill="rgba(26,25,23,0.12)" />
      {/* Legs */}
      <line x1="33" y1="60" x2="33" y2="70" stroke="#1A1917" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="47" y1="60" x2="47" y2="70" stroke="#1A1917" strokeWidth="3.5" strokeLinecap="round" />
      {/* Square body */}
      <rect x="20" y="22" width="40" height="39" rx="10" fill="#26547C" stroke="#1A1917" strokeWidth="3" />
      {/* Glasses */}
      <circle cx="32" cy="39" r="7.5" fill="#F7F4EC" stroke="#1A1917" strokeWidth="2.5" />
      <circle cx="48" cy="39" r="7.5" fill="#F7F4EC" stroke="#1A1917" strokeWidth="2.5" />
      <line x1="39.5" y1="39" x2="40.5" y2="39" stroke="#1A1917" strokeWidth="2.5" />

      {/* Pupils */}
      {isSleepy ? (
        <>
          <line x1="29" y1="39" x2="35" y2="39" stroke="#1A1917" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="45" y1="39" x2="51" y2="39" stroke="#1A1917" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : mood === 'shock' ? (
        <>
          <circle cx="32" cy="39" r="1.6" fill="#1A1917" />
          <circle cx="48" cy="39" r="1.6" fill="#1A1917" />
        </>
      ) : (
        <>
          <circle cx="33" cy="39" r="2.6" fill="#1A1917" />
          <circle cx="49" cy="39" r="2.6" fill="#1A1917" />
        </>
      )}

      {/* Eyebrows for focus */}
      {mood === 'sweat' && (
        <>
          <line x1="26" y1="29" x2="36" y2="31" stroke="#F7F4EC" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="54" y1="29" x2="44" y2="31" stroke="#F7F4EC" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {/* Mouth */}
      {mood === 'shock' ? (
        <rect x="35" y="49" width="10" height="6" rx="3" fill="#F7F4EC" stroke="#1A1917" strokeWidth="2" />
      ) : isSmug ? (
        <path d="M33 51 Q40 56 47 50" fill="none" stroke="#F7F4EC" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <line x1="34" y1="52" x2="46" y2="52" stroke="#F7F4EC" strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* Magnifying glass / sweat */}
      {isSweat && (
        <path d="M64 25 C67 29, 67 33, 64 33 C61 33, 61 29, 64 25 Z" fill="#6BB6E8" stroke="#1A1917" strokeWidth="1.4" />
      )}
    </svg>
  );
};

type BanterBarProps = {
  speaker: 'accel' | 'brake';
  mood: Mood;
  line: string;
};

export const BanterBar: React.FC<BanterBarProps> = ({ speaker, mood, line }) => {
  return (
    <div className={`banter-bar is-${speaker}`} aria-live="polite">
      <div className="banter-avatar">
        {speaker === 'accel' ? <AccelChar mood={mood} size={52} /> : <BrakeChar mood={mood} size={52} />}
      </div>
      <div className="banter-bubble">
        <span className="banter-name">
          {speaker === 'accel' ? '엑셀이 (추진)' : '브레이크 (평가)'}
        </span>
        <p className="banter-text">{line}</p>
      </div>
    </div>
  );
};

export const ArchetypePortrait: React.FC<{ id: ArchetypeId }> = ({ id }) => {
  switch (id) {
    case 'overheated-twin-engine':
      return (
        <div className="portrait-duo">
          <AccelChar mood="hyped" size={62} />
          <span className="portrait-spark">⚡</span>
          <BrakeChar mood="sweat" size={62} />
        </div>
      );
    case 'precision-navigator':
      return (
        <div className="portrait-duo">
          <AccelChar mood="happy" size={58} />
          <span className="portrait-spark">✦</span>
          <BrakeChar mood="happy" size={58} />
        </div>
      );
    case 'bulldozer-pioneer':
      return (
        <div className="portrait-duo">
          <AccelChar mood="hyped" size={66} />
          <BrakeChar mood="shock" size={48} />
        </div>
      );
    case 'impulse-igniter':
      return (
        <div className="portrait-duo">
          <AccelChar mood="happy" size={62} />
          <BrakeChar mood="sleepy" size={48} />
        </div>
      );
    case 'blueprint-collector':
      return (
        <div className="portrait-duo">
          <AccelChar mood="sweat" size={48} />
          <BrakeChar mood="smug" size={66} />
        </div>
      );
    case 'timing-waiter':
      return (
        <div className="portrait-duo">
          <AccelChar mood="sleepy" size={48} />
          <BrakeChar mood="idle" size={62} />
        </div>
      );
    default:
      return (
        <div className="portrait-duo">
          <AccelChar mood="sleepy" size={56} />
          <BrakeChar mood="sleepy" size={56} />
        </div>
      );
  }
};
