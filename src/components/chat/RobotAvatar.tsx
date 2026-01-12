import './RobotAvatar.css';

interface RobotAvatarProps {
  size?: number;
  animated?: boolean;
}

export function RobotAvatar({ size = 48, animated = true }: RobotAvatarProps) {
  return (
    <div 
      className={`robot-avatar ${animated ? 'animated' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="robot-svg"
      >
        {/* Body */}
        <rect
          x="20"
          y="40"
          width="60"
          height="50"
          rx="8"
          fill="#7c3aed"
          className="robot-body"
        />
        {/* Head */}
        <rect
          x="25"
          y="15"
          width="50"
          height="35"
          rx="12"
          fill="#8b5cf6"
          className="robot-head"
        />
        {/* Antenna */}
        <circle
          cx="50"
          cy="10"
          r="4"
          fill="#06b6d4"
          className="robot-antenna"
        />
        <line
          x1="50"
          y1="15"
          x2="50"
          y2="10"
          stroke="#06b6d4"
          strokeWidth="2"
          className="robot-antenna-line"
        />
        {/* Eyes */}
        <circle
          cx="37"
          cy="28"
          r="5"
          fill="#ffffff"
          className="robot-eye left-eye"
        />
        <circle
          cx="63"
          cy="28"
          r="5"
          fill="#ffffff"
          className="robot-eye right-eye"
        />
        <circle
          cx="37"
          cy="28"
          r="3"
          fill="#0f172a"
          className="robot-pupil"
        />
        <circle
          cx="63"
          cy="28"
          r="3"
          fill="#0f172a"
          className="robot-pupil"
        />
        {/* Mouth */}
        <rect
          x="40"
          y="38"
          width="20"
          height="6"
          rx="3"
          fill="#ffffff"
          className="robot-mouth"
        />
        {/* Chest Panel */}
        <rect
          x="32"
          y="50"
          width="36"
          height="20"
          rx="4"
          fill="#06b6d4"
          opacity="0.3"
          className="robot-chest"
        />
        {/* Arms */}
        <rect
          x="10"
          y="45"
          width="12"
          height="25"
          rx="6"
          fill="#6d28d9"
          className="robot-arm left-arm"
        />
        <rect
          x="78"
          y="45"
          width="12"
          height="25"
          rx="6"
          fill="#6d28d9"
          className="robot-arm right-arm"
        />
        {/* Legs */}
        <rect
          x="30"
          y="88"
          width="15"
          height="12"
          rx="4"
          fill="#5b21b6"
          className="robot-leg"
        />
        <rect
          x="55"
          y="88"
          width="15"
          height="12"
          rx="4"
          fill="#5b21b6"
          className="robot-leg"
        />
      </svg>
    </div>
  );
}


