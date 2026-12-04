import React from 'react';

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 bg-[#FAF8F5]"
    >
      <div
        className="absolute -top-48 -right-40 w-[560px] h-[560px] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(202, 160, 118, 0.14) 0%, rgba(202, 160, 118, 0) 70%)',
        }}
      />
    </div>
  );
};
